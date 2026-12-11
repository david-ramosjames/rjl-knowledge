import { ArticleIndex } from "@/components/knowledge/article-index";
import { listPublishedArticles } from "@/lib/db/articles";
import { searchKnowledge, type KnowledgeSearchResult } from "@/lib/search";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "New Cases",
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

export default async function NewCasesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const articles = query
    ? (await searchKnowledge(query, { category: "New Cases" }))
        .filter((item) => item.kind === "article")
        .map(searchItem)
    : (await listPublishedArticles({ category: "New Cases" })).map((article) => ({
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
      title="New Cases"
      description="New Cases Review notes: incoming matters, owners, and the next steps to get those files moving."
      empty="No New Cases notes yet. Add a New Cases Review meeting from Admin."
      query={query}
      searchAction="/new-cases"
      searchPlaceholder="Search New Cases"
      articles={articles}
    />
  );
}
