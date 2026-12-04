export default function HomeLoading() {
  return (
    <output aria-label="Loading" className="block animate-pulse space-y-6">
      <div className="space-y-2">
        <div className="h-8 w-80 rounded-lg bg-ph-border" />
        <div className="h-5 w-full max-w-xl rounded-lg bg-ph-border" />
      </div>

      <div className="h-32 rounded-xl border border-ph-border bg-ph-surface" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="h-64 rounded-xl border border-ph-border bg-ph-surface" />
          <div className="h-72 rounded-xl border border-ph-border bg-ph-surface" />
        </div>
        <div className="h-[520px] rounded-xl border border-ph-border bg-ph-surface lg:col-span-7" />
      </div>
    </output>
  );
}
