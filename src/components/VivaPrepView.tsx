import { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { VIVA_QUESTIONS, type VivaQuestion } from "../data/practicalData";

type CategoryFilter = "All" | VivaQuestion["category"];

const CATEGORIES: CategoryFilter[] = [
  "All",
  "Node & Express",
  "MongoDB & Mongoose",
  "REST & HTTP",
  "Async & ES Modules",
];

export function VivaPrepView() {
  const [category, setCategory] = useState<CategoryFilter>("All");
  const [query, setQuery] = useState<string>("");
  const [openIds, setOpenIds] = useState<number[]>([1, 2, 3]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VIVA_QUESTIONS.filter((item) => {
      const matchCat = category === "All" || item.category === category;
      const matchText =
        q === "" ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q);
      return matchCat && matchText;
    });
  }, [category, query]);

  function toggleQuestion(id: number) {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-slate-500">
          {VIVA_QUESTIONS.length} Questions · Short &amp; Exam-Ready Answers
        </p>
        <h1 className="mt-1 font-[var(--font-display)] text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
          Viva Questions &amp; Answers
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
          Filter by topic or search any keyword like <span className="font-mono text-xs">findByIdAndUpdate</span>,{" "}
          <span className="font-mono text-xs">$set</span>, or{" "}
          <span className="font-mono text-xs">middleware</span> to revise quickly before your viva.
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 w-fit">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <label htmlFor="viva-search" className="sr-only">
              Search viva questions
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="viva-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions..."
              className="h-9 w-full rounded-md border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            />
          </div>

          <button
            type="button"
            onClick={() =>
              setOpenIds((prev) =>
                prev.length === filtered.length ? [] : filtered.map((q) => q.id)
              )
            }
            className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {openIds.length === filtered.length && filtered.length > 0
              ? "Collapse all"
              : "Expand all"}
          </button>
        </div>
      </div>

      {/* Accordion List */}
      <div className="rounded-lg border border-slate-200 bg-white divide-y divide-slate-100">
        {filtered.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-slate-500">
            No viva questions match &ldquo;{query}&rdquo;.
          </div>
        ) : (
          filtered.map((item) => {
            const isOpen = openIds.includes(item.id);
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => toggleQuestion(item.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-slate-50/70 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-emerald-600 cursor-pointer"
                >
                  <div className="min-w-0">
                    <span className="text-[11px] font-medium text-slate-500">
                      Q{item.id} · {item.category}
                    </span>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      {item.question}
                    </p>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm leading-6 text-slate-700">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
