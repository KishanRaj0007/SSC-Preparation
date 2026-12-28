/**
 * The chapters of the five theory books (exports/*.pdf; PDF page = printed page) and what each one opens in the Goal
 * Tracker. A book chapter opens a whole tracker chapter, or only some of its patterns when the book splits it.
 */
export type BookSubject = "MATH" | "REASONING" | "ENGLISH" | "GA" | "COMPUTER";
export type Opens = { ch: string; only?: string[] };
export type Book = { id: string; s: BookSubject; no: number; title: string; from: number; pages: number; opens: Opens[] };

export const BOOK_FILE: Record<BookSubject, string> = {
  MATH: "SSC_CGL_Mathematics_Master_Theory.pdf", REASONING: "SSC_CGL_Reasoning_Master_Theory.pdf", ENGLISH: "SSC_CGL_English_Master_Theory.pdf",
  GA: "SSC_CGL_General_Awareness_Master_Theory.pdf", COMPUTER: "SSC_CGL_Computer_Knowledge_Master_Theory.pdf",
};

type Row = [title: string, from: number, ...opens: string[]]; // "chapter" or "chapter: pattern pattern …" (patterns without their prefix)
const make = (s: BookSubject, prefix: string, end: number, rows: Row[], first = 1): Book[] => rows.map(([title, from, ...opens], i) => ({
  id: `${s}-${i + first}`, s, no: i + first, title, from, pages: (rows[i + 1]?.[1] ?? end) - from,
  opens: opens.map((o) => { const [ch, only] = o.split(": "); return only ? { ch, only: only.split(" ").map((x) => prefix + x) } : { ch }; }),
}));

export const BOOKS: Book[] = [
  ...make("MATH", "", 227, [
    ["Number System", 14, "number-system"], ["HCF and LCM", 29, "hcf-lcm"], ["Simplification", 36, "simplification"], ["Surds and Indices", 42, "surds-indices"], ["Percentage", 48, "percentage"],
    ["Ratio and Proportion", 58, "ratio-proportion"], ["Average", 66, "average"], ["Problems on Ages", 73, "problems-on-ages"], ["Partnership", 77, "partnership"], ["Mixture and Alligation", 80, "mixture-alligation"],
    ["Profit, Loss and Discount", 86, "profit-loss-discount"], ["Simple Interest", 97, "simple-interest"], ["Compound Interest", 103, "compound-interest"], ["Time and Work", 110, "time-work"], ["Pipes and Cisterns", 116, "pipes-cisterns"],
    ["Time, Speed and Distance", 120, "time-speed-distance"], ["Boats and Streams", 129, "boats-streams"], ["Algebra", 133, "algebra"], ["Geometry", 148, "geometry"], ["Coordinate Geometry", 164, "coordinate-geometry"],
    ["Mensuration of Plane Figures", 169, "mensuration-2d"], ["Mensuration of Solids", 178, "mensuration-3d"], ["Trigonometry", 189, "trigonometry"], ["Heights and Distances", 201, "heights-distances"], ["Statistics", 208, "statistics"],
    ["Probability", 215, "probability"], ["Data Interpretation", 219, "data-interpretation"],
  ]),
  ...make("REASONING", "rsn-", 195, [
    ["Alphabet and Word Tests", 13, "alphabet-word-test"], ["Dictionary and Logical Order", 20, "word-arrangement-dictionary"], ["Number Series", 24, "series: ser-number ser-wrong"],
    ["Letter Series", 33, "series: ser-cluster ser-blanks ser-letter ser-mixed"], ["Missing Number in Tables and Figures", 39, "series: ser-matrix", "missing-number"], ["Number Analogy", 45, "analogy: ana-numset ana-number"],
    ["Letter Analogy", 54, "analogy: ana-letter"], ["Word Analogy", 61, "analogy: ana-word ana-wordpair"], ["Odd One Out", 70, "classification"], ["Coding-Decoding", 78, "coding-decoding"],
    ["Mathematical Operations", 88, "mathematical-operations: mo-inter-sign mo-substitute mo-insert mo-inter-both mo-inter-num mo-evaluate mo-rule"], ["Arithmetic Reasoning", 94, "mathematical-operations: mo-word mo-ages"],
    ["Syllogism", 99, "syllogism"], ["Inequalities", 108, "mathematical-operations: mo-inequality"],
    ["Statement-Based Reasoning", 111, "statement-conclusion: st-conclusion st-assumption st-action st-decision st-cause st-inference st-argument"], ["Data Sufficiency", 119, "statement-conclusion: st-sufficiency"],
    ["Venn Diagrams", 123, "venn-diagrams"], ["Blood Relations", 130, "blood-relations"], ["Direction and Distance", 136, "direction-distance"], ["Order and Ranking", 142, "order-ranking"], ["Seating Arrangement", 146, "seating-arrangement"],
    ["Puzzles", 150, "puzzles"], ["Calendar", 154, "calendar-clock"], ["Mirror and Water Images", 159, "non-verbal-reasoning: nv-mirror-figure nv-mirror-text nv-water"],
    ["Paper Folding and Cutting", 163, "non-verbal-reasoning: nv-paper nv-transparent"], ["Embedded Figures", 167, "non-verbal-reasoning: nv-embedded"],
    ["Figure Series and Patterns", 171, "non-verbal-reasoning: nv-figure-series nv-complete nv-odd-figure nv-figure-analogy nv-form"], ["Counting Figures", 179, "non-verbal-reasoning: nv-count-triangle nv-count-other"],
    ["Dice and Cubes", 185, "non-verbal-reasoning: nv-dice nv-cube-net nv-cube-cut"], ["Matching Addresses and Codes", 192, "miscellaneous-reasoning"],
  ]),
  ...make("ENGLISH", "eng-", 264, [
    ["Foundations of Grammar", 11, "spotting-errors"], ["Subject–Verb Agreement", 15, "spotting-errors: err-sva", "sentence-improvement: imp-sva"],
    ["Tenses", 27, "spotting-errors: err-tense", "sentence-improvement: imp-tense", "fill-in-the-blanks: fib-verb", "cloze-test: cloze-verb"],
    ["Conditionals, Wishes and Modals", 41, "spotting-errors: err-cond", "sentence-improvement: imp-cond"], ["Infinitives, Gerunds and Participles", 48, "spotting-errors: err-nonfinite", "sentence-improvement: imp-nonfinite"],
    ["Nouns", 56, "spotting-errors: err-noun", "sentence-improvement: imp-noun"], ["Pronouns and Relative Clauses", 64, "spotting-errors: err-pronoun", "sentence-improvement: imp-pronoun"],
    ["Articles and Determiners", 74, "spotting-errors: err-article", "sentence-improvement: imp-article", "fill-in-the-blanks: fib-det", "cloze-test: cloze-det"],
    ["Adjectives, Adverbs and Comparison", 82, "spotting-errors: err-adj", "sentence-improvement: imp-adj"],
    ["Prepositions", 92, "spotting-errors: err-prep", "sentence-improvement: imp-prep", "fill-in-the-blanks: fib-prep", "cloze-test: cloze-prep"],
    ["Conjunctions and Parallel Structure", 109, "spotting-errors: err-conj", "sentence-improvement: imp-conj", "fill-in-the-blanks: fib-link", "cloze-test: cloze-link"],
    ["Word Order, Question Tags and Redundancy", 121, "spotting-errors: err-order", "sentence-improvement: imp-order"], ["Active and Passive Voice", 130, "active-passive-voice"], ["Direct and Indirect Speech", 140, "direct-indirect-speech"],
    ["Spotting Errors", 150, "spotting-errors: err-none err-vocab"], ["Sentence Improvement", 154, "sentence-improvement: imp-none imp-vocab"], ["Fill in the Blanks and Collocations", 160, "fill-in-the-blanks: fib-vocab fib-other"],
    ["Word Building and Word Forms", 166, "fill-in-the-blanks: fib-form", "cloze-test: cloze-form"], ["Synonyms", 174, "synonyms"], ["Antonyms", 180, "antonyms"], ["One-Word Substitution", 185, "one-word-substitution"],
    ["Idioms and Proverbs", 204, "idioms-phrases: idiom-meaning idiom-sentence idiom-other"], ["Phrasal Verbs", 220, "idioms-phrases: idiom-fill"], ["Confusing Words and Homonyms", 226, "fill-in-the-blanks: fib-homonym"],
    ["Spelling", 232, "spelling"], ["Cloze Test", 241, "cloze-test: cloze-vocab cloze-other"], ["Reading Comprehension", 249, "reading-comprehension"], ["Para Jumbles", 258, "para-jumbles"],
  ], 0),
  ...make("GA", "ga-", 346, [
    ["Prehistory and the Indus Valley Civilisation", 11, "indian-history: hist-ivc"], ["The Vedic Age, Buddhism and Jainism", 15, "indian-history: hist-vedic hist-buddh"], ["Mahajanapadas, Mauryas and After", 20, "indian-history: hist-maurya hist-postmaurya"],
    ["Guptas and Early Medieval Kingdoms", 25, "indian-history: hist-gupta hist-early-med"], ["Delhi Sultanate, Bhakti and Vijayanagara", 32, "indian-history: hist-sultanate hist-vijay"], ["The Mughal Empire", 38, "indian-history: hist-mughal"],
    ["Marathas, Sikhs and Late Mughal States", 43, "indian-history: hist-maratha"], ["Europeans and British Rule", 47, "indian-history: hist-europe hist-admin"], ["Social Reform and the Revolt of 1857", 53, "indian-history: hist-reform hist-1857"],
    ["Congress and Early Nationalism", 59, "indian-history: hist-congress"], ["The Gandhian Era to Independence", 63, "indian-history: hist-gandhi"], ["World History", 70, "world-history"],
    ["Indian Dance", 75, "indian-art-culture: art-classical art-folk"], ["Music, Festivals, Painting and Monuments", 81, "indian-art-culture: art-fest art-instrument art-monument art-paint art-lang"],
    ["The Universe and the Earth", 92, "physical-geography: phy-universe phy-earth"], ["Inside the Earth: Rocks and Landforms", 97, "physical-geography: phy-rock phy-land phy-tect"],
    ["Atmosphere, Oceans and Vegetation", 103, "physical-geography: phy-wind phy-ocean phy-forest phy-atmos phy-iso"], ["World Geography", 112, "world-geography"],
    ["India: Location, Relief and Rivers", 119, "geography-of-india: ing-border ing-mount ing-river ing-dam"], ["India: Climate, Soils, Crops and Minerals", 134, "geography-of-india: ing-climate ing-soil ing-crop ing-mineral"],
    ["India: People, Transport and Wildlife", 143, "geography-of-india: ing-people ing-transport ing-park"], ["Making of the Constitution", 151, "indian-polity-constitution: pol-frame pol-preamble pol-article pol-amend"],
    ["Rights, Directive Principles and Duties", 160, "indian-polity-constitution: pol-fr pol-dpsp"], ["President, Prime Minister and Parliament", 165, "indian-polity-constitution: pol-president pol-pm pol-parl"],
    ["Judiciary, Bodies and Local Government", 172, "indian-polity-constitution: pol-judiciary pol-bodies pol-local pol-emergency pol-law"], ["Microeconomics", 182, "economics: eco-demand eco-cost eco-market"],
    ["National Income, Money and Budget", 190, "economics: eco-income eco-money eco-fiscal", "indian-economy: iec-income iec-bank iec-tax"],
    ["The Indian Economy", 199, "economics: eco-system eco-trade", "indian-economy: iec-plan iec-agri iec-market"], ["Government Schemes", 209, "indian-economy: iec-scheme", "national-events: nev-scheme"],
    ["Physics I: Measurement, Motion and Matter", 215, "physics: phys-motion phys-unit phys-fluid phys-sci"], ["Physics II: Heat, Sound, Light and Electricity", 222, "physics: phys-elec phys-light phys-heat phys-sound phys-modern"],
    ["Chemistry I: Atoms, Periodic Table and Reactions", 232, "chemistry: chem-atom chem-periodic chem-react chem-acid"], ["Chemistry II: Metals, Compounds and Fuels", 240, "chemistry: chem-metal chem-common chem-fuel chem-organic"],
    ["Biology I: Cells, Plants and Animals", 249, "biology-zoology-botany-health-environment-agriculture: bio-plant bio-animal bio-cell"],
    ["Biology II: The Human Body", 258, "biology-zoology-botany-health-environment-agriculture: bio-digest bio-organ bio-blood bio-hormone"],
    ["Biology III: Vitamins, Diseases and Ecology", 265, "biology-zoology-botany-health-environment-agriculture: bio-env bio-disease bio-vitamin bio-agri bio-term"],
    ["Inventions, Instruments, Space and Defence", 274, "discoveries-inventions-branches-of-science-scientific-instruments", "science-and-technology"], ["Computer Awareness", 284, "computer-it"], ["Sports", 291, "sports"],
    ["Awards and Honours", 303, "honours-awards"], ["Books and Authors", 312, "books-authors"], ["Organisations", 320, "uno-other-international-national-organisation"],
    ["Days, Symbols, Places and Firsts", 327, "important-decades-years-days", "miscellaneous"], ["People, Ranks and Events in the News", 336, "national-events: nev-person nev-rank nev-state", "international-events"],
  ]),
  ...make("COMPUTER", "", 113, [
    ["Computer Fundamentals", 10], ["The CPU and Inside the Computer", 14], ["Memory and Storage", 20], ["Input, Output and Ports", 29], ["Number Systems and Data", 35], ["Software and Programming", 40], ["Operating Systems", 46],
    ["Windows and File Explorer", 51], ["MS Word", 56], ["MS Excel", 62], ["MS PowerPoint and Office Terms", 69], ["Keyboard Shortcuts", 73], ["Networking", 79], ["Internet and E-mail", 87], ["Cyber Security", 97], ["Database Fundamentals", 106], ["People and Milestones", 110],
  ]),
];

const byChapter = new Map<string, { b: Book; only?: string[] }[]>();
for (const b of BOOKS) for (const o of b.opens) byChapter.set(`${b.s}|${o.ch}`, [...(byChapter.get(`${b.s}|${o.ch}`) ?? []), { b, only: o.only }]);

/** The theory book's chapters for a chapter of the Goal Tracker. */
export const booksFor = (subject: string, chapter: string): Book[] => (byChapter.get(`${subject}|${chapter}`) ?? []).map((x) => x.b);
