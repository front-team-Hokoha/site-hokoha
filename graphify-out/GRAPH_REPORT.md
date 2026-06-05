# Graph Report - .  (2026-06-05)

## Corpus Check
- 47 files · ~1,411,975 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 436 nodes · 565 edges · 39 communities (23 shown, 16 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 52 edges (avg confidence: 0.85)
- Token cost: 16,700 input · 4,000 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Animation System & Config|Animation System & Config]]
- [[_COMMUNITY_Offres Grid Architecture|Offres Grid Architecture]]
- [[_COMMUNITY_Layout & Shared Components|Layout & Shared Components]]
- [[_COMMUNITY_Obsidian Core Plugins|Obsidian Core Plugins]]
- [[_COMMUNITY_Savoir-Faire Content Cards|Savoir-Faire Content Cards]]
- [[_COMMUNITY_Astro Type Definitions|Astro Type Definitions]]
- [[_COMMUNITY_Business & Tech Concepts|Business & Tech Concepts]]
- [[_COMMUNITY_Obsidian Workspace|Obsidian Workspace]]
- [[_COMMUNITY_Design & Typography Concepts|Design & Typography Concepts]]
- [[_COMMUNITY_Freepik Assets & Docs|Freepik Assets & Docs]]
- [[_COMMUNITY_Project Dependencies|Project Dependencies]]
- [[_COMMUNITY_Métier Offers Content|Métier Offers Content]]
- [[_COMMUNITY_Contact Form (AideMail)|Contact Form (AideMail)]]
- [[_COMMUNITY_Marquee Component|Marquee Component]]
- [[_COMMUNITY_Range Slider Widget|Range Slider Widget]]
- [[_COMMUNITY_TypeScript Config|TypeScript Config]]
- [[_COMMUNITY_Favicon Config|Favicon Config]]
- [[_COMMUNITY_Polygon Flip Expand|Polygon Flip Expand]]
- [[_COMMUNITY_Réalisations Pages|Réalisations Pages]]
- [[_COMMUNITY_Astro Settings|Astro Settings]]
- [[_COMMUNITY_Claude Local Settings|Claude Local Settings]]
- [[_COMMUNITY_POC TestSF Package|POC TestSF Package]]
- [[_COMMUNITY_OKA Design System Version|OKA Design System Version]]
- [[_COMMUNITY_VSCode Extensions|VSCode Extensions]]
- [[_COMMUNITY_VSCode Launch Config|VSCode Launch Config]]
- [[_COMMUNITY_Claude Settings|Claude Settings]]
- [[_COMMUNITY_Obsidian App Config|Obsidian App Config]]
- [[_COMMUNITY_Mobile Capture Features|Mobile Capture Features]]
- [[_COMMUNITY_Equipe Page|Equipe Page]]
- [[_COMMUNITY_Symfony & Test Content|Symfony & Test Content]]
- [[_COMMUNITY_Savoir-Faire Paragraph|Savoir-Faire Paragraph]]
- [[_COMMUNITY_Paiement Web Content|Paiement Web Content]]
- [[_COMMUNITY_Streaming Web Content|Streaming Web Content]]

## God Nodes (most connected - your core abstractions)
1. `../../layouts/Layout.astro` - 18 edges
2. `../../../../animations/RevealText.astro` - 17 edges
3. `./_accueil/Offres/Offres.astro` - 17 edges
4. `../../../../components/commun/polygones/PolygoneFlipExpand.astro` - 14 edges
5. `./_accueil/Entreprise/Entreprise.astro` - 11 edges
6. `./components/GrilleOffresWeb.astro` - 11 edges
7. `./_accueil/Hero/Hero.astro` - 10 edges
8. `./_accueil/SavoirFaire/SavoirFaire.astro` - 10 edges
9. `CLAUDE.md — Project Configuration` - 10 edges
10. `Markdown Content Pattern Documentation` - 10 edges

## Surprising Connections (you probably didn't know these)
- `Avantages.astro — section avantages composée (ancienne doc)` --semantically_similar_to--> `Section Bénéfices — avantages agence Hokoha`  [INFERRED] [semantically similar]
  documentation-outdated.md → wireframe/benefices.pdf
- `Formulaire de contact Astro (contact.astro)` --implements--> `Page Contact — route /contact`  [INFERRED]
  aide-mail-astro-php.md → wireframe/Contact.pdf
- `Formulaire de contact Astro (contact.astro)` --rationale_for--> `Wireframe — Page Contact`  [INFERRED]
  aide-mail-astro-php.md → wireframe/Contact.pdf
- `Marquee.astro — wrapper défilement sok-marquee` --conceptually_related_to--> `Wireframe — Page Accueil`  [INFERRED]
  marquee.md → wireframe/Accueil.pdf
- `freepik-image-video-ambiance — ressources visuelles Freepik` --references--> `Page Accueil — route / du site Hokoha`  [INFERRED]
  freepik-image-video-ambiance.txt → wireframe/Accueil.pdf

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Offres section: GrilleOffres* components bind PolygoneFlipExpand to markdown content** — offres_offres, components_grilleoffresai, components_grilleoffresapp, components_grilleoffresmetier, components_grilleofresweb, polygones_polygoneflipexpand [EXTRACTED 1.00]
- **Scroll-driven flip animation loop: ScrollTrigger dispatches offre:enter, PolygoneFlipExpand listens and flips** — offres_scrolltrigger_pin, polygones_offre_enter_event, polygones_polygoneflipexpand [EXTRACTED 1.00]
- **AI offer content: markdown files bound into GrilleOffresAi via PolygoneFlipExpand detailMd prop** — components_grilleoffresai, ia_analyse_images, ia_analyse_texte, ia_chatbot, ia_detection_personnes, ia_generation_contenu, ia_ia_iot, ia_llm, ia_prediction_recommandation, ia_reconnaissance_vocale [EXTRACTED 1.00]
- **Couverture multi-plateforme mobile (iOS, Android, Windows via MAUI)** — mobile_maui, mobile_android, mobile_ios, mobile_windows_mobile [INFERRED 0.90]
- **Fonctionnalités terrain mobile (photos, signatures, sync, Bluetooth)** — mobile_prise_photos, mobile_signatures, mobile_sync_donnees, mobile_bluetooth [INFERRED 0.85]
- **Intégration outils métier (Odoo ERP, automatisation, migration, processus)** — metier_odoo, metier_traitements_automatises, metier_migration_outils, metier_processus [INFERRED 0.85]

## Communities (39 total, 16 thin omitted)

### Community 0 - "Animation System & Config"
Cohesion: 0.07
Nodes (43): gsap/all, ANIMATION_TRIGGER, getStartPosition(), ../animations/AppearDown.astro, ../animations/AppearGroup.astro, ../animations/AppearUp.astro, ../animations/FadeIn.astro, ../../../animations/RevealMask.astro (+35 more)

### Community 1 - "Offres Grid Architecture"
Cohesion: 0.05
Nodes (45): ../Hero/components/GrilleIntro.astro, ./components/GrilleOffresWeb.astro, GrilleOffresWeb, ./dev.md, ../../../../contenus/accueil/offre/ia/analyse-images.md, ../../../../contenus/accueil/offre/ia/analyse-texte.md, ../../../../contenus/accueil/offre/ia/detection-personnes.md, ../../../../contenus/accueil/offre/ia/generation-contenu.md (+37 more)

### Community 2 - "Layout & Shared Components"
Cohesion: 0.07
Nodes (22): ../components/commun/avantages/Avantage.astro, ../components/commun/Footer.astro, ../../../../components/commun/GlobalStyles.astro, ../../../../components/commun/MediaWrapper.astro, ../../../../assets/videos/realisations/Hibou/Hibou.mp4, ../contenus/contact/titre-contact.md, ../contenus/equipe/paragraphe-equipe.md, ../contenus/equipe/paragraphe-formation.md (+14 more)

### Community 3 - "Obsidian Core Plugins"
Cohesion: 0.06
Nodes (31): audio-recorder, backlink, bases, bookmarks, canvas, command-palette, daily-notes, editor-status (+23 more)

### Community 4 - "Savoir-Faire Content Cards"
Cohesion: 0.11
Nodes (30): Savoir-Faire 1 — Développer & interconnecter, Savoir-Faire 2 — Sécuriser & fiabiliser, Savoir-Faire 3 — Concevoir des interfaces, Savoir-Faire 4 — Intégrer des fonctionnalités innovantes, Astro 6 — Static Site Framework, astro:page-load Event Convention, src/contenus — Editable Markdown Content Pattern, GitHub Pages Deployment (gh-pages branch) (+22 more)

### Community 5 - "Astro Type Definitions"
Cohesion: 0.08
Nodes (23): AllValuesOf, CollectionEntry, CollectionKey, ContentConfig, DataEntryMap, ExtractCollectionFilterType, ExtractEntryFilterType, ExtractErrorType (+15 more)

### Community 6 - "Business & Tech Concepts"
Cohesion: 0.09
Nodes (23): Développement cross-platform, ERP (Enterprise Resource Planning), Offline-first / Travail hors ligne, Single Sign-On (SSO) / Authentification centralisée, Communication temps réel, Migration d'outils, Odoo ERP, Modélisation de processus (+15 more)

### Community 7 - "Obsidian Workspace"
Cohesion: 0.14
Nodes (20): active, bases:Créer une nouvelle base, canvas:Créer une nouvelle toile, command-palette:Ouvrir la palette de commandes, daily-notes:Ouvrir la note quotidienne, graph:Ouvrir la vue graphique, switcher:Ouvrir le sélecteur rapide, templates:Insérer le modèle (+12 more)

### Community 8 - "Design & Typography Concepts"
Cohesion: 0.11
Nodes (20): Lorem Ipsum Placeholder Content Pattern, John D. — Hommage Person, OKA Typography Classes (oka-h, oka-text), Diversite Sectorielle (industries, services, sante, commerce), sok-text-color Highlight Class, Contact Page Title, Equipe Section Paragraph, Formation Section Paragraph (+12 more)

### Community 9 - "Freepik Assets & Docs"
Cohesion: 0.12
Nodes (20): Freepik — images/vidéos offre Application Mobile, freepik-image-video-ambiance — ressources visuelles Freepik, Freepik — images/vidéos offre Intelligence Artificielle, Freepik — images/vidéos offre Objets Connectés (IoT), Freepik — images/vidéos offre Logiciels Métiers, Freepik — images/vidéos offre Solutions Web, astro:page-load — événement Astro view transitions, Avantages.astro — section avantages composée (ancienne doc) (+12 more)

### Community 10 - "Project Dependencies"
Cohesion: 0.11
Nodes (19): dependencies, @astrojs/react, gsap, react, react-dom, @studio-freight/lenis, three, @types/react (+11 more)

### Community 11 - "Métier Offers Content"
Cohesion: 0.15
Nodes (13): ../../../../contenus/accueil/offre/metier/api.md, ../../../../contenus/accueil/offre/metier/base-de-donnees.md, ../../../../contenus/accueil/offre/metier/ecommerce.md, ../../../../contenus/accueil/offre/metier/facturation-electronique.md, ../../../../contenus/accueil/offre/metier/interface-mobile.md, ../../../../contenus/accueil/offre/metier/migration-outils.md, ../../../../contenus/accueil/offre/metier/odoo.md, ../../../../contenus/accueil/offre/metier/traitements-automatises.md (+5 more)

### Community 12 - "Contact Form (AideMail)"
Cohesion: 0.29
Nodes (10): Formulaire de contact Astro (contact.astro), CORS — Access-Control-Allow-Origin pour domaine séparé, aide-mail-astro-php — Formulaire Astro + PHPMailer, Fetch API — POST FormData vers mail.php, PHPMailer — script mail.php SMTP, Page Contact — route /contact, Honeypot anti-spam — champ caché pour filtrage bots, StaticForms API — service soumission formulaire (api.staticforms.dev) (+2 more)

### Community 13 - "Marquee Component"
Cohesion: 0.43
Nodes (7): Marquee accessibilité aria-hidden (doublons ignorés par liseuses), Marquee.astro — wrapper défilement sok-marquee, Marquee CSS @keyframes animation (40s linear infinite), Marquee prop direction (-normal / -reverse), Marquee — Documentation composant défilement horizontal, MarqueeItem.astro — élément image+texte dans le marquee, Marquee prop modifier (-rowD / -colD / -no-image / -no-text)

### Community 15 - "TypeScript Config"
Cohesion: 0.29
Nodes (6): compilerOptions, jsx, jsxImportSource, exclude, extends, include

### Community 16 - "Favicon Config"
Cohesion: 0.40
Nodes (6): apple-touch-icon.png — iOS/Android home screen, Favicon — Documentation setup, Favicon compatibilité Google Search (48×48px minimum), favicon.ico — universal fallback, RealFaviconGenerator — outil de génération favicon, Favicon SVG source icon (512×512)

### Community 19 - "Réalisations Pages"
Cohesion: 0.50
Nodes (4): Page Projet détail — route /realisations/[projet], Page Réalisations — liste des projets, Wireframe — Page Projet (détails), Wireframe — Page Réalisations

## Knowledge Gaps
- **205 isolated node(s):** `allowedDirectories`, `recommendations`, `unwantedRecommendations`, `version`, `configurations` (+200 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `./_accueil/Offres/Offres.astro` connect `Offres Grid Architecture` to `Animation System & Config`, `Métier Offers Content`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Why does `../../../../animations/RevealText.astro` connect `Animation System & Config` to `Offres Grid Architecture`, `Layout & Shared Components`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Why does `gsap` connect `Project Dependencies` to `Animation System & Config`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **What connects `allowedDirectories`, `recommendations`, `unwantedRecommendations` to the rest of the system?**
  _214 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Animation System & Config` be split into smaller, more focused modules?**
  _Cohesion score 0.06721215663354763 - nodes in this community are weakly interconnected._
- **Should `Offres Grid Architecture` be split into smaller, more focused modules?**
  _Cohesion score 0.05203619909502263 - nodes in this community are weakly interconnected._
- **Should `Layout & Shared Components` be split into smaller, more focused modules?**
  _Cohesion score 0.06628787878787878 - nodes in this community are weakly interconnected._