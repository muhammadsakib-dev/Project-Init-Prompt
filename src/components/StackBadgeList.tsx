interface StackBadgeListProps {
  items: string[];
  maxVisible?: number;
}

export function StackBadgeList({ items, maxVisible }: StackBadgeListProps) {
  const limit = maxVisible ?? items.length;
  const visibleItems = items.slice(0, limit);
  const remainingCount = Math.max(0, items.length - visibleItems.length);

  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Selected tech stack">
      {visibleItems.map((tech, index) => (
        <li
          key={tech}
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-xs font-medium ${
            index < 2
              ? "border-ph-accent-border/40 bg-ph-accent-soft text-ph-accent-text"
              : "border-ph-border bg-ph-subtle text-ph-text"
          }`}
        >
          {tech}
        </li>
      ))}
      {remainingCount > 0 && (
        <li className="inline-flex items-center rounded-full border border-ph-primary bg-ph-primary px-2.5 py-0.5 font-mono text-xs font-medium text-ph-on-primary">
          +{remainingCount}
        </li>
      )}
    </ul>
  );
}
