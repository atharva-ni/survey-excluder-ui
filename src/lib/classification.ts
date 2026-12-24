export type Category = "survey" | "non-paper" | "research";

export interface Paper {
  title: string;
  citationCount: number;
  Category: Category;
  SurveyScore: number;
  venue?: string | null;
  year?: number | string | null;
  [column: string]: unknown;
}

export interface ClassificationResult {
  fileName: string;
  processingTime: string;
  totalPapers: number;
  allSurveyData: Paper[];
  allNonSurveyData: Paper[];
}

// Stacking order keeps the two light hues away from each other (validated palette)
export const CATEGORIES: { key: Category; label: string; description: string; color: string }[] = [
  { key: "research", label: "Research", description: "Original research", color: "#2a78d6" },
  { key: "non-paper", label: "Non-paper", description: "Books, editorials, errata", color: "#1baf7a" },
  { key: "survey", label: "Survey/Review", description: "Surveys, reviews, tutorials", color: "#eb6834" },
];

export const categoryInfo = (key: string) => CATEGORIES.find((c) => c.key === key);

/** Model decision: surveys are excluded; non-papers and research count. */
export const excludedByModel = (paper: Paper) => paper.Category === "survey";

/** Same definitions as calculate_indices in backend/pipeline/classifier.py */
export const citationMetrics = (papers: Paper[]) => {
  const citations = papers.map((p) => Number(p.citationCount) || 0).sort((a, b) => b - a);
  return {
    hIndex: citations.filter((c, i) => c >= i + 1).length,
    i10Index: citations.filter((c) => c >= 10).length,
    citations: citations.reduce((sum, c) => sum + c, 0),
  };
};

const escapeCsv = (value: unknown) => {
  if (value === null || value === undefined) return "";
  const text = String(value);
  // RFC 4180 quoting: abstracts often contain commas, quotes and line breaks
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export const downloadCsv = (rows: Record<string, unknown>[], filename: string) => {
  if (rows.length === 0) return;
  const headers = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
  const csv = [headers, ...rows.map((row) => headers.map((h) => row[h]))]
    .map((line) => line.map(escapeCsv).join(","))
    .join("\r\n");
  // BOM so Excel reads UTF-8 titles and author names correctly
  const blob = new Blob([String.fromCharCode(0xfeff) + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
