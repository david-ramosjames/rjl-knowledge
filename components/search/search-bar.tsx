"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { SEARCH_SOURCES, type SearchSource } from "@/lib/search/sources";
import { cn } from "@/lib/utils";

export function SearchBar({
  size = "lg",
  initialQuery = "",
  initialSources = [],
  category,
  autoFocus = false,
}: {
  size?: "lg" | "md";
  initialQuery?: string;
  initialSources?: SearchSource[];
  category?: string;
  autoFocus?: boolean;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [sources, setSources] = useState<SearchSource[]>(initialSources);

  function hrefFor(nextQuery: string, nextSources: SearchSource[]) {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    const q = nextQuery.trim();
    if (q) params.set("q", q);
    if (nextSources.length > 0) params.set("type", nextSources.join(","));
    const search = params.toString();
    return search ? `/search?${search}` : "/search";
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    router.push(hrefFor(query, sources));
  }

  function toggleSource(source: SearchSource) {
    const next = sources.includes(source)
      ? sources.filter((item) => item !== source)
      : [...sources, source];
    setSources(next);
    if (query.trim() || category) router.push(hrefFor(query, next));
  }

  return (
    <form onSubmit={onSubmit} className="w-full">
      <label className="sr-only" htmlFor="knowledge-search">
        Search knowledge
      </label>
      <div
        className={cn(
          "flex items-center gap-3 rounded-2xl border border-border bg-white shadow-[0_8px_30px_rgba(28,25,23,0.04)] focus-within:ring-2 focus-within:ring-ring",
          size === "lg" ? "h-16 px-5" : "h-12 px-4 rounded-xl",
        )}
      >
        <Search className="size-5 text-muted-foreground" />
        <input
          id="knowledge-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoFocus={autoFocus}
          placeholder="Ask a question, or search a form, process, or name…"
          className={cn(
            "h-full w-full bg-transparent text-foreground outline-none placeholder:text-muted-foreground",
            size === "lg" ? "text-lg" : "text-sm",
          )}
        />
        <button
          type="submit"
          className="hidden rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 sm:inline-flex"
        >
          Search
        </button>
      </div>
      <fieldset className="mt-3 flex flex-wrap justify-center gap-2">
        <legend className="sr-only">Limit results to</legend>
        {SEARCH_SOURCES.map((source) => {
          const checked = sources.includes(source.id);
          return (
            <label
              key={source.id}
              className={cn(
                "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm",
                checked
                  ? "border-primary bg-white text-primary"
                  : "border-border bg-white text-muted-foreground hover:text-foreground",
              )}
            >
              <input
                type="checkbox"
                className="size-3.5 accent-current"
                checked={checked}
                onChange={() => toggleSource(source.id)}
              />
              {source.label}
            </label>
          );
        })}
      </fieldset>
    </form>
  );
}
