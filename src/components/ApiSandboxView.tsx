import { useState } from "react";
import { Play, RotateCcw, Trash2, Database, Copy, Check } from "lucide-react";
import {
  simulateStudentApiRequest,
  type HttpMethod,
  type StudentRecord,
} from "../lib/studentApiSimulator";
import { API_TEST_PRESETS, type ApiTestPreset } from "../data/practicalData";
import { CopyButton } from "./CopyButton";

interface ApiSandboxViewProps {
  records: StudentRecord[];
  onRecordsChange: (next: StudentRecord[]) => void;
  onResetRecords: () => void;
}

const METHOD_OPTIONS: HttpMethod[] = ["POST", "GET", "PUT", "DELETE"];

function methodTextClass(method: HttpMethod): string {
  switch (method) {
    case "POST":
      return "text-emerald-700";
    case "GET":
      return "text-sky-700";
    case "PUT":
      return "text-amber-700";
    case "DELETE":
      return "text-rose-700";
  }
}

function statusClass(status: number): string {
  if (status >= 200 && status < 300) return "text-emerald-700 bg-emerald-50 border-emerald-200";
  if (status >= 400 && status < 500) return "text-amber-800 bg-amber-50 border-amber-200";
  return "text-rose-700 bg-rose-50 border-rose-200";
}

export function ApiSandboxView({
  records,
  onRecordsChange,
  onResetRecords,
}: ApiSandboxViewProps) {
  const [method, setMethod] = useState<HttpMethod>("POST");
  const [path, setPath] = useState<string>("/students");
  const [bodyText, setBodyText] = useState<string>(API_TEST_PRESETS[0].bodyText);
  const [activePresetId, setActivePresetId] = useState<string>(API_TEST_PRESETS[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lastResponse, setLastResponse] = useState<{
    status: number;
    statusText: string;
    method: HttpMethod;
    path: string;
    bodyJson: string;
  } | null>(null);

  function executeRequest(nextMethod: HttpMethod, nextPath: string, nextBody: string) {
    const response = simulateStudentApiRequest(records, {
      method: nextMethod,
      path: nextPath,
      bodyText: nextBody,
    });
    onRecordsChange(response.nextRecords);
    setLastResponse({
      status: response.status,
      statusText: response.statusText,
      method: nextMethod,
      path: nextPath,
      bodyJson: JSON.stringify(response.body, null, 2),
    });
  }

  function applyPreset(preset: ApiTestPreset) {
    let resolvedPath = preset.path;
    if (preset.usesFirstRecordId) {
      const targetId = records[0]?._id ?? "6765f1a2b3c4d5e6f7081901";
      resolvedPath = `/students/${targetId}`;
    }
    setActivePresetId(preset.id);
    setMethod(preset.method);
    setPath(resolvedPath);
    setBodyText(preset.bodyText);
  }

  function handleSendSubmit(event: React.FormEvent) {
    event.preventDefault();
    executeRequest(method, path, bodyText);
  }

  function handleQuickSelectForPut(id: string) {
    setActivePresetId("custom-put");
    setMethod("PUT");
    setPath(`/students/${id}`);
    setBodyText(JSON.stringify({ age: 21, branch: "CSE-AI" }, null, 2));
  }

  function handleQuickDelete(student: StudentRecord) {
    setActivePresetId("custom-delete");
    setMethod("DELETE");
    setPath(`/students/${student._id}`);
    setBodyText("");
    executeRequest("DELETE", `/students/${student._id}`, "");
  }

  async function handleCopyId(id: string) {
    try {
      await navigator.clipboard.writeText(id);
    } catch {
      // Ignore restricted clipboard failures
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  }

  const showBodyEditor = method === "POST" || method === "PUT";

  return (
    <div className="space-y-6">
      {/* Intro Heading */}
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Interactive Lab · Simulated studentDB / students (browser localStorage)
          </p>
          <h1 className="mt-1 font-[var(--font-display)] text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
            Student Record Management API Tester
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Practice all 7 Postman / Thunder Client test cases right here before running{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-800">
              node server.js
            </code>{" "}
            against local MongoDB in VS Code. Validation rules match your Mongoose schema exactly.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onResetRecords();
            setLastResponse(null);
          }}
          className="inline-flex items-center gap-1.5 self-start rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          <span>Reset sample data</span>
        </button>
      </div>

      {/* Main 2-Zone Workbench */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Zone: Request Builder + Presets + Response */}
        <section className="xl:col-span-7 space-y-5">
          {/* Test Presets */}
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="mb-3 flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Practical Test Presets (Tests 1–7)
              </h2>
              <span className="text-xs text-slate-500 whitespace-nowrap">Click to load request</span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {API_TEST_PRESETS.map((preset) => {
                const isActive = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={`rounded-md border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 cursor-pointer ${
                      isActive
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-slate-50/70 text-slate-800 hover:bg-slate-100"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-medium">
                      <span className="truncate">{preset.label}</span>
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          isActive ? "text-emerald-300" : "text-slate-500"
                        }`}
                      >
                        {preset.expectedStatus}
                      </span>
                    </div>
                    <p
                      className={`mt-0.5 truncate text-[11px] ${
                        isActive ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      {preset.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* HTTP Request Form */}
          <form
            onSubmit={handleSendSubmit}
            className="rounded-lg border border-slate-200 bg-white p-4 space-y-4"
          >
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="sm:w-32">
                <label htmlFor="http-method" className="sr-only">
                  HTTP Method
                </label>
                <select
                  id="http-method"
                  value={method}
                  onChange={(e) => {
                    const nextMethod = e.target.value as HttpMethod;
                    setMethod(nextMethod);
                    if (nextMethod === "GET" || nextMethod === "POST") {
                      setPath("/students");
                    }
                  }}
                  className={`h-10 w-full rounded-md border border-slate-200 bg-slate-50 px-3 font-mono text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${methodTextClass(
                    method
                  )}`}
                >
                  {METHOD_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="text-slate-900">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex-1">
                <label htmlFor="endpoint-path" className="sr-only">
                  Endpoint Path
                </label>
                <div className="flex h-10 items-center rounded-md border border-slate-200 bg-white px-3 focus-within:ring-2 focus-within:ring-emerald-600">
                  <span className="hidden select-none pr-1 font-mono text-xs text-slate-400 sm:inline">
                    http://localhost:3000
                  </span>
                  <input
                    id="endpoint-path"
                    type="text"
                    value={path}
                    onChange={(e) => setPath(e.target.value)}
                    placeholder="/students"
                    className="w-full bg-transparent font-mono text-sm text-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-emerald-700 px-5 text-sm font-medium text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Send Request</span>
              </button>
            </div>

            {showBodyEditor ? (
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="json-body" className="text-xs font-medium text-slate-700">
                    Request Body (raw JSON)
                  </label>
                  <span className="font-mono text-[11px] text-slate-500">
                    Content-Type: application/json
                  </span>
                </div>
                <textarea
                  id="json-body"
                  rows={5}
                  value={bodyText}
                  onChange={(e) => setBodyText(e.target.value)}
                  spellCheck={false}
                  className="w-full rounded-md border border-slate-200 bg-slate-950 p-3 font-mono text-[13px] leading-5 text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                />
              </div>
            ) : (
              <p className="rounded-md border border-slate-100 bg-slate-50 px-3 py-2.5 text-xs text-slate-600">
                No request body needed for <code className="font-mono font-semibold">{method}</code>{" "}
                requests.
              </p>
            )}
          </form>

          {/* Response Viewer */}
          <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-2.5">
              <div className="flex items-center gap-3">
                <h2 className="text-xs font-semibold text-slate-900">Simulated Response</h2>
                {lastResponse && (
                  <span
                    data-testid="response-status"
                    className={`rounded border px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${statusClass(
                      lastResponse.status
                    )}`}
                  >
                    HTTP {lastResponse.status} {lastResponse.statusText}
                  </span>
                )}
              </div>
              {lastResponse && <CopyButton text={lastResponse.bodyJson} label="Copy JSON" />}
            </div>

            {lastResponse ? (
              <div className="bg-slate-950 p-4">
                <p className="mb-2 font-mono text-[11px] text-slate-400">
                  {lastResponse.method} {lastResponse.path}
                </p>
                <pre
                  data-testid="response-body"
                  className="max-h-72 overflow-auto font-mono text-[13px] leading-6 text-slate-100"
                >
                  {lastResponse.bodyJson}
                </pre>
              </div>
            ) : (
              <div className="px-4 py-10 text-center">
                <p className="text-sm font-medium text-slate-700">No request sent yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Select a preset above and click <span className="font-medium">Send Request</span>{" "}
                  to inspect the HTTP status code and JSON output.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Right Zone: MongoDB Compass-style Collection Viewer */}
        <aside className="xl:col-span-5">
          <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/80 px-4 py-3">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <div>
                  <h2 className="font-mono text-xs font-semibold text-slate-900">
                    studentDB / students
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Simulated collection view ·{" "}
                    <span className="tabular-nums" data-testid="student-count">
                      {records.length} {records.length === 1 ? "document" : "documents"}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {records.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <p className="text-sm font-medium text-slate-800">Collection is empty</p>
                <p className="mt-1 text-xs text-slate-500">
                  Use <span className="font-mono">POST /students</span> to insert student documents
                  into <span className="font-mono">studentDB.students</span>.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-[600px] overflow-auto">
                {records.map((student) => (
                  <article key={student._id} className="p-4 transition-colors hover:bg-slate-50/70">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-slate-900">
                          {student.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
                          Age {student.age} · {student.course} · {student.branch}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleQuickSelectForPut(student._id)}
                          className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 cursor-pointer"
                          aria-label={`Load ${student.name} into PUT request`}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickDelete(student)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded border border-slate-200 bg-white text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 cursor-pointer"
                          aria-label={`Delete ${student.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2 rounded bg-slate-50 px-2.5 py-1.5">
                      <span className="truncate font-mono text-[11px] text-slate-600">
                        _id: {student._id}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyId(student._id)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer shrink-0"
                        aria-label={`Copy ID for ${student.name}`}
                      >
                        {copiedId === student._id ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                            <span className="text-emerald-700">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>Copy ID</span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
