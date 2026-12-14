/** Reasons a question can be bookmarked with; "Practise by tag" filters on these. */
export const BOOKMARK_TAGS = ["Good Shortcut", "Tricky Concept", "Calculation Heavy", "Revise Before Exam", "Disputed Key"];

export const ERROR_LABEL: Record<string, string> = {
  UNTAGGED: "Not tagged yet", CONCEPT: "Concept gap", FORMULA_FORGOTTEN: "Formula forgotten", RULE_FORGOTTEN: "Rule forgotten",
  WRONG_APPLICATION: "Wrong application", PATTERN_NOT_RECOGNISED: "Pattern not recognised", CALCULATION: "Calculation mistake",
  READING: "Misread the question", TIME_MANAGEMENT: "Time / ego trap", GUESSING: "Guessed", CARELESSNESS: "Careless",
  FACT_NOT_KNOWN: "Fact not known", OTHER: "Other",
};

/** URL for a stored file (works for both storage drivers: local streams it, S3 redirects to a signed URL). */
export const fileUrl = (key: string) => `/api/files/${key.split("/").map(encodeURIComponent).join("/")}`;

/** Sections a backup can be restored by (Settings → selective restore). */
export const RESTORE_SECTIONS = ["sessions", "attempts", "errors", "notes", "flashcards", "tasks", "routines", "logs", "mocks", "typing", "templates", "theoryStates", "progress", "collections", "settings", "bankEdits"] as const;
