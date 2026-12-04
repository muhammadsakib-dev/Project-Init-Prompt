export default function CustomizeLoading() {
  return (
    <output aria-label="Loading" className="block animate-pulse space-y-6">
      <div className="h-8 w-72 rounded-lg bg-ph-border" />
      <div className="h-64 rounded-xl border border-ph-border bg-ph-surface" />
    </output>
  );
}
