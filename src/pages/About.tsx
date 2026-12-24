import { Navigation } from "@/components/Navigation";
import { Card } from "@/components/ui/card";
import { INTENDED_USE, LIMITATIONS, VALIDATION } from "@/lib/validation";

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Card className="p-6 md:p-8">
    <h2 className="text-lg font-semibold tracking-tight text-foreground">{title}</h2>
    <div className="mt-4 space-y-4 text-sm leading-relaxed text-muted-foreground">{children}</div>
  </Card>
);

const Subsection = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div>
    <h3 className="text-sm font-semibold text-foreground">{title}</h3>
    <div className="mt-1.5">{children}</div>
  </div>
);

const Code = ({ children }: { children: React.ReactNode }) => (
  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">{children}</code>
);

const About = () => {
  return (
    <main className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto max-w-4xl px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Methodology</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            How papers are classified, how the classifier was validated, and what the outputs contain.
          </p>
        </div>

        <div className="grid gap-6">
          <Section title="Classification">
            <div className="grid gap-6 md:grid-cols-2">
              <Subsection title="Model">
                A fine-tuned DistilBERT model reads each title and abstract. The learned hybrid, a logistic
                regression, combines its score and text representation with survey terms in the title, survey or
                research phrasing in the abstract, the reference count, and magazine, arXiv and document-type flags.
              </Subsection>
              <Subsection title="Training data">
                9,624 papers from 23 journals, half surveys from survey-only journals and half research papers matched
                by topic and year. A quarter of training papers are shown with the title only, so records without an
                abstract are handled too.
              </Subsection>
            </div>
            <div className="grid gap-6 border-t pt-6 md:grid-cols-3">
              <Subsection title="Magazine articles">
                Decided by the model itself, which was fitted on labelled magazine articles: an overview of a field
                counts as a survey, an article presenting the authors' own scheme as research.
              </Subsection>
              <Subsection title="Title-only records">
                Records with only a title count as surveys only if the title says so.
              </Subsection>
              <Subsection title="Non-papers">
                Books, editorials and errata are never counted as surveys and stay in both the original and adjusted
                metrics.
              </Subsection>
            </div>
          </Section>

          <Section title="Validation">
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border md:grid-cols-4">
              {VALIDATION.map((item) => (
                <div key={item.label} className="bg-card px-4 py-3">
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className="mt-1 text-lg font-semibold tabular-nums tracking-tight text-foreground">{item.value}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{item.detail}</p>
                </div>
              ))}
            </div>
            <p>{INTENDED_USE}</p>
          </Section>

          <Section title="Limitations">
            <ul className="list-disc space-y-1.5 pl-4">
              {LIMITATIONS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Section>

          <Section title="Inputs and outputs">
            <div className="grid gap-6 md:grid-cols-2">
              <Subsection title="Columns">
                <ul className="space-y-1.5">
                  <li>
                    <Code>title</Code> and a citation count (<Code>n_citation</Code>, <Code>citations</Code> or{" "}
                    <Code>citationCount</Code>), required
                  </li>
                  <li>
                    <Code>abstract</Code>, <Code>venue</Code>, <Code>type</Code>, recommended
                  </li>
                </ul>
                <p className="mt-2">CSV with a header row, UTF-8, up to 50 MB.</p>
              </Subsection>
              <Subsection title="Exports">
                <ul className="space-y-1.5">
                  <li>
                    <Code>non-survey-papers.csv</Code>: papers used for the adjusted metrics
                  </li>
                  <li>
                    <Code>excluded-papers.csv</Code>: papers categorized as surveys
                  </li>
                  <li>
                    <Code>all-papers.csv</Code>: every paper with its final decision
                  </li>
                </ul>
                <p className="mt-2">Exports reflect any overrides made on the results page.</p>
              </Subsection>
            </div>
          </Section>
        </div>
      </div>
    </main>
  );
};

export default About;
