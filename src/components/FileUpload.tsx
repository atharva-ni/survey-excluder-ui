import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { FileSpreadsheet, Upload } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onFileUpload: (file: File) => void;
  uploadedFile: File | null;
  disabled?: boolean;
}

const MAX_MB = 50;

// Windows often reports CSVs as application/vnd.ms-excel, so check the extension too
const isCsv = (file: File) => file.type === "text/csv" || file.name.toLowerCase().endsWith(".csv");

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export const FileUpload = ({ onFileUpload, uploadedFile, disabled }: FileUploadProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const accept = (file: File | undefined) => {
    if (!file || disabled) return;
    if (!isCsv(file)) {
      toast.error("Unsupported file type", { description: "Select a CSV file." });
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      toast.error("File too large", { description: `The maximum size is ${MAX_MB} MB.` });
      return;
    }
    onFileUpload(file);
  };

  const browse = () => !disabled && fileInputRef.current?.click();

  return (
    <>
      {!uploadedFile ? (
        <div
          role="button"
          tabIndex={0}
          aria-disabled={disabled}
          className={cn(
            "flex cursor-pointer flex-col items-center rounded-lg border border-dashed px-6 py-12 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            isDragging ? "border-primary bg-secondary" : "border-input hover:border-primary/60 hover:bg-muted/40"
          )}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            accept(event.dataTransfer.files[0]);
          }}
          onClick={browse}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              browse();
            }
          }}
        >
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border bg-card">
            <Upload className="h-4 w-4 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground">
            Drop a CSV file here, or <span className="text-primary underline-offset-4 hover:underline">browse</span>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Up to {MAX_MB} MB</p>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-4 rounded-lg border bg-muted/30 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border bg-card">
              <FileSpreadsheet className="h-4 w-4 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">{uploadedFile.name}</p>
              <p className="text-xs text-muted-foreground">{formatSize(uploadedFile.size)}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={browse} disabled={disabled}>
            Replace
          </Button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,text/csv"
        onChange={(event) => {
          accept(event.target.files?.[0]);
          event.target.value = "";
        }}
        className="hidden"
      />
    </>
  );
};
