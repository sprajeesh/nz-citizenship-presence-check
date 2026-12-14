export type AnchorNavItem = { id: string; label: string };

export type AnchorNavProps = { label: string; items: readonly AnchorNavItem[] };

/** In-page table of contents: pills that jump to a section id (a row on phones, a column on desktop). */
export function AnchorNav({ label, items }: AnchorNavProps) {
  return (
    <nav aria-label={label} className="lg:sticky lg:top-8">
      <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              data-scroll-to={item.id}
              className="inline-flex min-h-control items-center rounded-control border border-border bg-surface px-3 text-sm font-medium transition-colors duration-150 hover:border-accent lg:w-full"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
