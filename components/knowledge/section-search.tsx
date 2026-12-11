import { Search } from "lucide-react";

export function SectionSearch({
  action,
  query,
  placeholder,
}: {
  action: string;
  query: string;
  placeholder: string;
}) {
  return (
    <form action={action} method="get" className="mt-6 max-w-3xl">
      <label className="sr-only" htmlFor="section-search">
        {placeholder}
      </label>
      <div className="flex h-12 items-center gap-3 rounded-xl border border-border bg-white px-4 shadow-[0_8px_30px_rgba(28,25,23,0.04)] focus-within:ring-2 focus-within:ring-ring">
        <Search className="size-5 text-muted-foreground" />
        <input
          id="section-search"
          name="q"
          defaultValue={query}
          placeholder={placeholder}
          className="h-full w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Search
        </button>
      </div>
    </form>
  );
}
