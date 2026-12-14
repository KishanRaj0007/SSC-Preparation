/** Reasons a question can be bookmarked with; "Practise by tag" filters on these. */
export const BOOKMARK_TAGS = ["Good Shortcut", "Tricky Concept", "Calculation Heavy", "Revise Before Exam", "Disputed Key"];

export const ERROR_LABEL: Record<string, string> = {
  UNTAGGED: "Not tagged yet", CONCEPT: "Concept gap", FORMULA_FORGOTTEN: "Formula forgotten", RULE_FORGOTTEN: "Rule forgotten",
  WRONG_APPLICATION: "Wrong application", PATTERN_NOT_RECOGNISED: "Pattern not recognised", CALCULATION: "Calculation mistake",
  READING: "Misread the question", TIME_MANAGEMENT: "Time / ego trap", GUESSING: "Guessed", CARELESSNESS: "Careless",
  FACT_NOT_KNOWN: "Fact not known", OTHER: "Other",
};
