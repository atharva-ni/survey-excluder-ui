import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Download, Loader2, RotateCcw, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CATEGORIES,
  categoryInfo,
  citationMetrics,
  ClassificationResult,
  downloadCsv,
  excludedByModel,
  Paper,
} from "@/lib/classification";

interface ResultsDisplayProps {
  results: ClassificationResult | null;
  isRunning: boolean;
}

type Row = Paper & { id: number; excluded: boolean; edited: boolean };
type Filter = "excluded" | "retained" | "all";

const PAGE_SIZE = 15;

const percent = (part: number, total: number) => `${((100 * part) / Math.max(1, total)).toFixed(1)}%`;

const formatDelta = (before: number, after: number) => {
  const change = after - before;
  if (change === 0) return "No change";
  const pct = before > 0 ? ` (${((100 * change) / before).toFixed(1)}%)` : "";
  return `${change > 0 ? "+" : ""}${change.toLocaleString()}${pct}`;
};

const CategoryLabel = ({ category }: { category: string }) => {
  const info = categoryInfo(category);
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm text-foreground">
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: info?.color ?? "hsl(var(--muted-foreground))" }} />
      {info?.label ?? category}
    </span>
  );
};

const MetricTile = ({ label, before, after }: { label: string; before: number; after: number }) => (
  <div className="rounded-lg border bg-card p-4">
    <p className="text-sm text-muted-foreground">{label}</p>
    <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-foreground">{after.toLocaleString()}</p>
    <div className="mt-2 flex items-center justify-between gap-2 text-xs tabular-nums text-muted-foreground">
      <span>Original {before.toLocaleString()}</span>
      <span className="font-medium text-foreground">{formatDelta(before, after)}</span>
    </div>
  </div>
);

const Section = ({ title, description, action, children }: {
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
}) => (
  <section>
    <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
    {children}
  </section>
);

export const ResultsDisplay = ({ results, isRunning }: ResultsDisplayProps) => {
  const [overrides, setOverrides] = useState<Record<number, boolean>>({});
  const [filter, setFilter] = useState<Filter>("excluded");
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const papers = useMemo(
    () => (results ? [...results.allSurveyData, ...results.allNonSurveyData] : []),
    [results]
  );

  const rows: Row[] = useMemo(
    () =>
      papers
        .map((paper, id) => {
          const modelDecision = excludedByModel(paper);
          const excluded = overrides[id] ?? modelDecision;
          return { ...paper, id, excluded, edited: excluded !== modelDecision };
        })
        .sort((a, b) => (b.citationCount ?? 0) - (a.citationCount ?? 0)),
    [papers, overrides]
  );

  if (isRunning) {
    return (
      <Card className="flex items-center justify-center gap-3 p-12 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        Classifying papers
      </Card>
    );
  }

  if (!results) return null;

  const excludedRows = rows.filter((r) => r.excluded);
  const retainedRows = rows.filter((r) => !r.excluded);
  const before = citationMetrics(rows);
  const after = citationMetrics(retainedRows);
  const editedCount = rows.filter((r) => r.edited).length;
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c.key, rows.filter((r) => r.Category === c.key).length]));

  const needle = query.trim().toLowerCase();
  const filtered = (filter === "excluded" ? excludedRows : filter === "retained" ? retainedRows : rows).filter(
    (r) => !needle || r.title.toLowerCase().includes(needle) || String(r.venue ?? "").toLowerCase().includes(needle)
  );

  const exportRows = (list: Row[]) =>
    list.map(({ id: _id, excluded, edited, ...paper }) => ({
      ...paper,
      Prediction: excluded ? 0 : 1,
      Decision: excluded ? "excluded" : "retained",
      ManualOverride: edited,
    }));

  const baseName = results.fileName.replace(/\.csv$/i, "");

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-4">
        <div>
          <h2 className="text-base font-semibold text-foreground">Results</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {results.fileName}, {rows.length.toLocaleString()} papers, classified in {results.processingTime}
          </p>
        </div>
        {editedCount > 0 && (
          <Button variant="outline" size="sm" onClick={() => setOverrides({})}>
            <RotateCcw className="mr-2 h-3.5 w-3.5" />
            Reset {editedCount} manual {editedCount === 1 ? "change" : "changes"}
          </Button>
        )}
      </div>

      <div className="space-y-10 p-6">
        <Section
          title="Citation metrics"
          description="Adjusted values count only retained papers. Non-papers remain in both sets."
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <MetricTile label="h-index" before={before.hIndex} after={after.hIndex} />
            <MetricTile label="i10-index" before={before.i10Index} after={after.i10Index} />
            <MetricTile label="Citations" before={before.citations} after={after.citations} />
            <div className="rounded-lg border bg-card p-4">
              <p className="text-sm text-muted-foreground">Excluded papers</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-foreground">
                {excludedRows.length.toLocaleString()}
              </p>
              <div className="mt-2 flex items-center justify-between gap-2 text-xs tabular-nums text-muted-foreground">
                <span>of {rows.length.toLocaleString()}</span>
                <span className="font-medium text-foreground">{percent(excludedRows.length, rows.length)}</span>
              </div>
            </div>
          </div>
        </Section>

        <Section title="Composition">
          <div className="flex h-2.5 w-full gap-[2px] overflow-hidden rounded" role="img" aria-label="Papers by category">
            {CATEGORIES.filter((c) => counts[c.key] > 0).map((c) => (
              <div
                key={c.key}
                className="h-full first:rounded-l last:rounded-r"
                style={{ width: `${(100 * counts[c.key]) / Math.max(1, rows.length)}%`, minWidth: 3, backgroundColor: c.color }}
                title={`${c.label}: ${counts[c.key]} papers (${percent(counts[c.key], rows.length)})`}
              />
            ))}
          </div>
          <dl className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {CATEGORIES.map((c) => {
              const excluded = excludedByModel({ Category: c.key } as Paper);
              return (
                <div key={c.key} className="flex items-center justify-between gap-4 border-b py-2 text-sm last:border-0 sm:[&:nth-last-child(2)]:border-0">
                  <dt className="flex min-w-0 items-center gap-2">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: c.color }} />
                    <span className="font-medium text-foreground">{c.label}</span>
                    <span className="hidden truncate text-muted-foreground md:inline">{c.description}</span>
                  </dt>
                  <dd className="flex shrink-0 items-center gap-3 tabular-nums">
                    <span className="text-foreground">{counts[c.key].toLocaleString()}</span>
                    <span className="w-16 text-right text-xs text-muted-foreground">{excluded ? "Excluded" : "Retained"}</span>
                  </dd>
                </div>
              );
            })}
          </dl>
        </Section>

        <Section
          title="Review classifications"
          description="The most-cited excluded papers drive the metric changes. Switch a paper to override the model; metrics and downloads update immediately."
        >
          <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex rounded-md border bg-muted/50 p-0.5" role="tablist">
              {([
                ["excluded", "Excluded", excludedRows.length],
                ["retained", "Retained", retainedRows.length],
                ["all", "All", rows.length],
              ] as const).map(([key, label, count]) => (
                <button
                  key={key}
                  role="tab"
                  aria-selected={filter === key}
                  onClick={() => {
                    setFilter(key);
                    setVisible(PAGE_SIZE);
                  }}
                  className={cn(
                    "rounded px-3 py-1 text-sm font-medium transition-colors",
                    filter === key ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {label} <span className="tabular-nums text-muted-foreground">{count}</span>
                </button>
              ))}
            </div>
            <div className="relative sm:w-64">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisible(PAGE_SIZE);
                }}
                placeholder="Search title or venue"
                className="h-9 pl-8"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/50 text-left text-xs font-medium text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Title</th>
                  <th className="hidden px-4 py-2.5 font-medium md:table-cell">Category</th>
                  <th className="hidden px-4 py-2.5 text-right font-medium md:table-cell">Score</th>
                  <th className="hidden px-4 py-2.5 text-right font-medium md:table-cell">Citations</th>
                  <th className="px-4 py-2.5 text-right font-medium">Exclude</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.slice(0, visible).map((row) => (
                  <tr key={row.id} className={cn("transition-colors hover:bg-muted/40", row.excluded && "bg-muted/20")}>
                    <td className="w-full px-4 py-3 md:max-w-md">
                      <p className="text-foreground">{row.title}</p>
                      {(row.venue || row.year) && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                          {[row.venue, row.year].filter(Boolean).join(", ")}
                        </p>
                      )}
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground md:hidden">
                        <CategoryLabel category={row.Category} />
                        <span className="tabular-nums">{(row.citationCount ?? 0).toLocaleString()} {row.citationCount === 1 ? "citation" : "citations"}</span>
                        <span className="tabular-nums">Score {Number(row.SurveyScore).toFixed(2)}</span>
                        {row.edited && <span className="font-medium text-primary">Manually {row.excluded ? "excluded" : "retained"}</span>}
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 md:table-cell">
                      <CategoryLabel category={row.Category} />
                      {row.edited && <p className="mt-0.5 text-xs font-medium text-primary">Manually {row.excluded ? "excluded" : "retained"}</p>}
                    </td>
                    <td className="hidden px-4 py-3 text-right tabular-nums text-muted-foreground md:table-cell">
                      {Number(row.SurveyScore).toFixed(2)}
                    </td>
                    <td className="hidden px-4 py-3 text-right tabular-nums text-foreground md:table-cell">
                      {(row.citationCount ?? 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Switch
                        checked={row.excluded}
                        onCheckedChange={(value) => setOverrides((prev) => ({ ...prev, [row.id]: value }))}
                        aria-label={`Exclude ${row.title}`}
                      />
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-sm text-muted-foreground">
                      No papers match.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {filtered.length > visible && (
            <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Showing {visible} of {filtered.length}
              </span>
              <Button variant="outline" size="sm" onClick={() => setVisible((v) => v + PAGE_SIZE * 2)}>
                Show more
              </Button>
            </div>
          )}
        </Section>

        <Section
          title="Export"
          description={
            <>
              CSV files include <code className="font-mono text-xs">Category</code>,{" "}
              <code className="font-mono text-xs">SurveyScore</code>, <code className="font-mono text-xs">Decision</code> and{" "}
              <code className="font-mono text-xs">ManualOverride</code> columns and reflect your manual changes.
            </>
          }
        >
          <div className="grid gap-3 md:grid-cols-3">
            {[
              { label: "Non-survey papers", count: retainedRows.length, list: retainedRows, file: "non-survey-papers", primary: true },
              { label: "Excluded papers", count: excludedRows.length, list: excludedRows, file: "excluded-papers" },
              { label: "All papers", count: rows.length, list: rows, file: "all-papers" },
            ].map((item) => (
              <div key={item.file} className="flex items-center justify-between gap-3 rounded-lg border px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-foreground">{item.label}</p>
                  <p className="text-xs tabular-nums text-muted-foreground">{item.count.toLocaleString()} papers</p>
                </div>
                <Button
                  size="sm"
                  variant={item.primary ? "default" : "outline"}
                  disabled={item.count === 0}
                  onClick={() => downloadCsv(exportRows(item.list), `${baseName}-${item.file}.csv`)}
                >
                  <Download className="mr-1.5 h-3.5 w-3.5" />
                  CSV
                </Button>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </Card>
  );
};
