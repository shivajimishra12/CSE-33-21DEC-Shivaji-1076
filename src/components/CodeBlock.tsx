import { Download } from "lucide-react";
import { CopyButton } from "./CopyButton";

interface CodeBlockProps {
  title: string;
  code: string;
  filename?: string;
  showLineNumbers?: boolean;
  maxHeightClass?: string;
}

export function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function CodeBlock({
  title,
  code,
  filename,
  showLineNumbers = true,
  maxHeightClass = "max-h-[580px]",
}: CodeBlockProps) {
  const lines = code.split("\n");

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-2.5">
        <span className="font-mono text-xs font-medium text-slate-700">{title}</span>
        <div className="flex items-center gap-2">
          {filename && (
            <button
              type="button"
              onClick={() => downloadTextFile(filename, code)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={`Download ${filename}`}
            >
              <Download className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Download</span>
            </button>
          )}
          <CopyButton text={code} />
        </div>
      </div>

      <div className={`overflow-auto bg-slate-950 text-slate-100 ${maxHeightClass}`}>
        <pre className="p-4 text-[13px] leading-6">
          <code>
            {lines.map((line, idx) => (
              <div key={idx} className="flex">
                {showLineNumbers && (
                  <span
                    className="mr-4 inline-block w-8 shrink-0 select-none text-right font-mono text-slate-500 tabular-nums"
                    aria-hidden="true"
                  >
                    {idx + 1}
                  </span>
                )}
                <span className="whitespace-pre font-mono">{line || " "}</span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}
