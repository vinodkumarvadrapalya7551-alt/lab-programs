import { r as __toESM } from "../_runtime.mjs";
import { n as require_react, t as require_jsx_runtime } from "../_libs/react.mjs";
import { c as useRouter, n as Outlet } from "../_libs/@tanstack/react-router~server-C0d3bCDN~router-fLyoaG3r+[...].mjs";
import { a as createRootRouteWithContext, i as createFileRoute, n as HeadContent, o as Link, r as createRouter, t as Scripts } from "../_libs/@tanstack/react-router~router-fLyoaG3r+[...].mjs";
import { t as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { a as ChevronDown, i as Copy, n as Plus, o as Check, r as FlaskConical, t as Search } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-fLyoaG3r.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-CwFoEeir.css";
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
	const stack = error instanceof Error ? error.stack : void 0;
	window.__lovableReportRuntimeError?.({
		message: describeThrown(error),
		...stack !== void 0 && { stack },
		filename: window.location.pathname
	});
}
var MAX_SERIALIZED_LENGTH = 2e3;
function describeThrown(error) {
	if (error instanceof Response) return `Response ${error.status}${error.url ? ` at ${error.url}` : ""}`;
	if (error instanceof Error) return error.message;
	if (typeof error === "string") return error;
	const { message } = error ?? {};
	if (typeof message === "string" && message.length > 0) return message;
	try {
		return JSON.stringify(error)?.slice(0, MAX_SERIALIZED_LENGTH) ?? String(error);
	} catch {
		return String(error);
	}
}
if (typeof window !== "undefined" && "serviceWorker" in navigator) window.addEventListener("load", () => {
	navigator.serviceWorker.register("/sw.js").catch(() => {});
});
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-7xl font-bold text-foreground",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Page not found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "The page you're looking for doesn't exist or has been moved."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Go home"
					})
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "This page didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Something went wrong on our end. You can try refreshing or head back home."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							router.invalidate();
							reset();
						},
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
						children: "Go home"
					})]
				})
			]
		})
	});
}
var Route$1 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "Lab Programs" },
			{
				name: "description",
				content: "A shared notebook for adding and browsing lab programs."
			},
			{
				name: "author",
				content: "Lovable"
			},
			{
				property: "og:title",
				content: "Lab Programs"
			},
			{
				property: "og:description",
				content: "A shared notebook for adding and browsing lab programs."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "twitter:site",
				content: "@Lovable"
			}
		],
		links: [
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "icon",
				href: "/favicon.ico",
				type: "image/x-icon"
			},
			{
				rel: "manifest",
				href: "/manifest.json"
			}
		]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$1.useRouteContext();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
	});
}
var STORAGE_KEY = "lab_programs";
var PAGE_SIZE = 24;
var dateFormatter = new Intl.DateTimeFormat("en-US", {
	month: "short",
	day: "numeric",
	year: "numeric",
	timeZone: "UTC"
});
function loadPrograms() {
	try {
		return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
	} catch {
		return [];
	}
}
function savePrograms(programs) {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(programs));
}
var Route = createFileRoute("/")({
	head: () => ({ meta: [
		{ title: "Lab Programs — Shared Program Library" },
		{
			name: "description",
			content: "Add, browse, and copy lab programs in one shared library."
		},
		{
			property: "og:title",
			content: "Lab Programs — Shared Program Library"
		},
		{
			property: "og:description",
			content: "Add, browse, and copy lab programs in one shared library."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: LabProgramsPage
});
function LabProgramsPage() {
	const [programs, setPrograms] = (0, import_react.useState)(loadPrograms);
	const [title, setTitle] = (0, import_react.useState)("");
	const [programText, setProgramText] = (0, import_react.useState)("");
	const [search, setSearch] = (0, import_react.useState)("");
	const [saved, setSaved] = (0, import_react.useState)(false);
	const [page, setPage] = (0, import_react.useState)(1);
	const searchTerm = search.trim().toLocaleLowerCase();
	const filtered = searchTerm ? programs.filter((p) => `${p.title}\n${p.program_text}`.toLocaleLowerCase().includes(searchTerm)) : programs;
	const visiblePrograms = filtered.slice(0, page * PAGE_SIZE);
	const hasNextPage = filtered.length > page * PAGE_SIZE;
	function handleSubmit(event) {
		event.preventDefault();
		const cleanTitle = title.trim();
		const cleanText = programText.trim();
		if (!cleanTitle || !cleanText) return;
		const updated = [{
			id: crypto.randomUUID(),
			title: cleanTitle,
			program_text: cleanText,
			created_at: (/* @__PURE__ */ new Date()).toISOString()
		}, ...programs];
		savePrograms(updated);
		setPrograms(updated);
		setTitle("");
		setProgramText("");
		setSearch("");
		setPage(1);
		setSaved(true);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
			className: "border-b border-border/80",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-primary",
						children: "Shared lab notebook"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 truncate text-sm font-semibold tracking-tight",
						children: "Lab Programs"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "hidden items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-xs font-medium text-muted-foreground sm:flex",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "size-2 rounded-full bg-primary",
						"aria-hidden": "true"
					}), "Works offline"]
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto max-w-7xl px-5 pb-20 pt-9 sm:px-8 sm:pt-14",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid items-start gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(21rem,0.82fr)] lg:gap-14",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-2xl pb-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlaskConical, {
								className: "size-3.5",
								"aria-hidden": "true"
							}), "A local collection"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "mt-6 max-w-xl text-pretty text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-7xl",
							children: [
								"Lab work,",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-primary",
									children: "kept together."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-6 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg",
							children: "Add a program once. Browse the collection, find what you need, and copy the text whenever it is time to get to work."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "grid size-6 place-items-center rounded-full bg-primary text-[0.65rem] font-bold text-primary-foreground",
										children: "01"
									}), "Add a title and program"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden h-4 w-px bg-border sm:block",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "grid size-6 place-items-center rounded-full bg-accent text-[0.65rem] font-bold text-accent-foreground",
										children: "02"
									}), "Saved locally on your device"]
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSubmit,
					className: "rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground",
								children: "Contribute"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-2 text-xl font-semibold tracking-tight",
								children: "Add a program"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
									className: "size-5",
									"aria-hidden": "true"
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "program-title",
									className: "mb-2 block text-sm font-medium",
									children: "Program title"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "program-title",
									name: "title",
									required: true,
									maxLength: 120,
									value: title,
									onChange: (e) => {
										setTitle(e.target.value);
										setSaved(false);
									},
									placeholder: "e.g. Binary search tree traversal",
									className: "w-full rounded-lg border border-input bg-background px-3.5 py-3 text-sm outline-hidden transition focus-visible:ring-3 focus-visible:ring-ring/40"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-1.5 text-right text-xs text-muted-foreground",
									children: [title.length, "/120"]
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "program-text",
									className: "mb-2 block text-sm font-medium",
									children: "Program text"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									id: "program-text",
									name: "programText",
									required: true,
									maxLength: 2e4,
									value: programText,
									onChange: (e) => {
										setProgramText(e.target.value);
										setSaved(false);
									},
									placeholder: "Paste or write the lab program here…\n\nYour line breaks will be kept.",
									spellCheck: false,
									className: "min-h-48 w-full resize-y rounded-lg border border-input bg-background px-3.5 py-3 font-mono text-[0.78rem] leading-6 outline-hidden transition placeholder:font-sans placeholder:text-sm placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/40"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-1.5 flex items-center justify-between gap-3 text-xs text-muted-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Line breaks are preserved" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [programText.length, "/20,000"] })]
								})
							] })]
						}),
						saved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 text-sm font-medium text-primary",
							role: "status",
							children: "Saved to your device."
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							disabled: !title.trim() || !programText.trim(),
							className: "mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
							children: ["Add to collection", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
								className: "size-4",
								"aria-hidden": "true"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-center text-xs leading-5 text-muted-foreground",
							children: "Stored locally in your browser."
						})
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-14 border-t border-border pt-8 sm:mt-16 sm:pt-10",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(15rem,21rem)] md:items-end",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-[0.18em] text-primary",
							children: "The collection"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-3xl font-semibold tracking-[-0.04em]",
								children: "Browse programs"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm text-muted-foreground",
								children: searchTerm ? `${filtered.length} matching ${filtered.length === 1 ? "program" : "programs"}` : `${programs.length} ${programs.length === 1 ? "program" : "programs"}`
							})]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "relative block",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "sr-only",
									children: "Search programs"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
									className: "pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "search",
									value: search,
									onChange: (e) => {
										setSearch(e.target.value);
										setPage(1);
									},
									placeholder: "Search programs",
									className: "w-full rounded-lg border border-input bg-card py-3 pl-10 pr-3.5 text-sm outline-hidden transition focus-visible:ring-3 focus-visible:ring-ring/40"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6 space-y-3",
						"aria-live": "polite",
						children: visiblePrograms.length ? visiblePrograms.map((program, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgramCard, {
							program,
							index
						}, program.id)) : searchTerm ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
									className: "mx-auto size-5 text-muted-foreground",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-3 font-semibold",
									children: "No matches yet"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-muted-foreground",
									children: "Try another search, or add this program to the collection."
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlaskConical, {
									className: "mx-auto size-6 text-primary",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-3 font-semibold",
									children: "The notebook is ready"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mx-auto mt-1 max-w-sm text-sm leading-6 text-muted-foreground",
									children: "There are no programs here yet. Add the first one above and it will appear in this list."
								})
							]
						})
					}),
					hasNextPage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6 flex justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setPage((p) => p + 1),
							className: "inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium transition hover:bg-accent",
							children: ["Load more programs", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
								className: "size-4",
								"aria-hidden": "true"
							})]
						})
					}) : null
				]
			})]
		})]
	});
}
function ProgramCard({ program, index }) {
	const [copyState, setCopyState] = (0, import_react.useState)("idle");
	async function copyProgram() {
		try {
			await navigator.clipboard.writeText(program.program_text);
			setCopyState("copied");
		} catch {
			setCopyState("failed");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "rounded-2xl border border-border bg-card px-4 py-4 shadow-sm sm:px-5 sm:py-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 sm:gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid size-9 shrink-0 place-items-center rounded-lg bg-secondary font-mono text-xs font-semibold text-secondary-foreground",
						children: String(index + 1).padStart(2, "0")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 pt-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "truncate text-base font-semibold tracking-tight sm:text-lg",
							children: program.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: ["Added ", dateFormatter.format(new Date(program.created_at))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => void copyProgram(),
						"aria-label": `Copy ${program.title}`,
						className: "inline-flex shrink-0 items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-semibold transition hover:bg-accent focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40",
						children: [copyState === "copied" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
							className: "size-3.5 text-primary",
							"aria-hidden": "true"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {
							className: "size-3.5",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden sm:inline",
							children: copyState === "copied" ? "Copied" : copyState === "failed" ? "Try again" : "Copy"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
				className: "mt-4 max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-muted px-4 py-3 font-mono text-xs leading-6 text-foreground/90",
				children: program.program_text
			}),
			copyState === "failed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs text-destructive",
				role: "status",
				children: "This browser could not copy the program text."
			}) : null
		]
	});
}
var rootRouteChildren = { IndexRoute: Route.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$1
}) };
var routeTree = Route$1._addFileChildren(rootRouteChildren)._addFileTypes();
var getRouter = () => {
	const queryClient = new QueryClient();
	return createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
//#endregion
export { getRouter };
