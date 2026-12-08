export default function CustomizeLoading() {
  return (
    <output aria-label="Loading" className="block animate-pulse space-y-5">
      <div className="h-7 w-64 rounded-lg bg-border/80" />
      <div className="h-64 rounded-xl border border-border/80 bg-ph-glass" />
    </output>
  );
}
