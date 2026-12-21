import { COMMON_ERRORS, TERMINAL_STEPS } from "../data/practicalData";
import { CodeBlock } from "./CodeBlock";

export function SetupGuideView() {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium text-slate-500">
          Windows 11 · VS Code · Local MongoDB · Postman / Thunder Client
        </p>
        <h1 className="mt-1 font-[var(--font-display)] text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
          Step-by-Step Setup &amp; Testing Guide
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
          Follow these exact steps from folder creation to GitHub submission during your 90-minute
          practical assessment.
        </p>
      </div>

      {/* Exact Config Table */}
      <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50/80 px-4 py-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Required Database &amp; Server Configuration
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <tbody className="divide-y divide-slate-100">
              {[
                ["Database name", "studentDB"],
                ["Mongoose model", "Student"],
                ["Collection name", "students"],
                ["MongoDB URI", "mongodb://127.0.0.1:27017/studentDB"],
                ["Server port", "3000"],
                ["Schema fields", "name (String), age (Number), course (String), branch (String)"],
              ].map(([label, value]) => (
                <tr key={label}>
                  <th className="w-56 px-4 py-2.5 text-xs font-medium text-slate-500">{label}</th>
                  <td className="px-4 py-2.5 font-mono text-xs text-slate-900">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Prerequisites + Folder Structure */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">Prerequisites (Check First)</h2>
          <ol className="mt-3 space-y-2.5 text-sm text-slate-700 list-decimal list-inside">
            <li>
              <strong>Node.js (LTS):</strong> Verify with{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">node -v</code> and{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">npm -v</code>.
            </li>
            <li>
              <strong>MongoDB Community Server:</strong> Ensure service{" "}
              <span className="font-medium">MongoDB Server</span> is running in Windows Services.
            </li>
            <li>
              <strong>MongoDB Compass:</strong> GUI app to inspect{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                studentDB → students
              </code>
              .
            </li>
            <li>
              <strong>Postman or Thunder Client:</strong> VS Code extension for testing POST, GET,
              PUT, and DELETE requests.
            </li>
            <li>
              <strong>Git:</strong> Installed and logged into your GitHub account for final push.
            </li>
          </ol>
        </div>

        <CodeBlock
          title="Required Folder Structure"
          showLineNumbers={false}
          code={`Student-Record-Management-API/
│
├── server.js
├── package.json
├── package-lock.json
├── README.md
└── .gitignore`}
        />
      </section>

      {/* Terminal Steps */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-slate-900">Exact Terminal &amp; Git Commands</h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {TERMINAL_STEPS.map((step) => (
            <CodeBlock
              key={step.title}
              title={step.title}
              code={step.command}
              showLineNumbers={false}
            />
          ))}
        </div>
      </section>

      {/* Expected Terminal Output + Compass */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <CodeBlock
          title="Expected Terminal Output (node server.js)"
          showLineNumbers={false}
          code={`MongoDB Connected Successfully
Server running on http://localhost:3000`}
        />

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">
            MongoDB Compass Verification Steps
          </h2>
          <ol className="mt-3 space-y-2 text-sm text-slate-700 list-decimal list-inside">
            <li>Open MongoDB Compass and paste <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">mongodb://127.0.0.1:27017</code>.</li>
            <li>Click <strong>Connect</strong>.</li>
            <li>In the left panel, open database <strong>studentDB</strong>.</li>
            <li>Click collection <strong>students</strong>.</li>
            <li>Confirm your inserted records, updated fields, and deleted records appear live (click Refresh if needed).</li>
          </ol>
        </div>
      </section>

      {/* Common Errors */}
      <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50/80 px-4 py-3">
          <h2 className="text-sm font-semibold text-slate-900">Common Errors &amp; Quick Fixes</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {COMMON_ERRORS.map((item) => (
            <div key={item.error} className="p-4">
              <p className="font-mono text-xs font-semibold text-rose-700">{item.error}</p>
              <p className="mt-1 text-sm text-slate-700">
                <span className="font-medium text-slate-900">Cause:</span> {item.cause}
              </p>
              <p className="mt-0.5 text-sm text-slate-700">
                <span className="font-medium text-emerald-800">Fix:</span> {item.fix}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
