import { createFileRoute } from "@tanstack/react-router";
import {
  Check,
  ChevronDown,
  Copy,
  FileText,
  FlaskConical,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  Edit2,
  Loader2,
  Upload,
  Eye,
  Download,
} from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getLabPrograms,
  addLabProgram,
  updateLabProgram,
  deleteLabProgram,
  type LabProgram,
} from "@/server-functions/lab-programs";
import {
  getLabPdfs,
  addLabPdf,
  deleteLabPdf,
  getPdfPublicUrl,
  type LabPdf,
} from "@/server-functions/lab-pdfs";
import { supabase } from "@/integrations/supabase/client";

const PAGE_SIZE = 24;
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export const Route = createFileRoute("/")(({
  head: () => ({
    meta: [
      { title: "Lab Programs — Shared Program Library" },
      { name: "description", content: "Add, browse, and copy lab programs and PDFs in one shared library." },
      { property: "og:title", content: "Lab Programs — Shared Program Library" },
      { property: "og:description", content: "Add, browse, and copy lab programs and PDFs in one shared library." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LabProgramsPage,
} as Parameters<typeof createFileRoute<"/">>[0]));

function LabProgramsPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"programs" | "pdfs">("programs");
  const [title, setTitle] = useState("");
  const [programText, setProgramText] = useState("");
  const [search, setSearch] = useState("");
  const [saved, setSaved] = useState(false);
  const [page, setPage] = useState(1);
  const [pdfTitle, setPdfTitle] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfSearch, setPdfSearch] = useState("");
  const [pdfPage, setPdfPage] = useState(1);

  const { data: programs = [], isLoading: programsLoading, error: programsError, refetch: refetchPrograms } = useQuery({
    queryKey: ["lab-programs"],
    queryFn: getLabPrograms,
  });

  const { data: pdfs = [], isLoading: pdfsLoading, error: pdfsError, refetch: refetchPdfs } = useQuery({
    queryKey: ["lab-pdfs"],
    queryFn: getLabPdfs,
  });

  const addProgramMutation = useMutation({
    mutationFn: addLabProgram,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lab-programs"] });
      setTitle("");
      setProgramText("");
      setSearch("");
      setPage(1);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
    onError: (err) => {
      console.error("Failed to add program:", err);
      alert("Failed to add program. Please try again.");
    },
  });

  const updateProgramMutation = useMutation({
    mutationFn: updateLabProgram,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lab-programs"] });
    },
    onError: (err) => {
      console.error("Failed to update program:", err);
      alert("Failed to update program. Please try again.");
    },
  });

  const deleteProgramMutation = useMutation({
    mutationFn: deleteLabProgram,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lab-programs"] });
    },
    onError: (err) => {
      console.error("Failed to delete program:", err);
      alert("Failed to delete program. Please try again.");
    },
  });

  const addPdfMutation = useMutation({
    mutationFn: async (data: { title: string; file: File }) => {
      const fileExt = data.file.name.split(".").pop()?.toLowerCase() || "pdf";
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      const filePath = `pdfs/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("lab-pdfs")
        .upload(filePath, data.file, {
          contentType: data.file.type,
          upsert: false,
        });

      if (uploadError) throw new Error(uploadError.message);

      const { data: pdfData, error: dbError } = await addLabPdf({
        title: data.title,
        file_path: filePath,
        file_size: data.file.size,
        uploaded_by: null,
      });

      if (dbError) throw new Error(dbError.message);
      return pdfData;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lab-pdfs"] });
      setPdfTitle("");
      setPdfFile(null);
      setPdfSearch("");
      setPdfPage(1);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
    onError: (err) => {
      console.error("Failed to upload PDF:", err);
      alert("Failed to upload PDF. Please try again.");
    },
  });

  const deletePdfMutation = useMutation({
    mutationFn: deleteLabPdf,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lab-pdfs"] });
    },
    onError: (err) => {
      console.error("Failed to delete PDF:", err);
      alert("Failed to delete PDF. Please try again.");
    },
  });

  const searchTerm = search.trim().toLocaleLowerCase();
  const filteredPrograms = searchTerm
    ? programs.filter((p) =>
        `${p.title}\n${p.program_text}`.toLocaleLowerCase().includes(searchTerm)
      )
    : programs;
  const visiblePrograms = filteredPrograms.slice(0, page * PAGE_SIZE);
  const hasNextPagePrograms = filteredPrograms.length > page * PAGE_SIZE;

  const pdfSearchTerm = pdfSearch.trim().toLocaleLowerCase();
  const filteredPdfs = pdfSearchTerm
    ? pdfs.filter((p) =>
        p.title.toLocaleLowerCase().includes(pdfSearchTerm)
      )
    : pdfs;
  const visiblePdfs = filteredPdfs.slice(0, pdfPage * PAGE_SIZE);
  const hasNextPagePdfs = filteredPdfs.length > pdfPage * PAGE_SIZE;

  function handleProgramSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanText = programText.trim();
    if (!cleanTitle || !cleanText) return;
    addProgramMutation.mutate({ title: cleanTitle, program_text: cleanText });
  }

  function handlePdfSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = pdfTitle.trim();
    if (!cleanTitle || !pdfFile) return;
    if (pdfFile.type !== "application/pdf") {
      alert("Only PDF files are allowed.");
      return;
    }
    addPdfMutation.mutate({ title: cleanTitle, file: pdfFile });
  }

  async function openPdf(filePath: string) {
    try {
      const { data } = await getPdfPublicUrl({ file_path: filePath });
      window.open(data, "_blank");
    } catch {
      alert("Failed to open PDF.");
    }
  }

  function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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
            Shared with everyone
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-20 pt-9 sm:px-8 sm:pt-14">
        <div className="mb-6 border-b border-border">
          <nav className="flex gap-1" role="tablist" aria-label="Content sections">
            <button
              role="tab"
              aria-selected={activeTab === "programs"}
              onClick={() => setActiveTab("programs")}
              className={`px-4 py-2 text-sm font-medium rounded-t-lg transition ${
                activeTab === "programs"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <FlaskConical className="inline size-4 mr-2" aria-hidden="true" />
              Programs
            </button>
            <button
              role="tab"
              aria-selected={activeTab === "pdfs"}
              onClick={() => setActiveTab("pdfs")}
              className={`px-4 py-2 text-sm font-medium rounded-t-lg transition ${
                activeTab === "pdfs"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <FileText className="inline size-4 mr-2" aria-hidden="true" />
              PDFs
            </button>
          </nav>
        </div>

        {activeTab === "programs" && (
          <ProgramsTab
            programs={programs}
            isLoading={programsLoading}
            error={programsError}
            refetch={refetchPrograms}
            search={search}
            setSearch={setSearch}
            page={page}
            setPage={setPage}
            title={title}
            setTitle={setTitle}
            programText={programText}
            setProgramText={setProgramText}
            saved={saved}
            addMutation={addProgramMutation}
            updateMutation={updateProgramMutation}
            deleteMutation={deleteProgramMutation}
            handleSubmit={handleProgramSubmit}
            filteredPrograms={filteredPrograms}
            visiblePrograms={visiblePrograms}
            hasNextPage={hasNextPagePrograms}
          />
        )}

        {activeTab === "pdfs" && (
          <PdfsTab
            pdfs={pdfs}
            isLoading={pdfsLoading}
            error={pdfsError}
            refetch={refetchPdfs}
            search={pdfSearch}
            setSearch={setPdfSearch}
            page={pdfPage}
            setPage={setPdfPage}
            pdfTitle={pdfTitle}
            setPdfTitle={setPdfTitle}
            pdfFile={pdfFile}
            setPdfFile={setPdfFile}
            saved={saved}
            addMutation={addPdfMutation}
            deleteMutation={deletePdfMutation}
            handleSubmit={handlePdfSubmit}
            filteredPdfs={filteredPdfs}
            visiblePdfs={visiblePdfs}
            hasNextPage={hasNextPagePdfs}
            openPdf={openPdf}
            formatFileSize={formatFileSize}
          />
        )}
      </main>
    </div>
  );
}

function ProgramsTab({
  programs,
  isLoading,
  error,
  refetch,
  search,
  setSearch,
  page,
  setPage,
  title,
  setTitle,
  programText,
  setProgramText,
  saved,
  addMutation,
  updateMutation,
  deleteMutation,
  handleSubmit,
  filteredPrograms,
  visiblePrograms,
  hasNextPage,
}: {
  programs: LabProgram[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
  search: string;
  setSearch: (v: string) => void;
  page: number;
  setPage: (v: number) => void;
  title: string;
  setTitle: (v: string) => void;
  programText: string;
  setProgramText: (v: string) => void;
  saved: boolean;
  addMutation: ReturnType<typeof useMutation>;
  updateMutation: ReturnType<typeof useMutation>;
  deleteMutation: ReturnType<typeof useMutation>;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  filteredPrograms: LabProgram[];
  visiblePrograms: LabProgram[];
  hasNextPage: boolean;
}) {
  const searchTerm = search.trim().toLocaleLowerCase();

  return (
    <>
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
              Shared with all users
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
              Saved and shared with everyone.
            </p>
          ) : null}

          <button
            type="submit"
            disabled={!title.trim() || !programText.trim() || addMutation.isPending}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {addMutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Adding...
              </>
            ) : (
              <>
                Add to collection
                <Plus className="size-4" aria-hidden="true" />
              </>
            )}
          </button>
          <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
            Shared with all visitors to this site.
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
                {isLoading ? (
                  "Loading..."
                ) : searchTerm ? (
                  `${filteredPrograms.length} matching ${filteredPrograms.length === 1 ? "program" : "programs"}`
                ) : (
                  `${programs.length} ${programs.length === 1 ? "program" : "programs"}`
                )}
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

        {isLoading ? (
          <div className="mt-6 space-y-3" aria-live="polite">
            {[...Array(5)].map((_, i) => (
              <article key={i} className="rounded-2xl border border-border bg-card px-4 py-4 shadow-sm animate-pulse">
                <div className="h-5 bg-muted rounded w-1/4 mb-4" />
                <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                <div className="h-4 bg-muted rounded w-1/2 mb-4" />
                <div className="h-40 bg-muted rounded" />
              </article>
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 rounded-2xl border border-destructive bg-destructive/10 px-6 py-4 text-center">
            <p className="text-destructive">Failed to load programs. Please refresh the page.</p>
            <button
              onClick={refetch}
              className="mt-2 inline-flex items-center gap-2 rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-3" aria-live="polite">
            {visiblePrograms.length ? (
              visiblePrograms.map((program, index) => (
                <ProgramCard
                  key={program.id}
                  program={program}
                  index={index}
                  updateMutation={updateMutation}
                  deleteMutation={deleteMutation}
                />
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
        )}

        {hasNextPage && !isLoading && (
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
    </>
  );
}

function PdfsTab({
  pdfs,
  isLoading,
  error,
  refetch,
  search,
  setSearch,
  page,
  setPage,
  pdfTitle,
  setPdfTitle,
  pdfFile,
  setPdfFile,
  saved,
  addMutation,
  deleteMutation,
  handleSubmit,
  filteredPdfs,
  visiblePdfs,
  hasNextPage,
  openPdf,
  formatFileSize,
}: {
  pdfs: LabPdf[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
  search: string;
  setSearch: (v: string) => void;
  page: number;
  setPage: (v: number) => void;
  pdfTitle: string;
  setPdfTitle: (v: string) => void;
  pdfFile: File | null;
  setPdfFile: (v: File | null) => void;
  saved: boolean;
  addMutation: ReturnType<typeof useMutation>;
  deleteMutation: ReturnType<typeof useMutation>;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  filteredPdfs: LabPdf[];
  visiblePdfs: LabPdf[];
  hasNextPage: boolean;
  openPdf: (filePath: string) => Promise<void>;
  formatFileSize: (bytes: number) => string;
}) {
  const pdfSearchTerm = search.trim().toLocaleLowerCase();

  return (
    <>
      <section className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(21rem,0.82fr)] lg:gap-14">
        <div className="max-w-2xl pb-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground">
            <FileText className="size-3.5" aria-hidden="true" />
            PDF documents
          </div>
          <h1 className="mt-6 max-w-xl text-pretty text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
            Reference materials,
            <br />
            <span className="text-primary">easy to review.</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg">
            Upload PDF guides, datasheets, or lab manuals. Everyone can view and download them
            directly in the browser — no editing, just clean reference material.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <span className="grid size-6 place-items-center rounded-full bg-primary text-[0.65rem] font-bold text-primary-foreground">
                01
              </span>
              Upload a PDF with a title
            </span>
            <span className="hidden h-4 w-px bg-border sm:block" aria-hidden="true" />
            <span className="inline-flex items-center gap-2">
              <span className="grid size-6 place-items-center rounded-full bg-accent text-[0.65rem] font-bold text-accent-foreground">
                02
              </span>
              View or download instantly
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
              <h2 className="mt-2 text-xl font-semibold tracking-tight">Upload a PDF</h2>
            </div>
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Upload className="size-5" aria-hidden="true" />
            </span>
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <label htmlFor="pdf-title" className="mb-2 block text-sm font-medium">
                PDF title
              </label>
              <input
                id="pdf-title"
                name="title"
                required
                maxLength={120}
                value={pdfTitle}
                onChange={(e) => { setPdfTitle(e.target.value); setSaved(false); }}
                placeholder="e.g. STM32 Reference Manual"
                className="w-full rounded-lg border border-input bg-background px-3.5 py-3 text-sm outline-hidden transition focus-visible:ring-3 focus-visible:ring-ring/40"
              />
              <div className="mt-1.5 text-right text-xs text-muted-foreground">{pdfTitle.length}/120</div>
            </div>

            <div>
              <label htmlFor="pdf-file" className="mb-2 block text-sm font-medium">
                PDF file
              </label>
              <input
                id="pdf-file"
                type="file"
                accept=".pdf"
                required
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    if (file.type !== "application/pdf") {
                      alert("Only PDF files are allowed.");
                      e.target.value = "";
                      return;
                    }
                    if (file.size > 50 * 1024 * 1024) {
                      alert("File size must be less than 50 MB.");
                      e.target.value = "";
                      return;
                    }
                    setPdfFile(file);
                    setSaved(false);
                  }
                }}
                className="w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
              />
              {pdfFile && (
                <p className="mt-2 text-sm text-muted-foreground flex items-center gap-2">
                  <FileText className="size-4" aria-hidden="true" />
                  {pdfFile.name} ({formatFileSize(pdfFile.size)})
                </p>
              )}
            </div>
          </div>

          {saved ? (
            <p className="mt-4 text-sm font-medium text-primary" role="status">
              Uploaded and shared with everyone.
            </p>
          ) : null}

          <button
            type="submit"
            disabled={!pdfTitle.trim() || !pdfFile || addMutation.isPending}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {addMutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="size-4" aria-hidden="true" />
                Upload PDF
              </>
            )}
          </button>
          <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
            PDF files only, max 50 MB. Read-only for all visitors.
          </p>
        </form>
      </section>

      <section className="mt-14 border-t border-border pt-8 sm:mt-16 sm:pt-10">
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(15rem,21rem)] md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              The library
            </p>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="text-3xl font-semibold tracking-[-0.04em]">Browse PDFs</h2>
              <span className="text-sm text-muted-foreground">
                {isLoading ? (
                  "Loading..."
                ) : pdfSearchTerm ? (
                  `${filteredPdfs.length} matching ${filteredPdfs.length === 1 ? "PDF" : "PDFs"}`
                ) : (
                  `${pdfs.length} ${pdfs.length === 1 ? "PDF" : "PDFs"}`
                )}
              </span>
            </div>
          </div>
          <label className="relative block">
            <span className="sr-only">Search PDFs</span>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search PDFs"
              className="w-full rounded-lg border border-input bg-card py-3 pl-10 pr-3.5 text-sm outline-hidden transition focus-visible:ring-3 focus-visible:ring-ring/40"
            />
          </label>
        </div>

        {isLoading ? (
          <div className="mt-6 space-y-3" aria-live="polite">
            {[...Array(5)].map((_, i) => (
              <article key={i} className="rounded-2xl border border-border bg-card px-4 py-4 shadow-sm animate-pulse">
                <div className="h-5 bg-muted rounded w-1/4 mb-4" />
                <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                <div className="h-4 bg-muted rounded w-1/2 mb-4" />
                <div className="h-40 bg-muted rounded" />
              </article>
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 rounded-2xl border border-destructive bg-destructive/10 px-6 py-4 text-center">
            <p className="text-destructive">Failed to load PDFs. Please refresh the page.</p>
            <button
              onClick={refetch}
              className="mt-2 inline-flex items-center gap-2 rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-3" aria-live="polite">
            {visiblePdfs.length ? (
              visiblePdfs.map((pdf, index) => (
                <PdfCard
                  key={pdf.id}
                  pdf={pdf}
                  index={index}
                  deleteMutation={deleteMutation}
                  openPdf={openPdf}
                  formatFileSize={formatFileSize}
                />
              ))
            ) : pdfSearchTerm ? (
              <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
                <Search className="mx-auto size-5 text-muted-foreground" aria-hidden="true" />
                <h3 className="mt-3 font-semibold">No matches yet</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try another search, or upload a PDF to the library.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
                <FileText className="mx-auto size-6 text-primary" aria-hidden="true" />
                <h3 className="mt-3 font-semibold">The PDF library is ready</h3>
                <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
                  There are no PDFs here yet. Upload the first one above and it will appear in this list.
                </p>
              </div>
            )}
          </div>
        )}

        {hasNextPage && !isLoading && (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium transition hover:bg-accent"
            >
              Load more PDFs
              <ChevronDown className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>
    </>
  );
}

function ProgramCard({
  program,
  index,
  updateMutation,
  deleteMutation,
}: {
  program: LabProgram;
  index: number;
  updateMutation: ReturnType<typeof useMutation<LabProgram, Error, { id: string; title: string; program_text: string }>>;
  deleteMutation: ReturnType<typeof useMutation<{ success: boolean }, Error, { id: string }>>;
}) {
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
    deleteMutation.mutate({ id: program.id });
    setMenuOpen(false);
  }

  function handleSaveEdit() {
    const cleanTitle = editTitle.trim();
    const cleanText = editText.trim();
    if (!cleanTitle || !cleanText) return;
    updateMutation.mutate({ id: program.id, title: cleanTitle, program_text: cleanText });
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
                disabled={updateMutation.isPending}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                {updateMutation.isPending ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  "Save"
                )}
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
                      disabled={deleteMutation.isPending}
                      className="flex w-full items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-accent disabled:opacity-50"
                      role="menuitem"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      {deleteMutation.isPending ? "Deleting..." : "Delete"}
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

function PdfCard({
  pdf,
  index,
  deleteMutation,
  openPdf,
  formatFileSize,
}: {
  pdf: LabPdf;
  index: number;
  deleteMutation: ReturnType<typeof useMutation<{ success: boolean }, Error, { id: string; file_path: string }>>;
  openPdf: (filePath: string) => Promise<void>;
  formatFileSize: (bytes: number) => string;
}) {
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

  function handleDelete() {
    if (!confirm("Delete this PDF?")) return;
    deleteMutation.mutate({ id: pdf.id, file_path: pdf.file_path });
    setMenuOpen(false);
  }

  return (
    <article className="rounded-2xl border border-border bg-card px-4 py-4 shadow-sm sm:px-5 sm:py-5">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 sm:gap-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary font-mono text-xs font-semibold text-secondary-foreground">
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="min-w-0 pt-0.5">
          <div className="flex items-center gap-2">
            <FileText className="size-5 text-red-500" aria-hidden="true" />
            <h3 className="truncate text-base font-semibold tracking-tight sm:text-lg">
              {pdf.title}
            </h3>
          </div>
          <p className="mt-1 text-xs text-muted-foreground flex items-center gap-1">
            <span>Added {dateFormatter.format(new Date(pdf.created_at))}</span>
            <span>•</span>
            <span>{formatFileSize(pdf.file_size)}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openPdf(pdf.file_path)}
            aria-label={`View ${pdf.title}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
          >
            <Eye className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">View</span>
          </button>
          <button
            type="button"
            onClick={() => openPdf(pdf.file_path)}
            aria-label={`Download ${pdf.title}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-semibold transition hover:bg-accent focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
          >
            <Download className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Download</span>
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
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-accent disabled:opacity-50"
                  role="menuitem"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  {deleteMutation.isPending ? "Deleting..." : "Delete"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}