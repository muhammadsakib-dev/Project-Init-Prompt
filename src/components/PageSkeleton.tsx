import { cn } from "@/lib/utils";

function Bar({ className }: { className?: string }) {
  return <div className={cn("rounded-md bg-elevated", className)} />;
}

export function PageSkeleton({
  variant = "grid",
}: {
  variant?: "grid" | "split" | "doc";
}) {
  return (
    <output aria-label="Loading" className="block animate-pulse space-y-6">
      <div className="space-y-2 border-b border-border pb-5">
        <Bar className="h-3 w-24" />
        <Bar className="h-6 w-64" />
        <Bar className="h-4 w-full max-w-md" />
      </div>
      {variant === "grid" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {["a", "b", "c", "d", "e", "f"].map((key) => (
            <Bar key={key} className="h-44 rounded-xl border border-border" />
          ))}
        </div>
      ) : variant === "split" ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Bar className="h-[480px] rounded-xl border border-border lg:col-span-3" />
          <Bar className="h-[480px] rounded-xl border border-border lg:col-span-9" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[200px_1fr]">
          <Bar className="hidden h-64 lg:block" />
          <div className="space-y-3">
            <Bar className="h-4 w-full" />
            <Bar className="h-4 w-11/12" />
            <Bar className="h-4 w-4/5" />
            <Bar className="h-32 w-full rounded-xl" />
          </div>
        </div>
      )}
    </output>
  );
}
