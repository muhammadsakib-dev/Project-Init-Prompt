export default function HomeLoading() {
  return (
    <output aria-label="Loading" className="block animate-pulse space-y-5">
      <div className="space-y-2">
        <div className="h-7 w-72 rounded-lg bg-border/80" />
        <div className="h-4 w-full max-w-md rounded-lg bg-border/60" />
      </div>

      <div className="h-28 rounded-xl border border-border/80 bg-ph-glass" />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="h-56 rounded-xl border border-border/80 bg-ph-glass" />
          <div className="h-64 rounded-xl border border-border/80 bg-ph-glass" />
          <div className="h-14 rounded-xl border border-border/80 bg-ph-glass" />
        </div>
        <div className="h-[520px] rounded-xl border border-border/80 bg-ph-glass lg:col-span-7" />
      </div>
    </output>
  );
}
