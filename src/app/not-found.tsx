import { Home } from "lucide-react";
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-[720px] rounded-xl border border-ph-border bg-ph-surface p-6 text-center">
      <p className="font-mono text-sm font-semibold text-ph-muted">404</p>
      <h1 className="mt-2 text-2xl font-bold text-ph-text">Page not found</h1>
      <p className="mt-2 text-base text-ph-muted">
        The route you requested does not exist in this workbench.
      </p>
      <div className="mt-6">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-ph-primary px-5 text-sm font-medium text-ph-on-primary transition-opacity duration-150 hover:opacity-85"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>Back to workbench</span>
        </Link>
      </div>
    </div>
  );
}
