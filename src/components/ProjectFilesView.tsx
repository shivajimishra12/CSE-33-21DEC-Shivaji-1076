import { useState } from "react";
import { PROJECT_FILES, SERVER_EXPLANATION, type ProjectFileEntry } from "../data/practicalData";
import { CodeBlock, downloadTextFile } from "./CodeBlock";
import { Download } from "lucide-react";

export function ProjectFilesView() {
  const [selectedId, setSelectedId] = useState<ProjectFileEntry["id"]>("server");
  const [showExplanation, setShowExplanation] = useState<boolean>(true);

  const activeFile = PROJECT_FILES.find((f) => f.id === selectedId) ?? PROJECT_FILES[0];

  function handleDownloadAllSeparately() {
    PROJECT_FILES.forEach((file, index) => {
      window.setTimeout(() => {
        downloadTextFile(file.filename, file.content);
      }, index * 180);
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Student-Record-Management-API · ES Modules · Node.js + Express + Mongoose
          </p>
          <h1 className="mt-1 font-[var(--font-display)] text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
            Complete Project Source Files
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Copy or download these exact files into your VS Code folder. Keep all backend code in{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-800">
              server.js
            </code>{" "}
            so it is easy to write and explain within the 90-minute practical exam.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadAllSeparately}
          className="inline-flex items-center gap-1.5 self-start rounded-md bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Download all 4 files</span>
        </button>
      </div>

      {/* File Tabs */}
      <div
        className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 w-fit"
        role="tablist"
        aria-label="Project source files"
      >
        {PROJECT_FILES.map((file) => {
          const isActive = file.id === selectedId;
          return (
            <button
              key={file.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedId(file.id)}
              className={`rounded-md px-3.5 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {file.filename}
            </button>
          );
        })}
      </div>

      <p className="text-sm text-slate-600">{activeFile.description}</p>

      <CodeBlock
        title={`Student-Record-Management-API/${activeFile.filename}`}
        code={activeFile.content}
        filename={activeFile.filename}
        showLineNumbers={activeFile.id !== "readme"}
      />

      {/* Line-by-line Explanation for server.js */}
      {activeFile.id === "server" && (
        <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Line-by-Line Explanation (Simple English + Hinglish)
              </h2>
              <p className="text-xs text-slate-500">Quick revision notes for your practical viva.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowExplanation((prev) => !prev)}
              aria-expanded={showExplanation}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {showExplanation ? "Hide notes" : "Show notes"}
            </button>
          </div>

          {showExplanation && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/60 text-xs font-medium text-slate-500">
                  <tr>
                    <th className="w-24 px-4 py-2.5">Lines</th>
                    <th className="w-72 px-4 py-2.5">Code Snippet</th>
                    <th className="px-4 py-2.5">Meaning</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {SERVER_EXPLANATION.map((row) => (
                    <tr key={row.lines} className="align-top">
                      <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {row.lines}
                      </td>
                      <td className="px-4 py-3">
                        <pre className="whitespace-pre-wrap font-mono text-xs text-slate-800">
                          {row.code}
                        </pre>
                      </td>
                      <td className="px-4 py-3 text-sm leading-6 text-slate-700">
                        {row.explanation}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
