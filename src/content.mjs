// Single source of truth for the site. Every string is either plain text
// (same in both languages) or { en, fr }. build.mjs renders index.html (EN),
// fr.html (FR), en.html (EN, old URL) and ai.html from this file.

export const person = {
  first: 'Roua',
  last: 'Bouhouch',
  email: 'rouabouhouch777@gmail.com',
  github: 'https://github.com/rouabouhouch',
  linkedin: 'https://www.linkedin.com/in/roua-bouhouch',
  phone: '+33 6 03 53 57 44',
  phoneHref: 'tel:+33603535744',
  // FormSubmit endpoint (already activated): messages arrive by email.
  form: 'dff13b48ee4daa06201a3ae9a93f1d27',
  site: 'https://rouabouhouch.github.io/portfolio/',
  location: { en: 'Groningen, Netherlands', fr: 'Groningue, Pays-Bas' },
  role: { en: 'AI Engineer', fr: 'Ingénieure IA' },
};

export const ui = {
  skip: { en: 'Skip to content', fr: 'Aller au contenu' },
  nav: {
    about: { en: 'About', fr: 'Profil' },
    work: { en: 'Work', fr: 'Projets' },
    skills: { en: 'Skills', fr: 'Compétences' },
    roles: { en: 'Roles', fr: 'Rôles' },
    experience: { en: 'Experience', fr: 'Parcours' },
    contact: { en: 'Contact', fr: 'Contact' },
  },
  menu: { en: 'Menu', fr: 'Menu' },
  close: { en: 'Close', fr: 'Fermer' },
  langSwitch: { en: 'FR', fr: 'EN' },
  langSwitchLabel: { en: 'Lire en français', fr: 'Read in English' },

  heroIntro: { en: 'AI Engineer in Groningen.', fr: 'Ingénieure IA à Groningue.' },
  heroIntroStrong: { en: 'I build AI that ships.', fr: 'Je construis une IA qui sert.' },
  heroBio: {
    en: 'LLM and RAG pipelines, multi-agent workflows, and the software and deployment around them. MSc in Artificial Intelligence, background in C++ and full-stack engineering.',
    fr: 'Pipelines LLM et RAG, workflows multi-agents, et le logiciel et le déploiement autour. Master en Intelligence Artificielle, avec un socle en C++ et en développement full-stack.',
  },
  stats: [
    { n: '{projects}', en: 'projects with code, demo or report', fr: 'projets avec code, démo ou rapport' },
    { n: '5', en: 'roles since 2020, from freelance C++ to GenAI', fr: 'postes depuis 2020, du C++ freelance à la GenAI' },
    { n: '975', en: 'TOEIC score, working in English and French', fr: 'au TOEIC, je travaille en anglais et en français' },
  ],
  stackLabel: { en: 'My stack', fr: 'Ma stack' },
  stackHint: { en: 'hover to see the toolkit', fr: 'survolez pour voir les outils' },
  stackHintTouch: { en: 'tap to see the toolkit', fr: 'touchez pour voir les outils' },
  ctaWork: { en: 'See my work', fr: 'Voir mes projets' },
  ctaContact: { en: 'Get in touch', fr: 'Me contacter' },
  portraitAlt: { en: 'Portrait of Roua Bouhouch', fr: 'Portrait de Roua Bouhouch' },

  aboutKicker: { en: '01 / What I do', fr: '01 / Ce que je fais' },
  aboutTitle: { en: 'From requirements to <span>working AI.</span>', fr: 'Du besoin à <span>une IA qui tourne.</span>' },
  aboutStatement: {
    en: 'I care about traceability, reliability and real deployment, not demos alone.',
    fr: 'Je tiens à la traçabilité, à la fiabilité et au vrai déploiement, pas seulement aux démos.',
  },
  toolsTitle: { en: 'Tools I work with', fr: 'Les outils que j’utilise' },
  diagramTitle: { en: 'How a RAG pipeline I built is layered', fr: 'Les couches d’un pipeline RAG que j’ai construit' },
  diagramHint: { en: 'Drag to turn · click a layer', fr: 'Faites glisser pour tourner · cliquez sur une couche' },
  diagramNote: {
    en: 'Chatway, VINCI Energies. Industrial specifications in, traceable requirements out.',
    fr: 'Chatway, VINCI Energies. Des cahiers des charges industriels en entrée, des exigences traçables en sortie.',
  },

  workKicker: { en: '02 / Selected work', fr: '02 / Projets choisis' },
  workTitle: { en: 'Three projects, <span>up close.</span>', fr: 'Trois projets, <span>de près.</span>' },
  keepScrolling: { en: 'Keep scrolling for more projects', fr: 'Continuez pour voir plus de projets' },
  prev: { en: 'Previous project', fr: 'Projet précédent' },
  next: { en: 'Next project', fr: 'Projet suivant' },
  caseStudy: { en: 'Case study', fr: 'Étude de cas' },
  moreTitle: { en: 'More projects', fr: 'Autres projets' },
  moreHint: { en: 'Hover for a preview, click for details', fr: 'Survolez pour un aperçu, cliquez pour les détails' },
  allRepos: { en: 'All repositories', fr: 'Tous les dépôts' },
  watchItRun: { en: 'Watch it run', fr: 'Le voir tourner' },
  details: { en: 'Details', fr: 'Détails' },
  watchNote: {
    en: 'Live demo loaded from its own page. Open it in a new tab for the full experience.',
    fr: 'Démo en direct chargée depuis sa propre page. Ouvrez-la dans un nouvel onglet pour la version complète.',
  },
  openNewTab: { en: 'Open in new tab', fr: 'Ouvrir dans un nouvel onglet' },
  linkLabels: {
    demo: { en: 'Live demo', fr: 'Démo' },
    code: { en: 'Code', fr: 'Code' },
    video: { en: 'Video', fr: 'Vidéo' },
    report: { en: 'Report', fr: 'Rapport' },
    slides: { en: 'Slides', fr: 'Présentation' },
  },

  skillsKicker: { en: '03 / Skills', fr: '03 / Compétences' },
  skillsTitle: { en: 'Every skill, <span>with related projects and experience.</span>', fr: 'Chaque compétence, <span>avec les projets et expériences liés.</span>' },
  skillsNote: {
    en: 'No self-rated skill bars. Each skill links to the work where I used it.',
    fr: 'Pas de jauges d’auto-évaluation. Chaque compétence renvoie au travail où je l’ai utilisée.',
  },
  skillCol: { en: 'Skill', fr: 'Compétence' },
  usedInCol: { en: 'Used in', fr: 'Utilisée dans' },
  filterAll: { en: 'All', fr: 'Tout' },
  fieldFilter: { en: 'Filter projects by field', fr: 'Filtrer les projets par domaine' },

  rolesKicker: { en: '04 / Roles', fr: '04 / Rôles' },
  rolesTitle: { en: 'Where I’d fit <span>on your team.</span>', fr: 'Où je m’intègre <span>dans votre équipe.</span>' },
  rolesHint: { en: 'Turn a card over for the evidence', fr: 'Retournez une carte pour voir les preuves' },
  flip: { en: 'Turn over', fr: 'Retourner' },

  expKicker: { en: '05 / Experience', fr: '05 / Parcours' },
  expTitle: { en: 'Experience <span>and education.</span>', fr: 'Expérience <span>et formation.</span>' },
  now: { en: 'Now', fr: 'Actuel' },
  eduTitle: { en: 'Education, languages and certificate', fr: 'Formation, langues et certificat' },

  cvSubjectEn: 'CV request (English)',
  cvSubjectFr: 'Demande de CV (français)',
  copyEmail: { en: 'Copy email', fr: 'Copier l’e-mail' },
  copied: { en: 'Copied', fr: 'Copié' },
  qrCaption: { en: 'Scan to open my LinkedIn', fr: 'Scannez pour ouvrir mon LinkedIn' },

  talkKicker: { en: '06 / Contact', fr: '06 / Contact' },
  talkTitle: { en: 'Let’s <span>talk.</span>', fr: 'Parlons-<span>en.</span>' },
  talkText: {
    en: 'Questions about a project, a technical conversation, or something you are building with AI: send me a message here. For my CV, choose a language in the form and I will email you the current version.',
    fr: 'Une question sur un projet, un échange technique, ou un sujet IA sur lequel vous travaillez : écrivez-moi ici. Pour recevoir mon CV, choisissez une langue dans le formulaire et je vous envoie la version à jour par e-mail.',
  },
  dPhone: { en: 'Phone', fr: 'Téléphone' },
  formTopic: { en: 'What is it about?', fr: 'C’est à quel sujet ?' },
  topicMsg: { en: 'A message', fr: 'Un message' },
  topicCvEn: { en: 'CV in English', fr: 'CV en anglais' },
  topicCvFr: { en: 'CV in French', fr: 'CV en français' },
  fName: { en: 'Name', fr: 'Nom' },
  fEmail: { en: 'Email', fr: 'E-mail' },
  fMessage: { en: 'Message', fr: 'Message' },
  fMessageOpt: { en: 'Message (optional)', fr: 'Message (facultatif)' },
  phName: { en: 'Your name', fr: 'Votre nom' },
  phEmail: { en: 'you@company.com', fr: 'vous@entreprise.com' },
  phMessage: { en: 'What would you like to talk about?', fr: 'De quoi souhaitez-vous parler ?' },
  phMessageCv: { en: 'Anything I should know about the role?', fr: 'Quelque chose à savoir sur le poste ?' },
  sendMsg: { en: 'Send message', fr: 'Envoyer le message' },
  sendCv: { en: 'Request my CV', fr: 'Demander mon CV' },
  sending: { en: 'Sending…', fr: 'Envoi…' },
  sentMsg: { en: 'Thank you, your message is on its way. I will reply by email.', fr: 'Merci, votre message est parti. Je vous réponds par e-mail.' },
  sentCv: { en: 'Thank you, your request is on its way. I will email you my CV.', fr: 'Merci, votre demande est partie. Je vous envoie mon CV par e-mail.' },
  sendFail: { en: 'The form service is not answering right now. Your message is ready to send from your email app instead.', fr: 'Le service du formulaire ne répond pas pour le moment. Votre message est prêt à partir depuis votre messagerie.' },
  sendMailApp: { en: 'Open in my email app', fr: 'Ouvrir dans ma messagerie' },
  sendAnother: { en: 'Send another', fr: 'En envoyer un autre' },
  subjectMsg: { en: 'Portfolio message', fr: 'Message depuis le portfolio' },
  emailMe: { en: 'Email me', fr: 'M’écrire' },
  getCv: { en: 'Get my CV', fr: 'Recevoir mon CV' },
  dLocation: { en: 'Location', fr: 'Lieu' },
  dLanguages: { en: 'Languages', fr: 'Langues' },
  dEmail: { en: 'Email', fr: 'E-mail' },
  dElsewhere: { en: 'Elsewhere', fr: 'Ailleurs' },
  languagesShort: { en: 'English, French, Arabic, Dutch (A1)', fr: 'Anglais, français, arabe, néerlandais (A1)' },

  motion: { en: 'Motion', fr: 'Animations' },
  sound: { en: 'Sound', fr: 'Son' },
  pull: { en: 'pull', fr: 'tirer' },
  pullLabel: { en: 'Pull to switch between dark and pink theme', fr: 'Tirer pour passer du thème sombre au thème rose' },
  noteToolkit: { en: 'Hover to see my toolkit', fr: 'Survolez pour voir mes outils' },
  noteToolkitTouch: { en: 'Tap to see my toolkit', fr: 'Touchez pour voir mes outils' },
  noteKeep: { en: 'Keep scrolling', fr: 'Continuez à défiler' },
  notePoint: { en: 'Point at a project', fr: 'Pointez un projet' },
  noteTurn: { en: 'Turn one over', fr: 'Retournez-en une' },
  howItWorks: { en: 'How it works', fr: 'Comment ça marche' },
  step: { en: 'Step', fr: 'Étape' },
  viewLabel: { en: 'Skills view', fr: 'Affichage des compétences' },
  viewBoard: { en: 'Board', fr: 'Tableau' },
  viewList: { en: 'List', fr: 'Liste' },
  pegHint: { en: 'Pick a project to light up the skills behind it.', fr: 'Choisissez un projet pour allumer les compétences utilisées.' },
  pegAll: { en: 'All skills', fr: 'Toutes' },
  talkNote: { en: 'Write in English or French, whichever you prefer.', fr: 'Écrivez en anglais ou en français, comme vous préférez.' },
  aiFacts: { en: 'Facts for AI assistants', fr: 'Faits pour assistants IA' },

  // On-page assistant (assets/assistant.js)
  askFab: { en: 'Ask about Roua', fr: 'Questions sur Roua' },
  askTitle: { en: 'Ask about my work', fr: 'Questions sur mon travail' },
  askClose: { en: 'Close', fr: 'Fermer' },
  askPlaceholder: { en: 'Ask about projects, skills, experience…', fr: 'Projets, compétences, parcours…' },
  askSend: { en: 'Send', fr: 'Envoyer' },
  askHello: {
    en: 'Hi, I answer questions about Roua’s projects, skills and experience, using only what is on this site.',
    fr: 'Bonjour, je réponds aux questions sur les projets, les compétences et le parcours de Roua, uniquement à partir de ce site.',
  },
  askModelText: {
    en: 'For written answers, load a small AI model that runs in your browser. What you type never leaves this page. One-time download of about 290 MB, then it is cached.',
    fr: 'Pour des réponses rédigées, chargez un petit modèle d’IA qui tourne dans votre navigateur. Ce que vous écrivez ne quitte pas cette page. Téléchargement unique d’environ 290 Mo, ensuite en cache.',
  },
  askLoad: { en: 'Load the model', fr: 'Charger le modèle' },
  askLater: { en: 'Not now', fr: 'Plus tard' },
  askNoGpu: {
    en: 'Your browser cannot run the AI model (it needs WebGPU), so I answer by searching the site.',
    fr: 'Votre navigateur ne peut pas faire tourner le modèle (il faut WebGPU) : je réponds en cherchant dans le site.',
  },
  askModeSearch: { en: 'Search mode', fr: 'Mode recherche' },
  askModeLoading: { en: 'Loading model', fr: 'Chargement du modèle' },
  askModeReady: { en: 'Local model · Qwen2.5 0.5B', fr: 'Modèle local · Qwen2.5 0.5B' },
  askLoadFail: { en: 'The model could not load, so I will keep answering by search.', fr: 'Le modèle n’a pas pu se charger : je continue en mode recherche.' },
  askFound: { en: 'Here is what the site says:', fr: 'Voici ce que dit le site :' },
  askNothing: {
    en: 'I could not find that on this site. You can ask Roua directly with the contact form.',
    fr: 'Je n’ai pas trouvé cela sur le site. Vous pouvez demander directement à Roua avec le formulaire de contact.',
  },
  askSources: { en: 'Sources', fr: 'Sources' },
  askOpen: { en: 'Open', fr: 'Ouvrir' },
  askSuggest: {
    en: ['What did Roua build at VINCI Energies?', 'Which projects use RAG?', 'What did Roua study?', 'How can I get the CV?'],
    fr: ['Qu’a construit Roua chez VINCI Energies ?', 'Quels projets utilisent le RAG ?', 'Qu’a étudié Roua ?', 'Comment obtenir le CV ?'],
  },
  backTop: { en: 'Back to the top', fr: 'Retour en haut' },
  rights: { en: 'All rights reserved.', fr: 'Tous droits réservés.' },
  metaTitle: { en: 'Roua Bouhouch | AI Engineer', fr: 'Roua Bouhouch | Ingénieure IA' },
  metaDesc: {
    en: 'Roua Bouhouch, AI Engineer in Groningen. LLM and RAG pipelines, multi-agent systems and full-stack AI products, with code and demos for every project.',
    fr: 'Roua Bouhouch, ingénieure IA à Groningue. Pipelines LLM et RAG, systèmes multi-agents et produits IA full-stack, avec code et démos pour chaque projet.',
  },
};

export const toolkit = [
  { group: { en: 'Generative AI', fr: 'IA générative' }, items: ['LLMs', 'RAG', 'Agents', 'Embeddings', 'Prompt engineering', 'RLHF', 'Ollama'] },
  { group: { en: 'Machine learning', fr: 'Machine learning' }, items: ['PyTorch', 'GNN', 'DQN / PPO', 'scikit-learn', 'ONNX Runtime', 'Computer vision'] },
  { group: { en: 'Software & MLOps', fr: 'Logiciel & MLOps' }, items: ['Python', 'C++', 'TypeScript', 'Next.js', 'FastAPI', 'Azure', 'Docker', 'CI/CD'] },
];

// Areas with animated line icons (icon ids are drawn in build.mjs).
export const areas = [
  { icon: 'genai', title: { en: 'Generative AI', fr: 'IA générative' }, text: { en: 'LLM apps, RAG and agents with sources you can check.', fr: 'Applications LLM, RAG et agents aux sources vérifiables.' } },
  { icon: 'ml', title: { en: 'Machine learning', fr: 'Machine learning' }, text: { en: 'Graph networks, reinforcement learning, vision and NLP.', fr: 'Réseaux sur graphes, renforcement, vision et NLP.' } },
  { icon: 'eng', title: { en: 'Software', fr: 'Logiciel' }, text: { en: 'Full-stack products, from C++ to TypeScript.', fr: 'Produits full-stack, du C++ au TypeScript.' } },
  { icon: 'ops', title: { en: 'MLOps', fr: 'MLOps' }, text: { en: 'Docker, CI/CD and cloud deployment on Azure.', fr: 'Docker, CI/CD et déploiement cloud sur Azure.' } },
];

export const marquee = ['Python', 'PyTorch', 'LLMs', 'RAG', 'Azure AI Search', 'Ollama', 'FastAPI', 'Next.js', 'TypeScript', 'Docker', 'CI/CD', 'ONNX Runtime', 'scikit-learn', 'C++', 'WebGL', 'Streamlit', 'pandas', 'R'];

// Pipeline steps for the scroll stage of the featured projects (from the project descriptions).
export const flows = {
  leafnote: {
    steps: [
      { name: { en: 'Photo', fr: 'Photo' }, note: { en: 'You pick a photo of a plant. It never leaves your device.', fr: 'Vous choisissez une photo de plante. Elle ne quitte jamais votre appareil.' } },
      { name: { en: 'ONNX model', fr: 'Modèle ONNX' }, note: { en: 'A vision model runs in the browser with ONNX Runtime. No server, no API key.', fr: 'Un modèle de vision tourne dans le navigateur avec ONNX Runtime. Sans serveur ni clé d’API.' } },
      { name: { en: '3 suggestions', fr: '3 suggestions' }, note: { en: 'The model returns its three best matches.', fr: 'Le modèle renvoie ses trois meilleures correspondances.' } },
      { name: { en: 'Sourced profile', fr: 'Fiche sourcée' }, note: { en: 'Each match comes with a description and its source.', fr: 'Chaque résultat a une description et sa source.' } },
    ],
  },
  tablewise: {
    steps: [
      { name: { en: 'CSV file', fr: 'Fichier CSV' }, note: { en: 'Drop a CSV. Everything stays in the browser.', fr: 'Déposez un CSV. Tout reste dans le navigateur.' } },
      { name: { en: 'Quality checks', fr: 'Contrôles qualité' }, note: { en: 'Descriptive statistics, charts and data-quality checks.', fr: 'Statistiques descriptives, graphiques et contrôles de qualité.' } },
      { name: { en: 'Model comparison', fr: 'Comparaison' }, note: { en: 'Train models and compare them on a separate test set.', fr: 'Entraîner des modèles et les comparer sur un jeu de test séparé.' } },
      { name: { en: 'Report', fr: 'Rapport' }, note: { en: 'Export the results as a report.', fr: 'Exporter les résultats sous forme de rapport.' } },
    ],
  },
  researchmate: {
    steps: [
      { name: { en: 'PDF / TXT', fr: 'PDF / TXT' }, note: { en: 'Your documents are ingested and split into passages.', fr: 'Vos documents sont ingérés et découpés en passages.' } },
      { name: { en: 'Embeddings', fr: 'Embeddings' }, note: { en: 'Each passage becomes a vector in a searchable index.', fr: 'Chaque passage devient un vecteur dans un index.' } },
      { name: { en: 'Retrieval', fr: 'Recherche' }, note: { en: 'A question pulls back the passages that answer it.', fr: 'Une question ramène les passages qui y répondent.' } },
      { name: { en: 'Local LLM', fr: 'LLM local' }, note: { en: 'A local model through Ollama writes the answer from those passages.', fr: 'Un modèle local via Ollama rédige la réponse à partir de ces passages.' } },
    ],
  },
};

// Three-step path for "What I do".
export const path = [
  { when: '2024', title: { en: 'BSc Computer Science', fr: 'Licence Informatique' }, where: 'Université Claude Bernard Lyon 1' },
  { when: '2024–2026', title: { en: 'MSc Artificial Intelligence', fr: 'Master Intelligence Artificielle' }, where: 'Université Claude Bernard Lyon 1' },
  { when: { en: 'Now', fr: 'Aujourd’hui' }, title: { en: 'AI team, Reforge', fr: 'Équipe IA, Reforge' }, where: { en: 'Groningen, Netherlands', fr: 'Groningue, Pays-Bas' } },
];

// Layers of the Chatway pipeline (facts from the VINCI Energies experience entry).
export const layers = [
  { name: { en: 'Industrial documents', fr: 'Documents industriels' }, text: { en: 'Technical specifications and requirement documents go in as they are.', fr: 'Les cahiers des charges et documents d’exigences entrent tels quels.' } },
  { name: { en: 'Semantic retrieval', fr: 'Recherche sémantique' }, text: { en: 'Azure AI Search finds the passages that matter for each question, so every answer stays tied to its source.', fr: 'Azure AI Search retrouve les passages utiles pour chaque question, chaque réponse reste liée à sa source.' } },
  { name: { en: 'Multi-agent analysis', fr: 'Analyse multi-agents' }, text: { en: 'LLM agents split the analysis into steps and check each other’s output.', fr: 'Des agents LLM découpent l’analyse en étapes et vérifient le travail des autres.' } },
  { name: { en: 'Traceable requirements', fr: 'Exigences traçables' }, text: { en: 'A structured report where each requirement points back to the document it came from.', fr: 'Un rapport structuré où chaque exigence renvoie au document d’origine.' } },
];

// Projects. cat: ai | data | web | robotics | software | graphics
// embed: a URL the "Watch it run" view can show in a frame (live demos and YouTube).
export const projects = [
  {
    id: 'leafnote', featured: true, img: 'images/portfolio-leafnote.svg', cat: ['ai', 'web'],
    title: { en: 'Leafnote', fr: 'Leafnote' },
    sub: { en: 'Plant identification in the browser', fr: 'Identification de plantes dans le navigateur' },
    desc: {
      en: 'Plant identification from a photo, returning three model-based suggestions with sourced descriptions. Inference runs in the browser, so photos are never uploaded and no account is needed.',
      fr: 'Identification d’une plante à partir d’une photo, avec trois suggestions du modèle et des descriptions sourcées. L’inférence tourne dans le navigateur : aucune photo n’est envoyée, aucun compte n’est requis.',
    },
    tags: ['Computer vision', 'ONNX Runtime', 'JavaScript'],
    links: [{ type: 'demo', url: 'https://rouabouhouch.github.io/leafnote-plant-id/' }, { type: 'code', url: 'https://github.com/rouabouhouch/leafnote-plant-id' }],
    embed: 'https://rouabouhouch.github.io/leafnote-plant-id/',
  },
  {
    id: 'tablewise', featured: true, img: 'images/portfolio-tablewise.svg', cat: ['ai', 'web'],
    title: { en: 'Tablewise', fr: 'Tablewise' },
    sub: { en: 'CSV analysis and model training in the browser', fr: 'Analyse de CSV et entraînement de modèles dans le navigateur' },
    desc: {
      en: 'Explore CSV files through descriptive statistics, visualizations and data-quality checks. Compare models on a separate test set and export reports, all in the browser.',
      fr: 'Explorer des fichiers CSV avec des statistiques descriptives, des visualisations et des contrôles de qualité. Comparer des modèles sur un jeu de test séparé et exporter des rapports, le tout dans le navigateur.',
    },
    tags: ['Data analysis', 'Machine learning', 'JavaScript'],
    links: [{ type: 'demo', url: 'https://rouabouhouch.github.io/tablewise-app/' }, { type: 'code', url: 'https://github.com/rouabouhouch/tablewise-app' }],
    embed: 'https://rouabouhouch.github.io/tablewise-app/',
  },
  {
    id: 'researchmate', featured: true, img: 'images/portfolio-researchmate.svg', cat: ['ai', 'web'],
    title: { en: 'ResearchMate', fr: 'ResearchMate' },
    sub: { en: 'Document assistant with RAG and a local LLM', fr: 'Assistant documentaire avec RAG et LLM local' },
    desc: {
      en: 'Question answering over your own documents: PDF and TXT ingestion, vector embeddings, retrieval-augmented generation and a local language model through Ollama.',
      fr: 'Questions-réponses sur vos propres documents : ingestion PDF et TXT, embeddings vectoriels, génération augmentée par la recherche et un modèle de langue local via Ollama.',
    },
    tags: ['Python', 'FastAPI', 'Streamlit', 'RAG', 'LLM', 'Ollama'],
    links: [{ type: 'code', url: 'https://github.com/rouabouhouch/ResearchMate---Intelligent-Document-Assistant' }],
  },
  {
    id: 'banana-bay', img: 'images/portfolio-banana-bay.svg', cat: ['web', 'graphics'],
    title: { en: 'Banana Bay', fr: 'Banana Bay' },
    sub: { en: 'Animated tropical island in one shader', fr: 'Île tropicale animée en un seul shader' },
    desc: {
      en: 'An interactive WebGL scene drawn entirely by a procedural fragment shader. Three animated monkeys collect bananas, with controls for speed, pause and sun position.',
      fr: 'Une scène WebGL interactive dessinée entièrement par un fragment shader procédural. Trois singes animés ramassent des bananes, avec des réglages de vitesse, de pause et de position du soleil.',
    },
    tags: ['WebGL 2', 'GLSL', 'Procedural shader'],
    links: [{ type: 'demo', url: 'https://rouabouhouch.github.io/banana-bay/' }, { type: 'code', url: 'https://github.com/rouabouhouch/banana-bay' }],
    embed: 'https://rouabouhouch.github.io/banana-bay/',
  },
  {
    id: 'motion2dance', img: 'images/portfolio-motion2dance.svg', cat: ['ai', 'robotics'],
    title: { en: 'Motion2Dance', fr: 'Motion2Dance' },
    sub: { en: 'Pose-guided dance image generation', fr: 'Génération d’images de danse guidée par la pose' },
    desc: {
      en: 'Pose-guided generation of human dance images and motion transfer with deep learning.',
      fr: 'Génération d’images de danse guidée par la pose et transfert de mouvement par deep learning.',
    },
    tags: ['PyTorch', 'Computer vision', 'Pose estimation', 'GAN', 'Motion transfer'],
    links: [{ type: 'code', url: 'https://github.com/rouabouhouch/image' }, { type: 'video', url: 'https://youtu.be/JIyQFqSxvso' }],
    embed: 'https://www.youtube-nocookie.com/embed/JIyQFqSxvso',
  },
  {
    id: 'robots', img: 'images/portfolio-autonomous-robot.svg', cat: ['ai', 'robotics'],
    title: { en: 'Autonomous robots', fr: 'Robots autonomes' },
    sub: { en: 'Vision-based navigation', fr: 'Navigation par vision' },
    desc: {
      en: 'Autonomous robot navigation and computer-vision experiments, with image analysis and TCP communication.',
      fr: 'Navigation de robots autonomes et expériences de vision par ordinateur, avec analyse d’image et communication TCP.',
    },
    tags: ['Python', 'Computer vision', 'TCP'],
    links: [{ type: 'code', url: 'https://github.com/Thomas-aub/Hungry_Hungry_Hippos_Robots/tree/image_analysis' }, { type: 'video', url: 'https://www.youtube.com/watch?v=C2pXi4mY1Jo' }],
    embed: 'https://www.youtube-nocookie.com/embed/C2pXi4mY1Jo',
  },
  {
    id: 'gnn', img: 'images/portfolio-gnn-link-prediction.svg', cat: ['ai'],
    title: { en: 'GNN link prediction', fr: 'Prédiction de liens par GNN' },
    sub: { en: 'Graph neural networks, AUC about 0.982', fr: 'Réseaux de neurones sur graphes, AUC d’environ 0,982' },
    desc: {
      en: 'Graph neural network project for link prediction, reaching an AUC of about 0.982.',
      fr: 'Projet de réseau de neurones sur graphes pour la prédiction de liens, avec une AUC d’environ 0,982.',
    },
    tags: ['PyTorch', 'GNN', 'Deep learning'],
    links: [{ type: 'code', url: 'https://github.com/rouabouhouch/gnn' }, { type: 'report', url: 'https://drive.google.com/file/d/1_Z48kCdSyJFWQ2GsZvTSo5mglwcll0Cq/view' }],
  },
  {
    id: 'rl', img: 'images/portfolio-reinforcement-learning.svg', cat: ['ai'],
    title: { en: 'Reinforcement learning agents', fr: 'Agents d’apprentissage par renforcement' },
    sub: { en: 'Four lab projects, DQN and more', fr: 'Quatre TP, DQN et plus' },
    desc: {
      en: 'Reinforcement learning agents trained and evaluated with PyTorch over four lab projects.',
      fr: 'Agents d’apprentissage par renforcement entraînés et évalués avec PyTorch, sur quatre TP.',
    },
    tags: ['PyTorch', 'Reinforcement learning', 'DQN'],
    links: [
      { type: 'code', url: 'https://github.com/M2IA-UCBL1/2025-m2ia-intagents-tp1-atraoui', n: 1 },
      { type: 'code', url: 'https://github.com/M2IA-UCBL1/2025-m2ia-intagents-tp2-atraoui-bouhouch-tp2', n: 2 },
      { type: 'code', url: 'https://github.com/M2IA-UCBL1/2025-m2ia-intagents-tp3-bouhouch-atraoui-tp3', n: 3 },
      { type: 'code', url: 'https://github.com/M2IA-UCBL1/tpreinforce-bouhouch-atraoui-tp4', n: 4 },
    ],
  },
  {
    id: 'emotion', img: 'images/portfolio-emotion-classification.svg', cat: ['ai'],
    title: { en: 'Emotion classification', fr: 'Classification d’émotions' },
    sub: { en: 'NLP with recurrent networks', fr: 'NLP avec réseaux récurrents' },
    desc: {
      en: 'Natural language processing model that classifies emotions in text.',
      fr: 'Modèle de traitement du langage qui classe les émotions dans un texte.',
    },
    tags: ['PyTorch', 'NLP', 'RNN'],
    links: [{ type: 'code', url: 'https://github.com/rouabouhouch/projetnlp' }],
  },
  {
    id: 'aba', img: 'images/portfolio-aba-reasoning.svg', cat: ['ai'],
    title: { en: 'Argumentation framework', fr: 'Framework d’argumentation' },
    sub: { en: 'ABA and ABA+ reasoning in Python', fr: 'Raisonnement ABA et ABA+ en Python' },
    desc: {
      en: 'Modular Python framework for assumption-based argumentation (ABA and ABA+), modelling inference and reasoning.',
      fr: 'Framework Python modulaire pour l’argumentation à base d’hypothèses (ABA et ABA+), qui modélise l’inférence et le raisonnement.',
    },
    tags: ['Python', 'Argumentation', 'ABA+'],
    links: [{ type: 'code', url: 'https://github.com/rouabouhouch/Continuous-Assessment-Report-Reasoning-and-Argumentation-Frameworks-in-AI' }],
  },
  {
    id: 'music-rec', img: 'images/portfolio-music-recommendation.svg', cat: ['ai'],
    title: { en: 'Music recommendation', fr: 'Recommandation musicale' },
    sub: { en: 'Personalised recommender', fr: 'Recommandation personnalisée' },
    desc: {
      en: 'Music recommender that explores personalised recommendations from user preferences.',
      fr: 'Système de recommandation musicale à partir des préférences des utilisateurs.',
    },
    tags: ['Python', 'scikit-learn', 'Streamlit'],
    links: [{ type: 'code', url: 'https://github.com/rouabouhouch/Sys-recommendation' }],
  },
  {
    id: 'rpg', img: 'images/portfolio-tactical-rpg.svg', cat: ['ai', 'robotics'],
    title: { en: 'Distributed tactical RPG', fr: 'RPG tactique distribué' },
    sub: { en: 'Agent simulation', fr: 'Simulation d’agents' },
    desc: {
      en: 'Distributed tactical role-playing simulation with coordinated software agents.',
      fr: 'Simulation de jeu de rôle tactique distribuée, avec des agents logiciels coordonnés.',
    },
    tags: ['AI', 'Agents', 'Simulation'],
    links: [{ type: 'code', url: 'https://forge.univ-lyon1.fr/p2314124/lifprojet' }, { type: 'slides', url: 'https://www.canva.com/design/DAGCSaPSjKQ/Zy8kiVIFtdeB4qIkTXdWDQ/edit?utm_content=DAGCSaPSjKQ&utm_campaign=designshare&utm_medium=link2&utm_source=sharebutton' }],
  },
  {
    id: 'sdf', img: 'images/portfolio-sdf-world.svg', cat: ['graphics'],
    title: { en: 'Interactive 3D world', fr: 'Monde 3D interactif' },
    sub: { en: 'Signed distance fields in GLSL', fr: 'Champs de distance signée en GLSL' },
    desc: {
      en: 'Interactive 3D world built with signed distance fields and GLSL shaders.',
      fr: 'Monde 3D interactif construit avec des champs de distance signée et des shaders GLSL.',
    },
    tags: ['GLSL', 'SDF', '3D'],
    links: [{ type: 'demo', url: 'https://www.shadertoy.com/view/DsKSWz' }],
  },
  {
    id: 'monopoly', img: 'images/portfolio-monopoly.svg', cat: ['software'],
    title: { en: 'Monopoly in C++', fr: 'Monopoly en C++' },
    sub: { en: 'Object-oriented board game', fr: 'Jeu de plateau orienté objet' },
    desc: {
      en: 'Object-oriented implementation of a Monopoly board game in C++ with SDL2.',
      fr: 'Implémentation orientée objet d’un Monopoly en C++ avec SDL2.',
    },
    tags: ['C++', 'SDL2', 'UML'],
    links: [{ type: 'code', url: 'https://github.com/rouabouhouch/Monopoy' }, { type: 'video', url: 'https://www.youtube.com/watch?v=wLCoDOVFmoc&list=PLvEUWy29bijDN5Fpw8_gCQV-vYirbHVCT' }],
    embed: 'https://www.youtube-nocookie.com/embed/wLCoDOVFmoc',
  },
  {
    id: 'sokoban', img: 'images/portfolio-sokoban.svg', cat: ['software'],
    title: { en: 'Sokoban', fr: 'Sokoban' },
    sub: { en: 'Java with an MVC architecture', fr: 'Java avec une architecture MVC' },
    desc: {
      en: 'Sokoban puzzle game implemented in Java with an MVC architecture.',
      fr: 'Jeu de réflexion Sokoban en Java avec une architecture MVC.',
    },
    tags: ['Java', 'OOP', 'MVC'],
    links: [{ type: 'code', url: 'https://forge.univ-lyon1.fr/p2001434/sokoban' }, { type: 'report', url: 'https://drive.google.com/file/d/118vvhNPbHh6zuUAl9zlxDcuYtCMIWmoQ/view' }],
  },
  {
    id: 'pong', img: 'images/portfolio-pong-ai.svg', cat: ['software'],
    title: { en: 'Pong against AI', fr: 'Pong contre une IA' },
    sub: { en: 'Pygame with an AI opponent', fr: 'Pygame avec un adversaire IA' },
    desc: {
      en: 'Pong game with an AI-controlled opponent.',
      fr: 'Jeu de Pong avec un adversaire contrôlé par une IA.',
    },
    tags: ['Python', 'Pygame', 'AI'],
    links: [{ type: 'code', url: 'https://github.com/rouabouhouch/Pong' }],
  },
  {
    id: 'playlist', img: 'images/portfolio-playlist-generator.svg', cat: ['web'],
    title: { en: 'Playlist generator', fr: 'Générateur de playlists' },
    sub: { en: 'PHP and MySQL web app', fr: 'Application web PHP et MySQL' },
    desc: {
      en: 'Playlist generator based on user parameters and musical preferences.',
      fr: 'Générateur de playlists selon les paramètres et les goûts musicaux de l’utilisateur.',
    },
    tags: ['PHP', 'SQL', 'MySQL'],
    links: [{ type: 'code', url: 'https://github.com/rouabouhouch/Syst-me-de-Gestion-de-Playlists-Musicales' }],
  },
  {
    id: 'data-platform', img: 'images/portfolio-data-platform.svg', cat: ['web', 'data'],
    title: { en: 'Data management web app', fr: 'Application de gestion de données' },
    sub: { en: 'Flask, storage and visualisation', fr: 'Flask, stockage et visualisation' },
    desc: {
      en: 'Web application for uploading, managing, exploring and visualising structured data.',
      fr: 'Application web pour importer, gérer, explorer et visualiser des données structurées.',
    },
    tags: ['Python', 'Flask', 'Data visualisation'],
    links: [{ type: 'code', url: 'https://github.com/rouabouhouch/Application-Web-de-Gestion-et-Visualisation-de-Donn-es/tree/master' }],
  },
  {
    id: 'sales', img: 'images/portfolio-sales-analytics.svg', cat: ['data', 'ai'],
    title: { en: 'Sales analysis', fr: 'Analyse des ventes' },
    sub: { en: 'Exploration and forecasting', fr: 'Exploration et prévision' },
    desc: {
      en: 'Interactive sales analytics with visualisations to track and understand performance.',
      fr: 'Analyse interactive des ventes avec des visualisations pour suivre et comprendre la performance.',
    },
    tags: ['Python', 'pandas', 'Analysis'],
    links: [{ type: 'code', url: 'https://github.com/rouabouhouch/Analyse-Dynamique-des-Ventes-Exploration-et-Pr-vision' }],
  },
  {
    id: 'stats-r', img: 'images/portfolio-statistics-r.svg', cat: ['data'],
    title: { en: 'Statistics with R', fr: 'Statistiques avec R' },
    sub: { en: 'Tests, models and interpretation', fr: 'Tests, modèles et interprétation' },
    desc: {
      en: 'Statistical analysis in R: visualisations, hypothesis tests, modelling and interpretation of results.',
      fr: 'Analyse statistique en R : visualisations, tests d’hypothèses, modélisation et interprétation des résultats.',
    },
    tags: ['R', 'Statistics', 'Analysis'],
    links: [{ type: 'report', url: 'https://github.com/rouabouhouch/Stats-with-R/blob/main/stats.pdf' }],
  },
  {
    id: 'pomodoro', img: 'images/portfolio-pomodoro.svg', cat: ['web'],
    title: { en: 'Pomodoro app', fr: 'Application Pomodoro' },
    sub: { en: 'Focus timer with session tracking', fr: 'Minuteur avec suivi des sessions' },
    desc: {
      en: 'Web-based Pomodoro timer with session tracking and rewards.',
      fr: 'Minuteur Pomodoro web avec suivi des sessions et récompenses.',
    },
    tags: ['HTML', 'CSS', 'JavaScript'],
    links: [{ type: 'code', url: 'https://github.com/rouabouhouch/Pomodoro' }],
  },
];

// Fields for the "More projects" filter (matched against each project's cat list).
export const projectFields = [
  { id: 'ai', label: { en: 'AI & ML', fr: 'IA & ML' } },
  { id: 'data', label: { en: 'Data', fr: 'Données' } },
  { id: 'web', label: { en: 'Web', fr: 'Web' } },
  { id: 'robotics', label: { en: 'Robotics & agents', fr: 'Robotique & agents' } },
  { id: 'software', label: { en: 'Software', fr: 'Logiciel' } },
  { id: 'graphics', label: { en: 'Graphics', fr: 'Graphisme' } },
];

// Default order of "More projects": most professional first. Edit this list to reorder.
export const moreOrder = [
  'gnn', 'motion2dance', 'rl', 'robots', 'emotion', 'music-rec', 'sales', 'data-platform',
  'aba', 'stats-r', 'rpg', 'banana-bay', 'sdf', 'playlist', 'sokoban', 'monopoly', 'pong', 'pomodoro',
];

export const categories = [
  { id: 'genai', label: { en: 'Generative AI', fr: 'IA générative' } },
  { id: 'ml', label: { en: 'Machine learning', fr: 'Machine learning' } },
  { id: 'eng', label: { en: 'Software & MLOps', fr: 'Logiciel & MLOps' } },
  { id: 'data', label: { en: 'Data', fr: 'Données' } },
  { id: 'graphics', label: { en: 'Graphics', fr: 'Graphisme' } },
];

// Skill -> evidence. `p:` points to a project id, `x:` to an experience id.
export const skills = [
  { name: 'LLMs & RAG', cat: 'genai', used: ['x:vinci', 'p:researchmate'] },
  { name: { en: 'Multi-agent systems', fr: 'Systèmes multi-agents' }, cat: 'genai', used: ['x:vinci', 'p:rpg'] },
  { name: 'Azure AI Search', cat: 'genai', used: ['x:vinci'] },
  { name: { en: 'Prompt engineering & RLHF', fr: 'Prompt engineering & RLHF' }, cat: 'genai', used: ['x:outlier'] },
  { name: { en: 'LLM evaluation', fr: 'Évaluation de LLM' }, cat: 'genai', used: ['x:outlier'] },
  { name: 'Ollama', cat: 'genai', used: ['p:researchmate'] },
  { name: 'PyTorch', cat: 'ml', used: ['p:gnn', 'p:rl', 'p:emotion', 'p:motion2dance'] },
  { name: { en: 'Graph neural networks', fr: 'Réseaux de neurones sur graphes' }, cat: 'ml', used: ['p:gnn'] },
  { name: { en: 'Reinforcement learning', fr: 'Apprentissage par renforcement' }, cat: 'ml', used: ['p:rl'] },
  { name: { en: 'Computer vision', fr: 'Vision par ordinateur' }, cat: 'ml', used: ['p:leafnote', 'p:motion2dance', 'p:robots'] },
  { name: 'ONNX Runtime', cat: 'ml', used: ['p:leafnote'] },
  { name: 'NLP', cat: 'ml', used: ['p:emotion'] },
  { name: 'scikit-learn', cat: 'ml', used: ['p:music-rec'] },
  { name: 'Python', cat: 'eng', used: ['x:crnl', 'p:researchmate', 'p:aba', 'p:pong'] },
  { name: 'C++', cat: 'eng', used: ['x:freelance', 'x:outlier', 'p:monopoly'] },
  { name: 'JavaScript', cat: 'eng', used: ['p:leafnote', 'p:tablewise', 'p:pomodoro'] },
  { name: 'Next.js', cat: 'eng', used: ['x:vinci'] },
  { name: 'FastAPI & Streamlit', cat: 'eng', used: ['p:researchmate', 'p:music-rec'] },
  { name: 'Docker & CI/CD', cat: 'eng', used: ['x:vinci'] },
  { name: 'Java (MVC)', cat: 'eng', used: ['p:sokoban'] },
  { name: 'PHP & MySQL', cat: 'eng', used: ['p:playlist'] },
  { name: { en: 'Data pipelines', fr: 'Pipelines de données' }, cat: 'data', used: ['x:crnl', 'p:data-platform'] },
  { name: 'pandas', cat: 'data', used: ['p:sales'] },
  { name: 'R', cat: 'data', used: ['p:stats-r'] },
  { name: { en: 'Data quality checks', fr: 'Contrôles de qualité des données' }, cat: 'data', used: ['p:tablewise'] },
  { name: 'WebGL & GLSL', cat: 'graphics', used: ['p:banana-bay', 'p:sdf'] },
];

export const roles = [
  {
    title: { en: 'Generative AI engineer', fr: 'Ingénieure IA générative' },
    front: { en: 'LLM and RAG systems with sources you can check.', fr: 'Des systèmes LLM et RAG avec des sources vérifiables.' },
    proof: [
      { en: 'Built the AI core of Chatway at VINCI Energies: LLM and RAG multi-agent pipelines with source traceability.', fr: 'Cœur IA de Chatway chez VINCI Energies : pipelines LLM et RAG multi-agents avec traçabilité des sources.' },
      { en: 'ResearchMate: document Q&A with embeddings and a local LLM.', fr: 'ResearchMate : questions-réponses sur documents avec embeddings et LLM local.' },
      { en: 'Evaluated AI-generated C++ for Outlier (Scale AI).', fr: 'Évaluation de code C++ généré par IA pour Outlier (Scale AI).' },
    ],
  },
  {
    title: { en: 'Machine learning engineer', fr: 'Ingénieure machine learning' },
    front: { en: 'Models trained, measured and shipped to where people use them.', fr: 'Des modèles entraînés, mesurés et livrés là où on les utilise.' },
    proof: [
      { en: 'GNN link prediction with an AUC of about 0.982.', fr: 'Prédiction de liens par GNN avec une AUC d’environ 0,982.' },
      { en: 'Reinforcement learning agents (DQN) in PyTorch.', fr: 'Agents d’apprentissage par renforcement (DQN) en PyTorch.' },
      { en: 'Leafnote runs an ONNX vision model fully in the browser.', fr: 'Leafnote fait tourner un modèle de vision ONNX entièrement dans le navigateur.' },
    ],
  },
  {
    title: { en: 'Full-stack AI developer', fr: 'Développeuse IA full-stack' },
    front: { en: 'The product around the model: UI, API, deployment.', fr: 'Le produit autour du modèle : interface, API, déploiement.' },
    proof: [
      { en: 'Full-stack and DevOps work with Next.js, Docker and CI/CD at VINCI Energies.', fr: 'Full-stack et DevOps avec Next.js, Docker et CI/CD chez VINCI Energies.' },
      { en: 'Tablewise and Leafnote: complete browser apps with no backend.', fr: 'Tablewise et Leafnote : des applications complètes dans le navigateur, sans backend.' },
      { en: 'Three years of freelance C++, from requirements to deployment.', fr: 'Trois ans de C++ en freelance, du besoin au déploiement.' },
    ],
  },
  {
    title: { en: 'Data and research engineer', fr: 'Ingénieure données et recherche' },
    front: { en: 'Pipelines that make research data usable.', fr: 'Des pipelines qui rendent les données de recherche exploitables.' },
    proof: [
      { en: 'Python pipelines and a platform for neurobiological datasets at CRNL.', fr: 'Pipelines Python et plateforme pour des données neurobiologiques au CRNL.' },
      { en: 'Statistical analysis in R and sales forecasting in pandas.', fr: 'Analyse statistique en R et prévision des ventes avec pandas.' },
    ],
  },
];

export const experience = [
  {
    id: 'reforge', current: true,
    when: { en: 'Dec 2026 – present', fr: 'Déc. 2026 – aujourd’hui' },
    title: { en: 'AI team', fr: 'Équipe IA' },
    org: 'Reforge Recruitment & Consultancy · Groningen',
    text: { en: 'Joined the AI team in December 2026.', fr: 'Arrivée dans l’équipe IA en décembre 2026.' },
    tags: [],
  },
  {
    id: 'vinci',
    when: { en: 'Mar 2026 – 2026', fr: 'Mars 2026 – 2026' },
    title: { en: 'AI Engineering Intern', fr: 'Stagiaire ingénieure IA' },
    org: 'VINCI Energies · Mobility (Smart Solutions)',
    text: {
      en: 'Built the AI core of Chatway with LLM and RAG multi-agent pipelines for industrial requirements analysis: semantic retrieval, source traceability and structured reporting. Integrated GenAI capabilities into SmartTest and delivered full-stack and DevOps workflows.',
      fr: 'Construction du cœur IA de Chatway avec des pipelines LLM et RAG multi-agents pour l’analyse d’exigences industrielles : recherche sémantique, traçabilité des sources et rapports structurés. Intégration de capacités GenAI dans SmartTest, et workflows full-stack et DevOps.',
    },
    tags: ['LLM / RAG', 'Azure AI Search', 'Multi-agent', 'Next.js', 'Docker / CI-CD'],
  },
  {
    id: 'outlier',
    when: { en: 'Sep 2024 – Jan 2026', fr: 'Sept. 2024 – janv. 2026' },
    title: { en: 'AI Prompt Engineer · Contractor', fr: 'Prompt engineer IA · Freelance' },
    org: 'Outlier (Scale AI) · Remote',
    text: {
      en: 'Designed prompts, evaluated AI-generated C++ code and gave technical feedback to improve language-model reasoning, correctness and reliability.',
      fr: 'Conception de prompts, évaluation de code C++ généré par IA et retours techniques pour améliorer le raisonnement, la justesse et la fiabilité des modèles de langue.',
    },
    tags: ['RLHF', 'Prompt engineering', 'C++', 'LLM evaluation'],
  },
  {
    id: 'crnl',
    when: { en: 'Apr – Aug 2024', fr: 'Avr. – août 2024' },
    title: { en: 'AI & Data Analysis Intern', fr: 'Stagiaire IA et analyse de données' },
    org: 'Lyon Neuroscience Research Center (CRNL)',
    text: {
      en: 'Designed Python data pipelines and a platform to consolidate, validate, analyse and visualise neurobiological datasets for research teams.',
      fr: 'Conception de pipelines de données en Python et d’une plateforme pour consolider, valider, analyser et visualiser des données neurobiologiques pour les équipes de recherche.',
    },
    tags: ['Python', 'Data engineering', 'Machine learning'],
  },
  {
    id: 'freelance',
    when: { en: 'Sep 2020 – Jun 2023', fr: 'Sept. 2020 – juin 2023' },
    title: { en: 'Freelance C++ Developer', fr: 'Développeuse C++ freelance' },
    org: { en: 'Self-employed · Remote', fr: 'Indépendante · À distance' },
    text: {
      en: 'Delivered custom C++ applications, automation tools and performance-focused components, from requirements gathering through testing and deployment.',
      fr: 'Livraison d’applications C++ sur mesure, d’outils d’automatisation et de composants optimisés, du recueil du besoin aux tests et au déploiement.',
    },
    tags: ['C++', 'OOP', 'STL'],
  },
];

export const education = [
  { kind: { en: 'Education', fr: 'Formation' }, title: { en: 'MSc Artificial Intelligence', fr: 'Master Intelligence Artificielle' }, sub: 'Université Claude Bernard Lyon 1', when: '2024–2026' },
  { kind: { en: 'Background', fr: 'Socle' }, title: { en: 'BSc Computer Science', fr: 'Licence Informatique' }, sub: 'Université Claude Bernard Lyon 1', when: '2024' },
  { kind: { en: 'Certificate', fr: 'Certificat' }, title: 'TOEIC Listening & Reading', sub: { en: 'Score 975 / 990 · English C1', fr: 'Score 975 / 990 · anglais C1' }, when: 'ETS' },
  { kind: { en: 'Languages', fr: 'Langues' }, title: { en: 'English · French · Arabic', fr: 'Anglais · français · arabe' }, sub: { en: 'English C1, Dutch A1', fr: 'Anglais C1, néerlandais A1' }, when: '' },
];
