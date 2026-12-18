import { createFileRoute } from "@tanstack/react-router";
import {
  Check,
  ChevronDown,
  Copy,
  FlaskConical,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  Edit2,
  Loader2,
  WifiOff,
  Wifi,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";

const STORAGE_KEY = "lab_programs_offline";
const PAGE_SIZE = 24;
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

type LabProgram = {
  id: string;
  title: string;
  program_text: string;
  created_at: string;
};

function loadPrograms(): LabProgram[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function savePrograms(programs: LabProgram[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(programs));
  window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
}

export const Route = createFileRoute("/")(({
  head: () => ({
    meta: [
      { title: "Lab Programs — Offline-First Lab Notebook" },
      { name: "description", content: "Add, browse, and copy lab programs. Works completely offline." },
      { property: "og:title", content: "Lab Programs — Offline-First Lab Notebook" },
      { property: "og:description", content: "Add, browse, and copy lab programs. Works completely offline." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "manifest", href: "/manifest.json" },
    ],
  }),
  component: LabProgramsPage,
} as Parameters<typeof createFileRoute<"/">>[0]));

function LabProgramsPage() {
  const [programs, setPrograms] = useState<LabProgram[]>(loadPrograms);
  const [title, setTitle] = useState("");
  const [programText, setProgramText] = useState("");
  const [search, setSearch] = useState("");
  const [saved, setSaved] = useState(false);
  const [page, setPage] = useState(1);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const handleStorage = () => setPrograms(loadPrograms());
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("storage", handleStorage);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    setIsOnline(navigator.onLine);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const searchTerm = search.trim().toLocaleLowerCase();
  const filtered = searchTerm
    ? programs.filter((p) =>
        `${p.title}\n${p.program_text}`.toLocaleLowerCase().includes(searchTerm)
      )
    : programs;
  const visiblePrograms = filtered.slice(0, page * PAGE_SIZE);
  const hasNextPage = filtered.length > page * PAGE_SIZE;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanText = programText.trim();
    if (!cleanTitle || !cleanText) return;

    const newProgram: LabProgram = {
      id: crypto.randomUUID(),
      title: cleanTitle,
      program_text: cleanText,
      created_at: new Date().toISOString(),
    };
    const updated = [newProgram, ...programs];
    savePrograms(updated);
    setPrograms(updated);
    setTitle("");
    setProgramText("");
    setSearch("");
    setPage(1);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <div className="min-w-0">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-primary">
              Offline-first lab notebook
            </p>
            <p className="mt-1 truncate text-sm font-semibold tracking-tight">Lab Programs</p>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-xs font-medium sm:flex">
            <span className={`size-2 rounded-full ${isOnline ? "bg-green-500" : "bg-amber-500"}`} aria-hidden="true" />
            {isOnline ? "Online" : "Offline"}
            {!isOnline && <WifiOff className="size-3.5" aria-hidden="true" />}
            {isOnline && <Wifi className="size-3.5" aria-hidden="true" />}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-20 pt-9 sm:px-8 sm:pt-14">
        <section className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(21rem,0.82fr)] lg:gap-14">
          <div className="max-w-2xl pb-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground">
              <FlaskConical className="size-3.5" aria-hidden="true" />
              Local storage
            </div>
            <h1 className="mt-6 max-w-xl text-pretty text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
              Lab work,
              <br />
              <span className="text-primary">kept together.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg">
              Add a program once. Browse the collection, find what you need, and copy the text
              whenever it is time to get to work. All data stored locally in your browser.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <span className="grid size-6 place-items-center rounded-full bg-primary text-[0.65rem] font-bold text-primary-foreground">
                  01
                </span>
                Add a title and program
              </span>
              <span className="hidden h-4 w-px bg-border sm:block" aria-hidden="true" />
              <span className="inline-flex items-center gap-2">
                <span className="grid size-6 place-items-center rounded-full bg-accent text-[0.65rem] font-bold text-accent-foreground">
                  02
                </span>
                Saved locally, works offline
              </span>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  Contribute
                </p>
                <h2 className="mt-2 text-xl font-semibold tracking-tight">Add a program</h2>
              </div>
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
                <Plus className="size-5" aria-hidden="true" />
              </span>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label htmlFor="program-title" className="mb-2 block text-sm font-medium">
                  Program title
                </label>
                <input
                  id="program-title"
                  name="title"
                  required
                  maxLength={120}
                  value={title}
                  onChange={(e) => { setTitle(e.target.value); setSaved(false); }}
                  placeholder="e.g. Binary search tree traversal"
                  className="w-full rounded-lg border border-input bg-background px-3.5 py-3 text-sm outline-hidden transition focus-visible:ring-3 focus-visible:ring-ring/40"
                />
                <div className="mt-1.5 text-right text-xs text-muted-foreground">{title.length}/120</div>
              </div>

              <div>
                <label htmlFor="program-text" className="mb-2 block text-sm font-medium">
                  Program text
                </label>
                <textarea
                  id="program-text"
                  name="programText"
                  required
                  maxLength={20000}
                  value={programText}
                  onChange={(e) => { setProgramText(e.target.value); setSaved(false); }}
                  placeholder={"Paste or write the lab program here…\n\nYour line breaks will be kept."}
                  spellCheck={false}
                  className="min-h-48 w-full resize-y rounded-lg border border-input bg-background px-3.5 py-3 font-mono text-[0.78rem] leading-6 outline-hidden transition placeholder:font-sans placeholder:text-sm placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/40"
                />
                <div className="mt-1.5 flex items-center justify-between gap-3 text-xs text-muted-foreground">
                  <span>Line breaks are preserved</span>
                  <span>{programText.length}/20,000</span>
                </div>
              </div>
            </div>

            {saved ? (
              <p className="mt-4 text-sm font-medium text-primary" role="status">
                Saved to your device.
              </p>
            ) : null}

            <button
              type="submit"
              disabled={!title.trim() || !programText.trim()}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Add to collection
              <Plus className="size-4" aria-hidden="true" />
            </button>
            <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
              Stored locally in your browser. Works completely offline.
            </p>
          </form>
        </section>

        <section className="mt-14 border-t border-border pt-8 sm:mt-16 sm:pt-10">
          <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(15rem,21rem)] md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                The collection
              </p>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2 className="text-3xl font-semibold tracking-[-0.04em]">Browse programs</h2>
                <span className="text-sm text-muted-foreground">
                  {searchTerm
                    ? `${filtered.length} matching ${filtered.length === 1 ? "program" : "programs"}`
                    : `${programs.length} ${programs.length === 1 ? "program" : "programs"}`}
                </span>
              </div>
            </div>
            <label className="relative block">
              <span className="sr-only">Search programs</span>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search programs"
                className="w-full rounded-lg border border-input bg-card py-3 pl-10 pr-3.5 text-sm outline-hidden transition focus-visible:ring-3 focus-visible:ring-ring/40"
              />
            </label>
          </div>

          <div className="mt-6 space-y-3" aria-live="polite">
            {visiblePrograms.length ? (
              visiblePrograms.map((program, index) => (
                <ProgramCard key={program.id} program={program} index={index} />
              ))
            ) : searchTerm ? (
              <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
                <Search className="mx-auto size-5 text-muted-foreground" aria-hidden="true" />
                <h3 className="mt-3 font-semibold">No matches yet</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try another search, or add this program to the collection.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
                <FlaskConical className="mx-auto size-6 text-primary" aria-hidden="true" />
                <h3 className="mt-3 font-semibold">The notebook is ready</h3>
                <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
                  There are no programs here yet. Add the first one above and it will appear in this list.
                </p>
              </div>
            )}
          </div>

          {hasNextPage && (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium transition hover:bg-accent"
              >
                Load more programs
                <ChevronDown className="size-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function ProgramCard({ program, index }: { program: LabProgram; index: number }) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(program.title);
  const [editText, setEditText] = useState(program.program_text);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function copyProgram() {
    try {
      await navigator.clipboard.writeText(program.program_text);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  function handleDelete() {
    if (!confirm("Delete this program?")) return;
    const updated = loadPrograms().filter((p) => p.id !== program.id);
    savePrograms(updated);
    setMenuOpen(false);
  }

  function handleSaveEdit() {
    const cleanTitle = editTitle.trim();
    const cleanText = editText.trim();
    if (!cleanTitle || !cleanText) return;
    const updated = loadPrograms().map((p) =>
      p.id === program.id ? { ...p, title: cleanTitle, program_text: cleanText } : p
    );
    savePrograms(updated);
    setIsEditing(false);
    setMenuOpen(false);
  }

  function handleCancelEdit() {
    setEditTitle(program.title);
    setEditText(program.program_text);
    setIsEditing(false);
    setMenuOpen(false);
  }

  return (
    <article className="rounded-2xl border border-border bg-card px-4 py-4 shadow-sm sm:px-5 sm:py-5">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 sm:gap-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary font-mono text-xs font-semibold text-secondary-foreground">
          {String(index + 1).padStart(2, "0")}
        </span>
        {isEditing ? (
          <div className="min-w-0 space-y-2">
            <input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              maxLength={120}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
              placeholder="Program title"
            />
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              maxLength={20000}
              rows={4}
              className="w-full resize-y rounded-lg border border-input bg-background px-3 py-2 font-mono text-xs leading-5 outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
              placeholder="Program text"
            />
            <div className="flex gap-2">
              <button
                onClick={handleSaveEdit}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Save
              </button>
              <button
                onClick={handleCancelEdit}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-semibold hover:bg-accent"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="min-w-0 pt-0.5">
              <h3 className="truncate text-base font-semibold tracking-tight sm:text-lg">
                {program.title}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Added {dateFormatter.format(new Date(program.created_at))}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void copyProgram()}
                aria-label={`Copy ${program.title}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-semibold transition hover:bg-accent focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
              >
                {copyState === "copied" ? (
                  <Check className="size-3.5 text-primary" aria-hidden="true" />
                ) : (
                  <Copy className="size-3.5" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {copyState === "copied" ? "Copied" : copyState === "failed" ? "Try again" : "Copy"}
                </span>
              </button>
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((open) => !open)}
                  aria-label="More options"
                  aria-expanded={menuOpen}
                  aria-haspopup="true"
                  className="inline-flex shrink-0 items-center justify-center rounded-lg border border-border p-2 text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
                >
                  <MoreHorizontal className="size-4" aria-hidden="true" />
                </button>
                {menuOpen && (
                  <div
                    className="absolute right-0 top-full z-50 mt-1.5 min-w-[140px] rounded-lg border border-border bg-card py-1 shadow-lg"
                    role="menu"
                  >
                    <button
                      onClick={() => { setIsEditing(true); setMenuOpen(false); }}
                      className="flex w-full items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-accent"
                      role="menuitem"
                    >
                      <Edit2 className="size-4" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      onClick={handleDelete}
                      className="flex w-full items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-accent"
                      role="menuitem"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
      {isEditing ? null : (
        <pre className="mt-4 max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-muted px-4 py-3 font-mono text-xs leading-6 text-foreground/90">
          {program.program_text}
        </pre>
      )}
      {!isEditing && copyState === "failed" ? (
        <p className="mt-2 text-xs text-destructive" role="status">
          This browser could not copy the program text.
        </p>
      ) : null}
    </article>
  );
}