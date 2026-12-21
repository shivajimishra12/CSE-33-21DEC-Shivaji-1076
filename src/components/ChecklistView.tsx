import { RUBRIC_ITEMS, SUBMISSION_CHECKLIST } from "../data/practicalData";

interface ChecklistViewProps {
  checkedRubricIds: string[];
  checkedTasks: string[];
  onToggleRubric: (id: string) => void;
  onToggleTask: (task: string) => void;
  onResetChecklist: () => void;
}

export function ChecklistView({
  checkedRubricIds,
  checkedTasks,
  onToggleRubric,
  onToggleTask,
  onResetChecklist,
}: ChecklistViewProps) {
  const earnedMarks = RUBRIC_ITEMS.reduce(
    (sum, item) => (checkedRubricIds.includes(item.id) ? sum + item.marks : sum),
    0
  );
  const progressPercent = Math.round((earnedMarks / 20) * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Assessment Rubric · Total 20 Marks · 90 Minutes
          </p>
          <h1 className="mt-1 font-[var(--font-display)] text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
            Marking Scheme &amp; Final Checklist
          </h1>
        </div>

        <button
          type="button"
          onClick={onResetChecklist}
          className="self-start rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Clear checks
        </button>
      </div>

      {/* Rubric Readiness Summary */}
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-slate-500">Completed rubric coverage</p>
            <p className="mt-1 font-[var(--font-display)] text-3xl font-bold text-slate-900 tabular-nums" data-testid="marks-tally">
              {earnedMarks} <span className="text-lg font-medium text-slate-400">/ 20 marks</span>
            </p>
          </div>
          <span className="font-mono text-xs font-medium text-slate-600 tabular-nums">
            {checkedTasks.length} / {SUBMISSION_CHECKLIST.length} submission steps done
          </span>
        </div>
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Rubric Table */}
        <section className="lg:col-span-7 rounded-lg border border-slate-200 bg-white overflow-hidden">
          <div className="border-b border-slate-200 bg-slate-50/80 px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-900">20-Mark Practical Rubric</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {RUBRIC_ITEMS.map((item) => {
              const checked = checkedRubricIds.includes(item.id);
              return (
                <label
                  key={item.id}
                  className="flex cursor-pointer items-start gap-3 px-4 py-3.5 transition-colors hover:bg-slate-50/70"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleRubric(item.id)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-700 accent-emerald-700"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          checked ? "text-slate-400 line-through" : "text-slate-900"
                        }`}
                      >
                        {item.title}
                      </span>
                      <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums shrink-0">
                        {item.marks} {item.marks === 1 ? "mark" : "marks"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-5 text-slate-600">{item.details}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </section>

        {/* Final Submission Checklist */}
        <section className="lg:col-span-5 rounded-lg border border-slate-200 bg-white overflow-hidden self-start">
          <div className="border-b border-slate-200 bg-slate-50/80 px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-900">Final Submission Checklist</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {SUBMISSION_CHECKLIST.map((task) => {
              const checked = checkedTasks.includes(task);
              return (
                <label
                  key={task}
                  className="flex cursor-pointer items-start gap-3 px-4 py-3 transition-colors hover:bg-slate-50/70"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleTask(task)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-700 accent-emerald-700"
                  />
                  <span
                    className={`text-sm leading-5 ${
                      checked ? "text-slate-400 line-through" : "text-slate-700"
                    }`}
                  >
                    {task}
                  </span>
                </label>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
