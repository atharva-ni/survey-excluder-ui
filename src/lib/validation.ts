export const INTENDED_USE =
  "Suited to aggregate and cohort-level analysis and as an additional view of a publication record, not to decisions about individual researchers.";

export const VALIDATION = [
  { label: "Held-out test split", value: "93% F1", detail: "1,925 journal papers" },
  { label: "Unseen venues", value: "89% F1", detail: "970 arXiv papers, 45 venues" },
  { label: "Real author profiles", value: "90% precision", detail: "80% recall, 323 hand-labelled papers" },
  { label: "Google Scholar check", value: "93%", detail: "40 of 43 most-cited papers" },
];

export const LIMITATIONS = [
  "Magazine articles are a grey zone between surveys and research; the model decides them case by case.",
  "Records with only a title are classified less accurately than those with an abstract.",
  "Without publication types, books and book chapters can be mistaken for surveys.",
  "Only English metadata is supported.",
];
