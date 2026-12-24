import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface ModelRunnerProps {
  disabled: boolean;
  isRunning: boolean;
  onRun: () => void;
}

export const ModelRunner = ({ disabled, isRunning, onRun }: ModelRunnerProps) => {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium text-foreground">Learned hybrid</p>
        <p className="mt-0.5 max-w-md text-xs leading-relaxed text-muted-foreground">
          Fine-tuned DistilBERT combined with metadata features. Papers categorized as surveys are excluded; you can
          override any decision on the results page.
        </p>
      </div>

      <Button onClick={onRun} disabled={disabled || isRunning} className="shrink-0 sm:min-w-40">
        {isRunning && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {isRunning ? "Classifying" : "Run classification"}
      </Button>
    </div>
  );
};
