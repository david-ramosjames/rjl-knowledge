import { ArticleIndex } from "@/components/knowledge/article-index";
import { listPublishedArticles } from "@/lib/db/articles";
import { searchKnowledge, type KnowledgeSearchResult } from "@/lib/search";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Documents",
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

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const articles = query
    ? (await searchKnowledge(query, { sources: ["document"] })).map(searchItem)
    : (await listPublishedArticles({ excludeCategories: ["Big Cases", "New Cases"] })).map((article) => ({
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
      title="Documents"
      description="Guides, naming conventions, and other firm documents."
      empty="No documents published yet."
      query={query}
      searchAction="/documents"
      searchPlaceholder="Search documents"
      articles={articles}
    />
  );
}
