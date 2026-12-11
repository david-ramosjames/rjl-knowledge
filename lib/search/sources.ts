export const SEARCH_SOURCES = [
  { id: "document", label: "Documents" },
  { id: "video", label: "Videos" },
  { id: "meeting", label: "Meetings" },
] as const;

export type SearchSource = (typeof SEARCH_SOURCES)[number]["id"];

const SOURCE_IDS = new Set<SearchSource>(SEARCH_SOURCES.map((source) => source.id));

export function parseSearchSources(raw?: string | string[] | null): SearchSource[] {
  const parts = Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(",") : [];
  const selected = new Set<SearchSource>();
  for (const part of parts) {
    const value = part.trim().toLowerCase();
    const id = value.endsWith("s") ? value.slice(0, -1) : value;
    if (SOURCE_IDS.has(id as SearchSource)) selected.add(id as SearchSource);
  }
  return SEARCH_SOURCES.map((source) => source.id).filter((id) => selected.has(id));
}

export function matchesSearchSources(sources: SearchSource[] | undefined, selected: SearchSource[]) {
  if (selected.length === 0) return true;
  return (sources ?? []).some((source) => selected.includes(source));
}

export function searchSourceLabel(selected: SearchSource[]) {
  if (selected.length === 0) return "";
  return selected
    .map((id) => SEARCH_SOURCES.find((source) => source.id === id)?.label ?? id)
    .join(", ");
}
