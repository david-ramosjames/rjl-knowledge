import { ArticleIndex } from "@/components/knowledge/article-index";
import { listPublishedTopics } from "@/lib/db/topics";
import { searchKnowledge, type KnowledgeSearchResult } from "@/lib/search";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Meetings",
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

export default async function MeetingsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const topics = query
    ? (await searchKnowledge(query, { sources: ["meeting"] }))
        .filter((item) => item.kind === "topic")
        .map(searchItem)
    : (await listPublishedTopics()).map((topic) => ({
        id: topic.id,
        kind: "topic" as const,
        title: topic.title,
        href: `/topics/${topic.slug}`,
        category: topic.category,
        summary: topic.summary,
        updatedAt: topic.lastDiscussedAt ?? topic.updatedAt,
        meta: topic.discussions[0]?.meeting?.title || "Meeting",
      }));

  return (
    <ArticleIndex
      title="Meetings"
      description="Practice knowledge from attorney meetings, other than the Big Cases and New Cases reviews."
      empty="No meeting topics yet. Add a practice-knowledge meeting from Admin."
      query={query}
      searchAction="/meetings"
      searchPlaceholder="Search meetings"
      articles={topics}
    />
  );
}
