// Documentation : R:\E-PRODUCTION\01-DEVELOPPEMENT\44-Hokoha-Site Web\c-CONCEPTION\composants\RubiksCube.md
import { useEffect, useRef } from "react";
import { gsap } from "gsap";

// =============================================================================
// CONFIGURATION — tous les réglages ajustables du composant
// .claude 10/06/2026
// =============================================================================

// --- Géométrie ---------------------------------------------------------------
const CUBIE_SIZE = 2.5;   // taille d'un cubie en unités Three.js
const GAP        = 0.3;   // espacement entre cubies
const STEP       = CUBIE_SIZE + GAP; // calculé — ne pas modifier

// --- Couleurs faces (schéma occidental standard) -----------------------------
const COLORS_old = {
right:  0xF4A261, // pêche
left:   0x90BE6D, // herbe
top:    0xFFFFFF, // blanc
bottom: 0xFFD166, // miel
front:  0x457B9D, // bleu céruléen
back:   0xA8DADC, // azur doux

  inner:  0x1a1a1a, // faces internes (invisibles côté extérieur)
};
const COLORS = {
  right:  0xC41E3A, // droite  → rouge
  left:   0xFF6000, // gauche  → orange
  top:    0xFFFFFF, // dessus  → blanc
  bottom: 0xFFD500, // dessous → jaune
  front:  0x009B48, // avant   → vert
  back:   0x0051A2, // arrière → bleu
  inner:  0x1a1a1a, // faces internes (invisibles côté extérieur)
};


// --- Arêtes ------------------------------------------------------------------
const SHOW_INNER_EDGES = false; // false = arêtes des faces internes invisibles
const EDGE_OPACITY     = 0.8;   // opacité des arêtes colorées
// HIDE_SHARED_EDGES true => masque les arêtes communes à deux faces colorées
// (celles qui changeaient de couleur/scintillaient pendant les rotations)
const HIDE_SHARED_EDGES = true;
// Atténuation par profondeur : les arêtes/faces loin de la caméra se fondent
// vers FOG_COLOR (plus sombres). DEPTH_FADE false = désactivé.
// FOG_NEAR = distance où le fondu commence, FOG_FAR = distance où il est total.
const DEPTH_FADE = true;
const FOG_COLOR  = 0x000000; // couleur cible du fondu (sombre = arêtes arrière plus ternes)
const FOG_NEAR   = 14;
const FOG_FAR    = 32;
// .claude 22/06/2026

// --- Remplissage des faces (occlusion des arêtes arrière) --------------------
// OCCLUDE_FACES true  => faces opaques qui masquent les arêtes en arrière-plan
//               false => faces invisibles (wireframe transparent, toutes arêtes visibles)
// FACE_USE_COLORS true => chaque face remplie de sa couleur (cube plein), false => couleur unie FACE_FILL_COLOR
// .claude 22/06/2026
const OCCLUDE_FACES    = true;
const FACE_USE_COLORS  = true;
const FACE_FILL_COLOR  = 0x0e0e0e; // couleur de remplissage si FACE_USE_COLORS = false
const FACE_FILL_OPACITY = 0.3;       // <1 = faces semi-transparentes

// --- Caméra ------------------------------------------------------------------
const CAM_FOV      = 40;               // angle de champ en degrés — petit = moins de déformation
const CAM_POS      = [13, 11, 13];     // position [x, y, z] — plus loin = cube plus petit

// --- Orientation initiale du cube --------------------------------------------
// x négatif = face du dessus vers caméra, y = rotation horizontale (PI/4 = 45° isométrique)
const CUBE_ROT_X   = 0;
const CUBE_ROT_Y   = Math.PI / 4;

// --- Lumières ----------------------------------------------------------------
const AMBIENT_INTENSITY     = 1.2;        // lumière ambiante — éclaire uniformément
const SUN_INTENSITY         = 2.5;        // lumière directionnelle — crée les ombres/reflets
const SUN_POS               = [8, 12, 6]; // position [x, y, z] de la lumière directionnelle

// --- Animation d'entrée (assemblage) ----------------------------------------
const ENTRY_SCATTER_RANGE   = 80;   // amplitude de la dispersion initiale des cubies
const ENTRY_MOVE_DURATION   = 2.4;  // durée du déplacement vers position finale (secondes)
const ENTRY_SCALE_DURATION  = 0.7;  // durée de l'apparition en scale
const ENTRY_STAGGER         = 0.008; // délai entre chaque cubie (secondes)

// --- Rotation des couches ----------------------------------------------------
const ROTATE_DURATION_USER     = 0.35; // durée rotation déclenchée par l'utilisateur (secondes)
const ROTATE_DURATION_SCRAMBLE = 0.22; // durée rotation pendant le scramble/reset (secondes)

// --- Scramble ----------------------------------------------------------------
const SCRAMBLE_MOVES = 5; // nombre de mouvements aléatoires au démarrage

// --- Auto-rotation (idle) ----------------------------------------------------
const IDLE_DELAY    = 500;   // ms d'inactivité avant déclenchement de l'auto-rotation
const AUTO_SPEED_Y  = 0.0003; // vitesse rotation axe Y (rad/frame)
const AUTO_SPEED_X  = 0.4;    // ratio vitesse X par rapport à Y (0 = pas de X, 1 = même vitesse)
const AUTO_FADE     = 0.02;   // vitesse du fondu entrée/sortie de l'auto-rotation (par frame)

// --- Reset externe -----------------------------------------------------------
// Nom de l'événement window qui déclenche le reset du cube.
// Déclencher ailleurs avec : window.dispatchEvent(new Event("cube:reset"))
// .claude 22/06/2026
const RESET_EVENT = "cube:reset";

// --- Interaction drag --------------------------------------------------------
const DRAG_SENSITIVITY  = 0.005; // sensibilité du drag pour rotation du cube entier
const DRAG_INERTIA      = 0.99;  // coefficient de freinage (0.99 = longue inertie, 0.5 = stop rapide)
const DRAG_THRESH_LAYER = 8;     // pixels minimum avant de déclencher une rotation de couche

// =============================================================================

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
      // Brouillard de profondeur : atténue arêtes/faces éloignées vers FOG_COLOR
      // .claude 22/06/2026
      if (DEPTH_FADE) scene.fog = new THREE.Fog(FOG_COLOR, FOG_NEAR, FOG_FAR);
      const camera = new THREE.PerspectiveCamera(
        CAM_FOV,
        mountEl.clientWidth / mountEl.clientHeight,
        0.1,
        1000
      );
      camera.position.set(...CAM_POS);
      camera.lookAt(0, 0, 0);

      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setSize(mountEl.clientWidth, mountEl.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.style.cursor = "grab";
      mountEl.appendChild(renderer.domElement);

      // ===== LUMIÈRES =====
      scene.add(new THREE.AmbientLight(0xffffff, AMBIENT_INTENSITY));
      const sun = new THREE.DirectionalLight(0xffffff, SUN_INTENSITY);
      sun.position.set(...SUN_POS);
      scene.add(sun);

      // ===== GROUPE CUBE =====
      const cubeGroup = new THREE.Group();
      scene.add(cubeGroup);
      cubeGroup.rotation.set(CUBE_ROT_X, CUBE_ROT_Y, 0);

      // ===== 27 CUBIES =====
      // Chaque cubie stocke sa position logique lp:{x,y,z} dans {-1,0,1}³
      // .claude 09/06/2026
      const cubies = [];
      // Matériau de face. c = couleur de la face (COLORS.*).
      // OCCLUDE_FACES false => face invisible (opacity 0), toutes les arêtes visibles.
      // OCCLUDE_FACES true  => face remplie qui écrit la profondeur et masque les arêtes arrière.
      //   FACE_USE_COLORS choisit entre couleur de face et FACE_FILL_COLOR unie.
      // .claude 22/06/2026
      const mkMat = (c) => {
        if (!OCCLUDE_FACES) {
          return new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
        }
        const fill = FACE_USE_COLORS ? c : FACE_FILL_COLOR;
        return new THREE.MeshBasicMaterial({
          color: fill,
          transparent: FACE_FILL_OPACITY < 1,
          opacity: FACE_FILL_OPACITY,
        });
      };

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

            // Arêtes colorées : on trace les 12 arêtes du cubie UNE seule fois
            // (et non 4 par face) pour éviter le double-tracé en deux couleurs qui
            // scintillait pendant les rotations. Chaque arête borde 2 faces :
            //  - 2 faces colorées (outer) => arête "commune à deux couleurs"
            //    masquée si HIDE_SHARED_EDGES, sinon couleur de la 1ʳᵉ face
            //  - 1 face colorée            => couleur de cette face
            //  - 0 face colorée            => arête interne (COLORS.inner)
            // .claude 22/06/2026
            const h = CUBIE_SIZE / 2;
            // outer[face] = true si cette face est extérieure pour ce cubie
            const outer = {
              right:  x ===  1, left:   x === -1,
              top:    y ===  1, bottom: y === -1,
              front:  z ===  1, back:   z === -1,
            };
            // Les 12 arêtes : 2 faces adjacentes (a,b) + segment [p1,p2]
            const edges = [
              { a: "top",    b: "front",  p1: [-h, h, h], p2: [ h, h, h] },
              { a: "top",    b: "back",   p1: [-h, h,-h], p2: [ h, h,-h] },
              { a: "bottom", b: "front",  p1: [-h,-h, h], p2: [ h,-h, h] },
              { a: "bottom", b: "back",   p1: [-h,-h,-h], p2: [ h,-h,-h] },
              { a: "right",  b: "front",  p1: [ h,-h, h], p2: [ h, h, h] },
              { a: "right",  b: "back",   p1: [ h,-h,-h], p2: [ h, h,-h] },
              { a: "left",   b: "front",  p1: [-h,-h, h], p2: [-h, h, h] },
              { a: "left",   b: "back",   p1: [-h,-h,-h], p2: [-h, h,-h] },
              { a: "right",  b: "top",    p1: [ h, h,-h], p2: [ h, h, h] },
              { a: "right",  b: "bottom", p1: [ h,-h,-h], p2: [ h,-h, h] },
              { a: "left",   b: "top",    p1: [-h, h,-h], p2: [-h, h, h] },
              { a: "left",   b: "bottom", p1: [-h,-h,-h], p2: [-h,-h, h] },
            ];
            edges.forEach(({ a, b, p1, p2 }) => {
              const outerCount = (outer[a] ? 1 : 0) + (outer[b] ? 1 : 0);
              // Arête commune à deux faces colorées
              if (outerCount === 2) {
                if (HIDE_SHARED_EDGES) return;
              }
              // Arête purement interne
              if (outerCount === 0 && !SHOW_INNER_EDGES) return;
              const color = outerCount === 0
                ? COLORS.inner
                : COLORS[outer[a] ? a : b]; // 1ʳᵉ face colorée trouvée
              const g = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(...p1),
                new THREE.Vector3(...p2),
              ]);
              const line = new THREE.Line(
                g,
                new THREE.LineBasicMaterial({ color, transparent: true, opacity: EDGE_OPACITY })
              );
              mesh.add(line);
            });

            cubeGroup.add(mesh);
            mesh.userData.lp = { x, y, z };
            cubies.push(mesh);
          }
        }
      }

      // ===== ANIMATION D'ENTRÉE =====
      cubies.forEach((c, i) => {
        c.position.set(
          (Math.random() - 0.5) * ENTRY_SCATTER_RANGE,
          (Math.random() - 0.5) * ENTRY_SCATTER_RANGE,
          (Math.random() - 0.5) * ENTRY_SCATTER_RANGE,
        );
        c.scale.set(0, 0, 0);
        const { x, y, z } = c.userData.lp;
        gsap.to(c.position, { x: x * STEP, y: y * STEP, z: z * STEP, duration: ENTRY_MOVE_DURATION,  ease: "power4.out",    delay: i * ENTRY_STAGGER });
        gsap.to(c.scale,    { x: 1, y: 1, z: 1,                       duration: ENTRY_SCALE_DURATION, ease: "back.out(1.6)", delay: i * ENTRY_STAGGER });
      });

      // ===== ROTATION D'UNE COUCHE =====
      // Pivot temporaire dans cubeGroup : on reparente les 9 cubies,
      // on anime le pivot, puis on reparente retour avec snap sur grille.
      // track=true : enregistre le move dans moveHistory (false pendant le reset)
      // .claude 09/06/2026
      let animating = false;
      const moveHistory = [];

      const rotateFace = (axis, layerVal, dir, onDone, track = true, duration = ROTATE_DURATION_USER) => {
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
        rotateFace(axis, layerVal, dir, () => runScramble(idx + 1), true, ROTATE_DURATION_SCRAMBLE);
      };

      // Lancer le scramble après l'animation d'entrée, auto-rotation démarre immédiatement
      // .claude 09/06/2026
      const ENTRY_TOTAL = (ENTRY_MOVE_DURATION + 26 * ENTRY_STAGGER) * 1000;
      setTimeout(() => { autoRotating = true; runScramble(0); }, ENTRY_TOTAL);

      // ===== RESET VERS ÉTAT RÉSOLU =====
      // Rejoue tout moveHistory (scramble + moves user) à l'envers, dir inversée
      // track=false : le reset lui-même n'est pas enregistré dans l'historique
      // .claude 09/06/2026
      const runUnscramble = (snapshot, idx) => {
        if (idx < 0) { moveHistory.length = 0; resetIdle(); return; }
        const { axis, layerVal, dir } = snapshot[idx];
        rotateFace(axis, layerVal, -dir, () => runUnscramble(snapshot, idx - 1), false, ROTATE_DURATION_SCRAMBLE);
      };

      const handleReset = () => {
        if (animating || moveHistory.length === 0) return;
        const snapshot = [...moveHistory];
        runUnscramble(snapshot, snapshot.length - 1);
      };

      // Exposer handleReset au JSX via ref
      resetRef.current = handleReset;

      // Reset déclenché par un événement window externe
      // .claude 22/06/2026
      window.addEventListener(RESET_EVENT, handleReset);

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

      // Bloquer interaction pendant l'animation d'entrée + scramble
      // .claude 09/06/2026
      let interactionEnabled = false;
      setTimeout(() => { interactionEnabled = true; }, ENTRY_TOTAL + SCRAMBLE_MOVES * (ROTATE_DURATION_SCRAMBLE * 1000 + 20));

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
          velX = (e.clientX - prevMouse.x) * DRAG_SENSITIVITY;
          velY = (e.clientY - prevMouse.y) * DRAG_SENSITIVITY;
          prevMouse = { x: e.clientX, y: e.clientY };
          return;
        }

        if (!faceHit) return;
        const dx = e.clientX - faceHit.mouseStart.x;
        const dy = e.clientY - faceHit.mouseStart.y;
        if (Math.sqrt(dx * dx + dy * dy) < DRAG_THRESH_LAYER) return;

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
        velX *= DRAG_INERTIA;
        velY *= DRAG_INERTIA;
        cubeGroup.rotation.y += velX;
        cubeGroup.rotation.x += velY;

        // Interpolation douce auto-rotation sur deux axes
        // .claude 09/06/2026
        autoOpacity += (autoRotating ? 1 : 0) * AUTO_FADE - autoOpacity * AUTO_FADE;
        cubeGroup.rotation.y += AUTO_SPEED_Y * autoOpacity;
        cubeGroup.rotation.x += (AUTO_SPEED_Y * AUTO_SPEED_X) * autoOpacity;

        renderer.render(scene, camera);
      };
      loop();

      // ===== RESIZE RESPONSIVE =====
      // CUBIE_SIZE = unités Three.js (pas pixels) — cube reste proportionnel au canvas
      // ResizeObserver met à jour renderer + camera quand le conteneur change de taille
      // .claude 11/06/2026
      const onResize = () => {
        const w = mountEl.clientWidth;
        const h = mountEl.clientHeight;
        if (!w || !h) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      const resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(mountEl);

      // ===== CLEANUP =====
      cleanup = () => {
        cancelAnimationFrame(raf);
        clearTimeout(idleTimer);
        resizeObserver.disconnect();
        resetRef.current = null;
        window.removeEventListener(RESET_EVENT, handleReset);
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
      {/* Reset déclenché via window.dispatchEvent(new Event("cube:reset")) — .claude 22/06/2026 */}
    </div>
  );
}
