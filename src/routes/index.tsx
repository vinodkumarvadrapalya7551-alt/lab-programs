import {
  infiniteQueryOptions,
  useMutation,
  useQueryClient,
  useSuspenseInfiniteQuery,
} from "@tanstack/react-query";
import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import { Check, ChevronDown, Copy, FlaskConical, Plus, Search } from "lucide-react";
import { useState } from "react";

import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

type LabProgram = Tables<"lab_programs">;

const PAGE_SIZE = 24;
const PROGRAMS_QUERY_KEY = ["lab-programs"] as const;
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const programsQueryOptions = infiniteQueryOptions({
  queryKey: PROGRAMS_QUERY_KEY,
  initialPageParam: 0,
  queryFn: async ({ pageParam }) => {
    const start = pageParam * PAGE_SIZE;
    const { data, error } = await supabase
      .from("lab_programs")
      .select("id, title, program_text, created_at")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(start, start + PAGE_SIZE - 1);

    if (error) throw error;
    return data;
  },
  getNextPageParam: (lastPage, pages) =>
    lastPage.length === PAGE_SIZE ? pages.length : undefined,
});

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureInfiniteQueryData(programsQueryOptions),
  head: () => ({
    meta: [
      { title: "Lab Programs — Shared Program Library" },
      {
        name: "description",
        content: "Add, browse, and copy lab programs in one shared library.",
      },
      { property: "og:title", content: "Lab Programs — Shared Program Library" },
      {
        property: "og:description",
        content: "Add, browse, and copy lab programs in one shared library.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LabProgramsPage,
  errorComponent: ProgramsError,
  notFoundComponent: ProgramsNotFound,
});

function LabProgramsPage() {
  const queryClient = useQueryClient();
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useSuspenseInfiniteQuery(programsQueryOptions);
  const [title, setTitle] = useState("");
  const [programText, setProgramText] = useState("");
  const [search, setSearch] = useState("");
  const [saved, setSaved] = useState(false);
  const programs = data.pages.flat();
  const searchTerm = search.trim().toLocaleLowerCase();
  const visiblePrograms = searchTerm
    ? programs.filter((program) =>
        `${program.title}\n${program.program_text}`.toLocaleLowerCase().includes(searchTerm),
      )
    : programs;

  const saveProgram = useMutation({
    mutationFn: async (newProgram: { title: string; programText: string }) => {
      const { data: insertedProgram, error } = await supabase
        .from("lab_programs")
        .insert({ title: newProgram.title, program_text: newProgram.programText })
        .select("id, title, program_text, created_at")
        .single();

      if (error) throw error;
      return insertedProgram;
    },
    onSuccess: () => {
      setTitle("");
      setProgramText("");
      setSearch("");
      setSaved(true);
      void queryClient.invalidateQueries({ queryKey: PROGRAMS_QUERY_KEY });
    },
  });

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanProgramText = programText.trim();
    if (!cleanTitle || !cleanProgramText || saveProgram.isPending) return;
    saveProgram.mutate({ title: cleanTitle, programText: cleanProgramText });
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <div className="min-w-0">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-primary">
              Shared lab notebook
            </p>
            <p className="mt-1 truncate text-sm font-semibold tracking-tight">Lab Programs</p>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-xs font-medium text-muted-foreground sm:flex">
            <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
            Open to everyone
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-20 pt-9 sm:px-8 sm:pt-14">
        <section className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(21rem,0.82fr)] lg:gap-14">
          <div className="max-w-2xl pb-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground">
              <FlaskConical className="size-3.5" aria-hidden="true" />
              A shared collection
            </div>
            <h1 className="mt-6 max-w-xl text-pretty text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
              Lab work,
              <br />
              <span className="text-primary">kept together.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg">
              Add a program once. Browse the collection, find what you need, and copy the text
              whenever it is time to get to work.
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
                Everyone can browse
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
                  onChange={(event) => {
                    setTitle(event.target.value);
                    setSaved(false);
                  }}
                  placeholder="e.g. Binary search tree traversal"
                  className="w-full rounded-lg border border-input bg-background px-3.5 py-3 text-sm outline-hidden transition focus-visible:ring-3 focus-visible:ring-ring/40"
                />
                <div className="mt-1.5 text-right text-xs text-muted-foreground">
                  {title.length}/120
                </div>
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
                  onChange={(event) => {
                    setProgramText(event.target.value);
                    setSaved(false);
                  }}
                  placeholder={'Paste or write the lab program here…\n\nYour line breaks will be kept.'}
                  spellCheck={false}
                  className="min-h-48 w-full resize-y rounded-lg border border-input bg-background px-3.5 py-3 font-mono text-[0.78rem] leading-6 outline-hidden transition placeholder:font-sans placeholder:text-sm placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/40"
                />
                <div className="mt-1.5 flex items-center justify-between gap-3 text-xs text-muted-foreground">
                  <span>Line breaks are preserved</span>
                  <span>{programText.length}/20,000</span>
                </div>
              </div>
            </div>

            {saveProgram.error ? (
              <p className="mt-4 rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive" role="alert">
                This program could not be saved. Please try again.
              </p>
            ) : null}
            {saved ? (
              <p className="mt-4 text-sm font-medium text-primary" role="status">
                Added to the shared list.
              </p>
            ) : null}

            <button
              type="submit"
              disabled={!title.trim() || !programText.trim() || saveProgram.isPending}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saveProgram.isPending ? "Adding program…" : "Add to collection"}
              {!saveProgram.isPending ? <Plus className="size-4" aria-hidden="true" /> : null}
            </button>
            <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
              Shared with everyone who uses this collection.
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
                    ? `${visiblePrograms.length} matching ${visiblePrograms.length === 1 ? "program" : "programs"}`
                    : `${programs.length} recent ${programs.length === 1 ? "program" : "programs"}`}
                </span>
              </div>
            </div>
            <label className="relative block">
              <span className="sr-only">Search loaded programs</span>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search loaded programs"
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
                  There are no programs here yet. Add the first one above and it will appear in this
                  shared list.
                </p>
              </div>
            )}
          </div>

          {hasNextPage ? (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => void fetchNextPage()}
                disabled={isFetchingNextPage}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium transition hover:bg-accent disabled:opacity-60"
              >
                {isFetchingNextPage ? "Loading…" : "Load more programs"}
                <ChevronDown className="size-4" aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
}

function ProgramCard({ program, index }: { program: LabProgram; index: number }) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  async function copyProgram() {
    try {
      await navigator.clipboard.writeText(program.program_text);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <article className="rounded-2xl border border-border bg-card px-4 py-4 shadow-sm sm:px-5 sm:py-5">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 sm:gap-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary font-mono text-xs font-semibold text-secondary-foreground">
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="min-w-0 pt-0.5">
          <h3 className="truncate text-base font-semibold tracking-tight sm:text-lg">
            {program.title}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Added {dateFormatter.format(new Date(program.created_at))}
          </p>
        </div>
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
      </div>
      <pre className="mt-4 max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-muted px-4 py-3 font-mono text-xs leading-6 text-foreground/90">
        {program.program_text}
      </pre>
      {copyState === "failed" ? (
        <p className="mt-2 text-xs text-destructive" role="status">
          This browser could not copy the program text.
        </p>
      ) : null}
    </article>
  );
}

function ProgramsError({ error, reset }: ErrorComponentProps) {
  return (
    <div className="grid min-h-screen place-items-center bg-background px-5 py-12 text-center">
      <div className="max-w-md">
        <h1 className="text-2xl font-semibold">The program list could not load</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {error instanceof Error ? error.message : "Please try again in a moment."}
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

function ProgramsNotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-background px-5 py-12 text-center">
      <div>
        <h1 className="text-2xl font-semibold">Program not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">Return to the shared lab notebook.</p>
      </div>
    </div>
  );
}