import { useEffect, useState } from "react";
import { Download, Menu, X } from "lucide-react";
import {
  INITIAL_DEMO_STUDENTS,
  type StudentRecord,
} from "./lib/studentApiSimulator";
import { PROJECT_FILES } from "./data/practicalData";
import { downloadTextFile } from "./components/CodeBlock";
import { ApiSandboxView } from "./components/ApiSandboxView";
import { ProjectFilesView } from "./components/ProjectFilesView";
import { SetupGuideView } from "./components/SetupGuideView";
import { VivaPrepView } from "./components/VivaPrepView";
import { ChecklistView } from "./components/ChecklistView";

type ActiveTab = "sandbox" | "files" | "guide" | "viva" | "checklist";

const STORAGE_KEYS = {
  students: "srm_api_students_v1",
  rubric: "srm_api_rubric_v1",
  tasks: "srm_api_tasks_v1",
};

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: "sandbox", label: "API Tester" },
  { id: "files", label: "Code Files" },
  { id: "guide", label: "Setup Guide" },
  { id: "viva", label: "Viva Prep" },
  { id: "checklist", label: "Checklist" },
];

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("sandbox");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [students, setStudents] = useState<StudentRecord[]>(() =>
    loadFromStorage<StudentRecord[]>(STORAGE_KEYS.students, INITIAL_DEMO_STUDENTS)
  );
  const [checkedRubricIds, setCheckedRubricIds] = useState<string[]>(() =>
    loadFromStorage<string[]>(STORAGE_KEYS.rubric, ["setup", "schema", "create"])
  );
  const [checkedTasks, setCheckedTasks] = useState<string[]>(() =>
    loadFromStorage<string[]>(STORAGE_KEYS.tasks, [])
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.students, JSON.stringify(students));
    } catch {
      // Ignore storage quota issues
    }
  }, [students]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.rubric, JSON.stringify(checkedRubricIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [checkedRubricIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(checkedTasks));
    } catch {
      // Ignore storage quota issues
    }
  }, [checkedTasks]);

  function handleDownloadServer() {
    const serverFile = PROJECT_FILES.find((f) => f.id === "server");
    if (serverFile) {
      downloadTextFile(serverFile.filename, serverFile.content);
    }
  }

  function handleSelectTab(tab: ActiveTab) {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleToggleRubric(id: string) {
    setCheckedRubricIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleToggleTask(task: string) {
    setCheckedTasks((prev) =>
      prev.includes(task) ? prev.filter((item) => item !== task) : [...prev, task]
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: Brand wordmark — 5 nav links — 1 primary CTA */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => handleSelectTab("sandbox")}
            className="font-[var(--font-display)] text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            StudentAPI Lab
          </button>

          <nav
            className="hidden md:flex items-center gap-6"
            aria-label="Primary sections"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                    isActive
                      ? "text-slate-900 underline decoration-emerald-600 decoration-2 underline-offset-8"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadServer}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download server.js</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 md:hidden cursor-pointer"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav
            className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
            aria-label="Mobile sections"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`rounded-md px-3 py-2.5 text-left text-sm font-medium ${
                      isActive
                        ? "bg-slate-100 text-slate-900"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={handleDownloadServer}
                className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-md bg-slate-900 px-3.5 py-2.5 text-xs font-medium text-white"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download server.js</span>
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === "sandbox" && (
          <ApiSandboxView
            records={students}
            onRecordsChange={setStudents}
            onResetRecords={() => setStudents(INITIAL_DEMO_STUDENTS)}
          />
        )}
        {activeTab === "files" && <ProjectFilesView />}
        {activeTab === "guide" && <SetupGuideView />}
        {activeTab === "viva" && <VivaPrepView />}
        {activeTab === "checklist" && (
          <ChecklistView
            checkedRubricIds={checkedRubricIds}
            checkedTasks={checkedTasks}
            onToggleRubric={handleToggleRubric}
            onToggleTask={handleToggleTask}
            onResetChecklist={() => {
              setCheckedRubricIds([]);
              setCheckedTasks([]);
            }}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>Student Record Management API · Full Stack Development Practical (20 Marks)</span>
          <span>Target stack: Node.js · Express.js · MongoDB · Mongoose · ES Modules</span>
        </div>
      </footer>
    </div>
  );
}
