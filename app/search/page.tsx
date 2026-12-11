import { SearchAnswer } from "@/components/search/search-answer";
import { SearchBar } from "@/components/search/search-bar";
import { KnowledgeCard } from "@/components/topics/knowledge-card";
import { DEFAULT_CATEGORIES, categoryFromSlug } from "@/lib/categories";
import { searchKnowledge } from "@/lib/search";
import { parseSearchSources, searchSourceLabel } from "@/lib/search/sources";

export const dynamic = "force-dynamic";

function resolveCategory(raw?: string) {
  if (!raw) return undefined;
  const decoded = decodeURIComponent(raw);
  return categoryFromSlug(decoded) ?? DEFAULT_CATEGORIES.find((item) => item === decoded) ?? decoded;
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; type?: string }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : "";
  const category = resolveCategory(typeof params.category === "string" ? params.category : undefined);
  const sources = parseSearchSources(typeof params.type === "string" ? params.type : undefined);
  const sourceLabel = searchSourceLabel(sources);
  const results = await searchKnowledge(query, { category, sources });

  const heading = query
    ? `Results for “${query}”`
    : category
      ? category
      : "Search the Knowledge Hub";

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <SearchBar size="md" initialQuery={query} initialSources={sources} category={category} />
      </div>

      <div className="mt-10">
        <h1 className="text-3xl font-semibold tracking-tight">{heading}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {results.length} result{results.length === 1 ? "" : "s"}
          {sourceLabel ? ` in ${sourceLabel}` : ""}
          {category ? ` · ${category}` : ""}
          {query ? " · the hub also reads inside the articles" : ""}
        </p>
      </div>

      {query ? <SearchAnswer query={query} category={category} sources={sources} /> : null}

      {results.length === 0 && !query ? (
        <p className="mt-8 rounded-xl border border-dashed border-border px-5 py-8 text-sm text-muted-foreground">
          {category || sourceLabel
            ? "No matching knowledge yet. Try a broader term, or clear a checkbox."
            : "Enter a search term, or choose a category from the homepage."}
        </p>
      ) : results.length === 0 ? null : (
        <div className="mt-8">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Matching pages
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
          {results.map((item) => (
            <KnowledgeCard
              key={`${item.kind}-${item.id}`}
              kind={item.kind}
              title={item.title}
              href={item.href}
              category={item.category}
              summary={item.summary}
              lastDiscussedAt={item.lastDiscussedAt}
              meta={item.meta}
            />
          ))}
          </div>
        </div>
      )}
    </main>
  );
}
