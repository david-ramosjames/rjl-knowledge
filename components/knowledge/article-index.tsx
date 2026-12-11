import { KnowledgeCard } from "@/components/topics/knowledge-card";
import { SectionSearch } from "@/components/knowledge/section-search";
import type { KnowledgeKind } from "@/lib/search";

export function ArticleIndex({
  title,
  description,
  empty,
  query = "",
  searchAction,
  searchPlaceholder,
  articles,
}: {
  title: string;
  description: string;
  empty: string;
  query?: string;
  searchAction: string;
  searchPlaceholder: string;
  articles: {
    id: string;
    kind?: KnowledgeKind;
    title: string;
    href: string;
    category: string;
    summary: string;
    updatedAt: Date | null;
    meta?: string;
  }[];
}) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{description}</p>
      <SectionSearch action={searchAction} query={query} placeholder={searchPlaceholder} />
      {query ? (
        <p className="mt-4 text-sm text-muted-foreground">
          {articles.length} result{articles.length === 1 ? "" : "s"} for “{query}”
        </p>
      ) : null}

      {articles.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-border px-5 py-8 text-sm text-muted-foreground">
          {query ? `Nothing in ${title} matches that search.` : empty}
        </p>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <KnowledgeCard
              key={article.id}
              kind={article.kind ?? "article"}
              title={article.title}
              href={article.href}
              category={article.category}
              summary={article.summary}
              lastDiscussedAt={article.updatedAt}
              meta={article.meta}
            />
          ))}
        </div>
      )}
    </main>
  );
}
