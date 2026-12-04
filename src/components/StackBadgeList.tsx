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
      {visibleItems.map((tech) => (
        <li
          key={tech}
          className="inline-flex items-center rounded-md border border-ph-border bg-ph-subtle px-2 py-0.5 font-mono text-xs font-medium text-ph-text"
        >
          {tech}
        </li>
      ))}
      {remainingCount > 0 && (
        <li className="inline-flex items-center rounded-md border border-ph-border-strong bg-ph-primary px-2 py-0.5 font-mono text-xs font-medium text-ph-on-primary">
          +{remainingCount}
        </li>
      )}
    </ul>
  );
}
