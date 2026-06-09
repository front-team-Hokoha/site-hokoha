// Documentation : R:\E-PRODUCTION\01-DEVELOPPEMENT\44-Hokoha-Site Web\c-CONCEPTION\composants\RubiksCube.md
import { useEffect, useRef } from "react";
import { gsap } from "gsap";

// Taille cubie + espacement entre cubies
// .claude 09/06/2026
const CUBIE_SIZE = 2.5;
const GAP = 0.1;
const STEP = CUBIE_SIZE + GAP;

// Couleurs standard Rubik's cube (schéma occidental)
// .claude 09/06/2026
const COLORS = {
  right:  0xC41E3A,
  left:   0xFF6000,
  top:    0xFFFFFF,
  bottom: 0xFFD500,
  front:  0x009B48,
  back:   0x0051A2,
  inner:  0x1a1a1a,
};

export default function RubiksCube() {
  const mountRef = useRef(null);
  // Ref pour exposer handleReset au JSX depuis useEffect
  // .claude 09/06/2026
  const resetRef = useRef(null);

  useEffect(() => {
    let cleanup = null;
    let mounted = true;

    (async () => {
      if (!mountRef.current) return;
      const THREE = await import("three");
      if (!mounted) return;

      const mountEl = mountRef.current;

      // ===== SCENE =====
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        40,
        mountEl.clientWidth / mountEl.clientHeight,
        0.1,
        1000
      );
      camera.position.set(13, 11, 13);
      camera.lookAt(0, 0, 0);

      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setSize(mountEl.clientWidth, mountEl.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.style.cursor = "grab";
      mountEl.appendChild(renderer.domElement);

      // ===== LUMIÈRES =====
      // .claude 09/06/2026
      scene.add(new THREE.AmbientLight(0xffffff, 1.2));
      const sun = new THREE.DirectionalLight(0xffffff, 2.5);
      sun.position.set(8, 12, 6);
      scene.add(sun);

      // ===== GROUPE CUBE =====
      const cubeGroup = new THREE.Group();
      scene.add(cubeGroup);
      // Vue presque isométrique de dessus : x négatif = top face vers caméra, y=45°
      // .claude 09/06/2026
      cubeGroup.rotation.set(0, Math.PI / 4, 0);

      // ===== 27 CUBIES =====
      // Chaque cubie stocke sa position logique lp:{x,y,z} dans {-1,0,1}³
      // .claude 09/06/2026
      const cubies = [];
      const mkMat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, metalness: 0.05 });

      for (let x = -1; x <= 1; x++) {
        for (let y = -1; y <= 1; y++) {
          for (let z = -1; z <= 1; z++) {
            const geo = new THREE.BoxGeometry(CUBIE_SIZE, CUBIE_SIZE, CUBIE_SIZE);
            const mesh = new THREE.Mesh(geo, [
              mkMat(x ===  1 ? COLORS.right  : COLORS.inner),
              mkMat(x === -1 ? COLORS.left   : COLORS.inner),
              mkMat(y ===  1 ? COLORS.top    : COLORS.inner),
              mkMat(y === -1 ? COLORS.bottom : COLORS.inner),
              mkMat(z ===  1 ? COLORS.front  : COLORS.inner),
              mkMat(z === -1 ? COLORS.back   : COLORS.inner),
            ]);

            mesh.position.set(x * STEP, y * STEP, z * STEP);

            const edgesMesh = new THREE.LineSegments(
              new THREE.EdgesGeometry(geo),
              new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4 })
            );
            mesh.add(edgesMesh);

            cubeGroup.add(mesh);
            mesh.userData.lp = { x, y, z };
            cubies.push(mesh);
          }
        }
      }

      // ===== ANIMATION D'ENTRÉE =====
      cubies.forEach((c, i) => {
        c.position.set(
          (Math.random() - 0.5) * 80,
          (Math.random() - 0.5) * 80,
          (Math.random() - 0.5) * 80,
        );
        c.scale.set(0, 0, 0);
        const { x, y, z } = c.userData.lp;
        gsap.to(c.position, { x: x * STEP, y: y * STEP, z: z * STEP, duration: 1.4, ease: "power4.out", delay: i * 0.008 });
        gsap.to(c.scale,    { x: 1, y: 1, z: 1,                       duration: 0.7, ease: "back.out(1.6)", delay: i * 0.008 });
      });

      // ===== ROTATION D'UNE COUCHE =====
      // Pivot temporaire dans cubeGroup : on reparente les 9 cubies,
      // on anime le pivot, puis on reparente retour avec snap sur grille.
      // track=true : enregistre le move dans moveHistory (false pendant le reset)
      // .claude 09/06/2026
      let animating = false;
      const moveHistory = [];

      // duration : 0.35 = interaction user, valeur plus basse pour scramble/reset
      // .claude 09/06/2026
      const rotateFace = (axis, layerVal, dir, onDone, track = true, duration = 0.35) => {
        if (animating) return;
        animating = true;
        if (track) moveHistory.push({ axis, layerVal, dir });

        const layer = cubies.filter(c => c.userData.lp[axis] === layerVal);
        const pivot = new THREE.Group();
        cubeGroup.add(pivot);

        layer.forEach(c => {
          const pos  = c.position.clone();
          const quat = c.quaternion.clone();
          cubeGroup.remove(c);
          pivot.add(c);
          c.position.copy(pos);
          c.quaternion.copy(quat);
        });

        gsap.to(pivot.rotation, {
          [axis]: dir * Math.PI / 2,
          duration,
          ease: "power2.inOut",
          onComplete: () => {
            const pivotQuat = pivot.quaternion.clone();
            const pivotMat  = new THREE.Matrix4().makeRotationFromQuaternion(pivotQuat);

            layer.forEach(c => {
              const newPos  = c.position.clone().applyMatrix4(pivotMat);
              const newQuat = pivotQuat.clone().multiply(c.quaternion);

              pivot.remove(c);
              cubeGroup.add(c);

              // Snap sur la grille pour éviter la dérive numérique
              c.position.set(
                Math.round(newPos.x / STEP) * STEP,
                Math.round(newPos.y / STEP) * STEP,
                Math.round(newPos.z / STEP) * STEP,
              );
              c.quaternion.copy(newQuat);
              c.userData.lp = {
                x: Math.round(c.position.x / STEP),
                y: Math.round(c.position.y / STEP),
                z: Math.round(c.position.z / STEP),
              };
            });

            cubeGroup.remove(pivot);
            animating = false;
            onDone?.();
          },
        });
      };

      // ===== SCRAMBLE =====
      // Pré-génère les moves, les stocke pour pouvoir les inverser au reset
      // .claude 09/06/2026
      const SCRAMBLE_MOVES = 18;
      const AXES   = ['x', 'y', 'z'];
      const LAYERS = [-1, 0, 1];

      const scrambleMoves = Array.from({ length: SCRAMBLE_MOVES }, () => ({
        axis:     AXES[Math.floor(Math.random() * 3)],
        layerVal: LAYERS[Math.floor(Math.random() * 3)],
        dir:      Math.random() > 0.5 ? 1 : -1,
      }));

      const runScramble = (idx) => {
        if (idx >= scrambleMoves.length) { resetIdle(); return; }
        const { axis, layerVal, dir } = scrambleMoves[idx];
        rotateFace(axis, layerVal, dir, () => runScramble(idx + 1), true, 0.12);
      };

      // Lancer le scramble après l'animation d'entrée, auto-rotation démarre immédiatement
      // .claude 09/06/2026
      setTimeout(() => { autoRotating = true; runScramble(0); }, 1800);

      // ===== RESET VERS ÉTAT RÉSOLU =====
      // Rejoue tout moveHistory (scramble + moves user) à l'envers, dir inversée
      // track=false : le reset lui-même n'est pas enregistré dans l'historique
      // .claude 09/06/2026
      const runUnscramble = (snapshot, idx) => {
        if (idx < 0) { moveHistory.length = 0; resetIdle(); return; }
        const { axis, layerVal, dir } = snapshot[idx];
        rotateFace(axis, layerVal, -dir, () => runUnscramble(snapshot, idx - 1), false, 0.12);
      };

      const handleReset = () => {
        if (animating || moveHistory.length === 0) return;
        const snapshot = [...moveHistory];
        runUnscramble(snapshot, snapshot.length - 1);
      };

      // Exposer handleReset au JSX via ref
      resetRef.current = handleReset;

      // ===== INTERACTION =====
      const raycaster = new THREE.Raycaster();
      const getNDC = (e) => {
        const r = renderer.domElement.getBoundingClientRect();
        return new THREE.Vector2(
          ((e.clientX - r.left) / r.width) * 2 - 1,
          -((e.clientY - r.top) / r.height) * 2 + 1,
        );
      };

      // Rotation cube entier (drag sur espace vide)
      let wholeDrag = false;
      let prevMouse = { x: 0, y: 0 };
      let velX = 0, velY = 0;

      // Auto-rotation douce après inactivité, s'estompe au retour d'interaction
      // .claude 09/06/2026
      const IDLE_DELAY = 2000;
      const AUTO_SPEED = 0.0003;
      let idleTimer    = null;
      let autoRotating = false;
      let autoOpacity  = 0;

      const resetIdle = () => {
        autoRotating = false;
        clearTimeout(idleTimer);
        idleTimer = setTimeout(() => { autoRotating = true; }, IDLE_DELAY);
      };

      // Rotation couche (drag sur un cubie)
      // normalWorld : normale de la face cliquée en espace monde
      let faceHit = null;
      const DRAG_THRESH = 8;

      // Bloquer interaction pendant l'animation d'entrée + scramble
      // .claude 09/06/2026
      let interactionEnabled = false;
      setTimeout(() => { interactionEnabled = true; }, 1800 + SCRAMBLE_MOVES * 380);

      const onDown = (e) => {
        if (!interactionEnabled || animating) return;
        resetIdle();
        faceHit   = null;
        wholeDrag = false;

        const ndc  = getNDC(e);
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(cubies, false);

        if (hits.length > 0) {
          const h = hits[0];
          h.object.updateWorldMatrix(true, false);
          const normalWorld = h.face.normal.clone().transformDirection(h.object.matrixWorld);
          faceHit = { cubie: h.object, normalWorld, mouseStart: { x: e.clientX, y: e.clientY } };
        } else {
          wholeDrag = true;
          prevMouse = { x: e.clientX, y: e.clientY };
        }
        renderer.domElement.style.cursor = "grabbing";
      };

      const onMove = (e) => {
        if (animating) return;

        if (wholeDrag) {
          velX = (e.clientX - prevMouse.x) * 0.005;
          velY = (e.clientY - prevMouse.y) * 0.005;
          prevMouse = { x: e.clientX, y: e.clientY };
          return;
        }

        if (!faceHit) return;
        const dx = e.clientX - faceHit.mouseStart.x;
        const dy = e.clientY - faceHit.mouseStart.y;
        if (Math.sqrt(dx * dx + dy * dy) < DRAG_THRESH) return;

        // Direction du drag en espace monde (plan caméra)
        const camRight  = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
        const camUp     = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
        const dragWorld = camRight.clone().multiplyScalar(dx).add(camUp.clone().multiplyScalar(-dy)).normalize();

        // Axe de rotation = normale face × direction drag
        const axisWorld = new THREE.Vector3().crossVectors(faceHit.normalWorld, dragWorld);

        // Convertir dans l'espace local du cubeGroup
        const axisLocal = axisWorld.clone().applyQuaternion(cubeGroup.quaternion.clone().invert());

        // Arrondir à l'axe principal le plus proche
        const ax = Math.abs(axisLocal.x), ay = Math.abs(axisLocal.y), az = Math.abs(axisLocal.z);
        let axis, sign;
        if      (ax >= ay && ax >= az) { axis = 'x'; sign = axisLocal.x > 0 ? 1 : -1; }
        else if (ay >= ax && ay >= az) { axis = 'y'; sign = axisLocal.y > 0 ? 1 : -1; }
        else                           { axis = 'z'; sign = axisLocal.z > 0 ? 1 : -1; }

        const layerVal = faceHit.cubie.userData.lp[axis];
        faceHit = null;
        rotateFace(axis, layerVal, sign);
      };

      const onUp = () => {
        wholeDrag = false;
        faceHit   = null;
        renderer.domElement.style.cursor = "grab";
      };

      renderer.domElement.addEventListener("mousedown", onDown);
      renderer.domElement.addEventListener("mousemove", onMove);
      renderer.domElement.addEventListener("mouseup",   onUp);
      renderer.domElement.addEventListener("mouseleave", onUp);

      // ===== BOUCLE DE RENDU =====
      let raf;
      const loop = () => {
        raf = requestAnimationFrame(loop);
        velX *= 0.92;
        velY *= 0.92;
        cubeGroup.rotation.y += velX;
        cubeGroup.rotation.x += velY;

        // Interpolation douce de l'opacité auto-rotation (0→1 idle, 1→0 interaction)
        // .claude 09/06/2026
        autoOpacity += (autoRotating ? 1 : 0) * 0.02 - autoOpacity * 0.02;
        cubeGroup.rotation.y += AUTO_SPEED * autoOpacity;

        renderer.render(scene, camera);
      };
      loop();

      // ===== CLEANUP =====
      cleanup = () => {
        cancelAnimationFrame(raf);
        clearTimeout(idleTimer);
        resetRef.current = null;
        renderer.domElement.removeEventListener("mousedown", onDown);
        renderer.domElement.removeEventListener("mousemove", onMove);
        renderer.domElement.removeEventListener("mouseup",   onUp);
        renderer.domElement.removeEventListener("mouseleave", onUp);
        try { mountEl.removeChild(renderer.domElement); } catch {}
        renderer.dispose();
      };
    })();

    return () => { mounted = false; cleanup?.(); };
  }, []);

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      <div ref={mountRef} style={{ width: "100%", height: "100%" }} />
      {/* Bouton reset vers état résolu — .claude 09/06/2026 */}
      <button
        onClick={() => resetRef.current?.()}
        style={{
          position: "absolute",
          bottom: "16px",
          left: "50%",
          transform: "translateX(-50%)",
          padding: "8px 20px",
          background: "rgba(255,255,255,0.1)",
          color: "#fff",
          border: "1px solid rgba(255,255,255,0.3)",
          borderRadius: "4px",
          cursor: "pointer",
          fontSize: "13px",
          letterSpacing: "0.05em",
          backdropFilter: "blur(4px)",
          transition: "background 0.2s",
        }}
        onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.2)"}
        onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.1)"}
      >
        Reset
      </button>
    </div>
  );
}
