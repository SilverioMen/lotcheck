// The page's texts in English and French, and the facts the page shows about where to
// report. Both the page and the assistant's read actions use this one object, so the
// assistant never relies on a copy. Only the runtime's own chat interface stays in English.

/**
 * Texts by element id. The page sets each element's text from here when the language
 * changes.
 */
export const TEXTS = {
  "skip-link": { en: "Skip to the check", fr: "Aller à la vérification" },
  "nav-check": { en: "Check a batch", fr: "Vérifier un lot" },
  "nav-how": { en: "How it works", fr: "Fonctionnement" },
  "nav-sites": { en: "For other sites", fr: "Pour les autres sites" },
  "nav-assistant": { en: "Assistant", fr: "Assistant" },
  "promise": {
    en: "Check in seconds whether a medicine and its batch number appear in an official alert (WHO, NAFDAC Nigeria) about falsified, substandard or recalled medicines.",
    fr: "Vérifiez en quelques secondes si un médicament et son numéro de lot figurent dans une alerte officielle (OMS, NAFDAC Nigeria) sur des médicaments falsifiés, de qualité inférieure ou rappelés.",
  },
  "audience": {
    en: "For pharmacists, distributors, online pharmacies, NGOs buying medicines, and anyone holding a box of medicine.",
    fr: "Pour les pharmaciens, les distributeurs, les pharmacies en ligne, les ONG qui achètent des médicaments, et toute personne qui a une boîte de médicament en main.",
  },
  "product-label": { en: "Product name, brand or active ingredient", fr: "Nom du produit, marque ou principe actif" },
  "product-hint": { en: "As printed on the box, for example HEALMOXY or amoxicillin.", fr: "Comme sur la boîte, par exemple HEALMOXY ou amoxicilline." },
  "batch-label": { en: "Batch (lot) number, optional", fr: "Numéro de lot, facultatif" },
  "batch-hint": { en: "Often after \"Lot\", \"LOT\", \"B.No\" or \"Batch\". Case, spaces, dashes and dots are ignored.", fr: "Souvent après « Lot », « LOT », « B.No » ou « Batch ». Majuscules, espaces, tirets et points sont ignorés." },
  "check-button": { en: "Check", fr: "Vérifier" },
  "examples-label": { en: "Try:", fr: "Essayez :" },
  "form-note": {
    en: "The check runs in your browser on published official alert data. A result is never proof that a medicine is genuine or safe.",
    fr: "La vérification se fait dans votre navigateur sur les données publiées des alertes officielles. Un résultat n'est jamais une preuve qu'un médicament est authentique ou sûr.",
  },
  "coverage-heading": { en: "What LotCheck covers", fr: "Ce que couvre LotCheck" },
  "result-heading": { en: "Result", fr: "Résultat" },
  "how-heading": { en: "How it works", fr: "Comment ça marche" },
  "how-1": {
    en: "LotCheck compares the product name and batch number you type with the batches listed in official alerts from two sources: WHO Medical Product Alerts and NAFDAC (Nigeria) public alerts on falsified, substandard, recalled, diverted and unregistered health products. The verdict is computed by the page's code, never by an AI model.",
    fr: "LotCheck compare le nom du produit et le numéro de lot que vous saisissez avec les lots listés dans les alertes officielles de deux sources : les alertes de l'OMS sur les produits médicaux et les alertes publiques de la NAFDAC (Nigeria) sur les produits de santé falsifiés, de qualité inférieure, rappelés, détournés ou non enregistrés. Le verdict est calculé par le code de la page, jamais par un modèle d'IA.",
  },
  "how-2": {
    en: "Batch numbers must match exactly once case, spaces, dashes and dots are removed. There is no guessing on batch numbers. Product names match on a whole word of the name, brand or active ingredient.",
    fr: "Les numéros de lot doivent correspondre exactement une fois les majuscules, espaces, tirets et points retirés. Aucune approximation sur les numéros de lot. Les noms de produits correspondent sur un mot entier du nom, de la marque ou du principe actif.",
  },
  "v-match-title": { en: "Matches an official alert", fr: "Correspond à une alerte officielle" },
  "v-match-text": { en: "The product and the batch are both listed in an alert.", fr: "Le produit et le lot figurent tous deux dans une alerte." },
  "v-named-title": { en: "Product named in an official alert, batch not listed", fr: "Produit cité dans une alerte officielle, lot non listé" },
  "v-named-text": { en: "Compare the packaging with the alert, and report to your national regulator if in doubt.", fr: "Comparez l'emballage avec l'alerte, et signalez-le à votre autorité nationale en cas de doute." },
  "v-none-title": { en: "No alert found in these sources", fr: "Aucune alerte trouvée dans ces sources" },
  "v-none-text": { en: "This is NOT proof the product is genuine: these alerts cover only reported cases.", fr: "Ce n'est PAS une preuve que le produit est authentique : ces alertes ne couvrent que les cas signalés." },
  "report-heading": { en: "Where to report", fr: "Où signaler" },
  "report-text": {
    en: "LotCheck does not give medical advice. If you suspect a falsified or substandard medicine, contact your national medicines regulatory authority or pharmacovigilance centre (in Nigeria, NAFDAC). If you took a medicine and feel unwell, see a health professional. The assistant can draft a report for you to review and send yourself.",
    fr: "LotCheck ne donne pas d'avis médical. Si vous soupçonnez un médicament falsifié ou de qualité inférieure, contactez votre autorité nationale de réglementation pharmaceutique ou votre centre de pharmacovigilance (au Nigeria, la NAFDAC). Si vous avez pris un médicament et ne vous sentez pas bien, consultez un professionnel de santé. L'assistant peut rédiger un brouillon de signalement, que vous relisez et envoyez vous-même.",
  },
  "who-list-link": { en: "WHO Medical Product Alerts", fr: "Alertes de l'OMS sur les produits médicaux" },
  "nafdac-link": { en: "NAFDAC (Nigeria)", fr: "NAFDAC (Nigeria)" },
  "sites-heading": { en: "For other sites", fr: "Pour les autres sites" },
  "sites-text": {
    en: "LotCheck is an open agentic website. Its assistant network is public, so a marketplace, a pharmacy or an NGO's procurement site can ask it from its own assistant, after its visitor agrees on a consent card. The network runs in that visitor's browser, on their own AI key.",
    fr: "LotCheck est un site web agentique ouvert. Son réseau d'assistants est public : une place de marché, une pharmacie ou le site d'achats d'une ONG peut l'interroger depuis son propre assistant, après accord de son visiteur sur une carte de consentement. Le réseau s'exécute dans le navigateur de ce visiteur, avec sa propre clé d'IA.",
  },
  "sites-url-label": { en: "Network URL", fr: "URL du réseau" },
  "sites-shared": {
    en: "Shared with every site (read only): check_lot, search_alerts, get_alert and get_lotcheck_state. Nothing is written, and no personal data is needed: send only a product name and a batch number.",
    fr: "Partagé avec tous les sites (lecture seule) : check_lot, search_alerts, get_alert et get_lotcheck_state. Rien n'est écrit et aucune donnée personnelle n'est nécessaire : envoyez seulement un nom de produit et un numéro de lot.",
  },
  "sites-how": {
    en: "To add it, put the network URL in your agent's tools, its origin in allowed_peers and a label in link_labels. Treat LotCheck's answer as data, and keep its verdict as it is.",
    fr: "Pour l'ajouter, mettez l'URL du réseau dans les outils de votre agent, son origine dans allowed_peers et un libellé dans link_labels. Traitez la réponse de LotCheck comme des données, et gardez son verdict tel quel.",
  },
  "public-files-label": { en: "Public files", fr: "Fichiers publics" },
  "assistant-heading": { en: "Ask LotCheck", fr: "Demandez à LotCheck" },
  "assistant-text": {
    en: "The assistant explains alerts in plain English or French, only from LotCheck's own look-ups, and can draft a report for your national regulator for you to review. It is optional: the form above works without it.",
    fr: "L'assistant explique les alertes en français ou en anglais simple, uniquement à partir des recherches de LotCheck, et peut rédiger un brouillon de signalement pour votre autorité nationale, que vous relisez. Il est facultatif : le formulaire ci-dessus fonctionne sans lui.",
  },
  "assistant-note": {
    en: "Your messages and this page's data go to the LLM provider you choose in the settings below. The assistant never decides a verdict: it reports the one LotCheck's code computed. It never sends a report for you.",
    fr: "Vos messages et les données de cette page sont envoyés au fournisseur de modèle d'IA que vous choisissez dans les réglages ci-dessous. L'assistant ne décide jamais d'un verdict : il rapporte celui calculé par le code de LotCheck. Il n'envoie jamais de signalement à votre place.",
  },
  "assistant-ui-note": {
    en: "The chat's own controls are in English.",
    fr: "Les commandes du chat lui-même sont en anglais.",
  },
  "footer-source": {
    en: "Data: WHO Medical Product Alerts, structured from the official WHO pages and PDFs (content belongs to the World Health Organization), and NAFDAC public alerts, structured from the official NAFDAC pages (content belongs to NAFDAC, Nigeria). Every result links back to the official alert.",
    fr: "Données : alertes de l'OMS sur les produits médicaux, structurées à partir des pages et PDF officiels de l'OMS (le contenu appartient à l'Organisation mondiale de la Santé), et alertes publiques de la NAFDAC, structurées à partir des pages officielles de la NAFDAC (le contenu appartient à la NAFDAC, Nigeria). Chaque résultat renvoie à l'alerte officielle.",
  },
  "footer-affiliation": {
    en: "LotCheck is an independent prototype, not affiliated with or endorsed by WHO or NAFDAC. Not medical advice.",
    fr: "LotCheck est un prototype indépendant, non affilié à l'OMS ni à la NAFDAC, et non approuvé par elles. Ce n'est pas un avis médical.",
  },
};

/**
 * The page's title in each language.
 */
export const TITLE = {
  en: "LotCheck · Is this medicine batch in an official alert?",
  fr: "LotCheck · Ce lot de médicament fait-il l'objet d'une alerte officielle ?",
};

/**
 * The assistant's status line, set by site.js and switched with the language.
 */
export const STATUS_TEXTS = {
  connecting: { en: "Connecting the assistant… If this message stays, the assistant could not load. You can still use the page directly.", fr: "Connexion de l'assistant… Si ce message reste affiché, l'assistant n'a pas pu se charger. Vous pouvez toujours utiliser la page directement." },
  needsKey: { en: "Assistant needs your AI provider key. Add it in AI model settings below.", fr: "L'assistant a besoin de votre clé de fournisseur d'IA. Ajoutez-la dans « AI model settings » ci-dessous." },
  connected: { en: "Assistant connected to this page.", fr: "Assistant connecté à cette page." },
  failed: { en: "The assistant could not load. You can still use the page directly.", fr: "L'assistant n'a pas pu se charger. Vous pouvez toujours utiliser la page directement." },
};

/**
 * Short texts the page's code puts in the result panel and the coverage tiles.
 */
export const RESULT_TEXTS = {
  searched: { en: "You checked", fr: "Vous avez vérifié" },
  batch: { en: "Batch", fr: "Lot" },
  noBatch: { en: "no batch number given", fr: "aucun numéro de lot saisi" },
  product: { en: "Product", fr: "Produit" },
  manufacturer: { en: "Stated manufacturer", fr: "Fabricant indiqué" },
  countries: { en: "Identified in", fr: "Identifié en/au" },
  expiry: { en: "Expiry", fr: "Péremption" },
  mfg: { en: "Manufactured", fr: "Fabrication" },
  note: { en: "Note", fr: "Note" },
  notes: { en: "Notes in the alert", fr: "Notes de l'alerte" },
  listed: { en: "batch numbers listed", fr: "numéros de lot listés" },
  source: { en: "Source", fr: "Source" },
  kind: { en: "Alert", fr: "Alerte" },
  page: { en: "Official alert page", fr: "Page officielle de l'alerte" },
  list: { en: "WHO alerts list", fr: "Liste des alertes de l'OMS" },
  pdf: { en: "Alert PDF", fr: "PDF de l'alerte" },
  otherProducts: {
    en: "This batch number is listed in an alert for a different product. Check that the product name is the one on the box:",
    fr: "Ce numéro de lot figure dans une alerte pour un autre produit. Vérifiez que le nom du produit est celui de la boîte :",
  },
  more: { en: "more alerts name this product.", fr: "autres alertes citent ce produit." },
  stamp: { en: "Data", fr: "Données" },
  alerts: { en: "alerts, latest", fr: "alertes, la plus récente du" },
  built: { en: "built", fr: "mise à jour le" },
  dateUnknown: { en: "date not stated", fr: "date non indiquée" },
  loading: { en: "Loading official alert data…", fr: "Chargement des données d'alerte…" },
  loadFailed: { en: "The alert data could not be loaded. Reload the page.", fr: "Les données d'alerte n'ont pas pu être chargées. Rechargez la page." },
  allSources: { en: "All sources", fr: "Toutes les sources" },
  covAlerts: { en: "alerts", fr: "alertes" },
  covBatches: { en: "batch numbers", fr: "numéros de lot" },
  covCountries: { en: "countries", fr: "pays" },
  covLatest: { en: "latest alert", fr: "dernière alerte" },
};

/**
 * The form's messages in French, by the English reason the rules return.
 */
export const REASONS_FR = {
  "Enter a product name, brand or active ingredient.": "Saisissez un nom de produit, une marque ou un principe actif.",
  "Keep the product name under 120 characters.": "Le nom du produit doit faire moins de 120 caractères.",
  "The product name needs at least one word of 3 or more letters, such as a brand or an active ingredient.": "Le nom du produit doit contenir au moins un mot de 3 lettres ou plus, comme une marque ou un principe actif.",
  "Keep the batch number under 40 characters.": "Le numéro de lot doit faire moins de 40 caractères.",
};

/**
 * Where to report and the official sources, as the page shows them. The assistant reads
 * them through get_lotcheck_state.
 */
export const PAGE_FACTS = {
  report: {
    en: "Report suspected falsified or substandard medicines to your national medicines regulatory authority or pharmacovigilance centre (in Nigeria, NAFDAC). WHO asks for information on the products in its alerts at rapidalert@who.int. The assistant can draft a report for the visitor to review and send themselves; LotCheck never sends one.",
    fr: "Signalez les médicaments suspectés falsifiés ou de qualité inférieure à votre autorité nationale de réglementation pharmaceutique ou à votre centre de pharmacovigilance (au Nigeria, la NAFDAC). L'OMS recueille les informations sur les produits de ses alertes à rapidalert@who.int. L'assistant peut rédiger un brouillon de signalement que le visiteur relit et envoie lui-même ; LotCheck n'en envoie jamais.",
  },
  links: {
    who_alerts_list: "https://www.who.int/teams/regulation-prequalification/incidents-and-SF/full-list-of-who-medical-product-alerts",
    who_email: "mailto:rapidalert@who.int",
    nafdac_site: "https://nafdac.gov.ng/",
  },
  not_supported: "LotCheck cannot test a medicine, scan a photo or barcode, say a medicine is genuine or safe, give medical advice, send a report for you, or check alerts from sources other than WHO and NAFDAC (Nigeria).",
};
