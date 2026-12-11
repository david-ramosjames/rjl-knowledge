import { ArticleIndex } from "@/components/knowledge/article-index";
import { listPublishedArticles } from "@/lib/db/articles";
import { searchKnowledge, type KnowledgeSearchResult } from "@/lib/search";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Big Cases",
};

function searchItem(item: KnowledgeSearchResult) {
  return {
    id: item.id,
    kind: item.kind,
    title: item.title,
    href: item.href,
    category: item.category,
    summary: item.summary,
    updatedAt: item.lastDiscussedAt,
    meta: item.meta,
  };
}

export default async function BigCasesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const articles = query
    ? (await searchKnowledge(query, { category: "Big Cases" }))
        .filter((item) => item.kind === "article")
        .map(searchItem)
    : (await listPublishedArticles({ category: "Big Cases" })).map((article) => ({
        id: article.id,
        kind: "article" as const,
        title: article.title,
        href: `/articles/${article.slug}`,
        category: article.category,
        summary: article.summary,
        updatedAt: article.updatedAt,
        meta: article.fileName || undefined,
      }));

  return (
    <ArticleIndex
      title="Big Cases"
      description="Monthly attorney reviews of highest-value and developing cases, kept as one note each month."
      empty="No Big Cases notes yet. Add a Big Cases meeting from Admin."
      query={query}
      searchAction="/big-cases"
      searchPlaceholder="Search Big Cases"
      articles={articles}
    />
  );
}
