"use client";

import { ArrowRight, Download, SlidersHorizontal, Upload } from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { PageHeader } from "@/components";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useSavedTemplates } from "@/lib/saved-templates";
import { BUILTIN_TEMPLATES } from "@/registry";
import type { FrameworkId } from "@/types";
import {
  type CategoryFilter,
  TemplateCard,
  type TemplateDisplayItem,
  TemplatePreviewDialog,
  TemplatesFilterBar,
} from "./components";

const CATEGORY_LABELS: Record<
  Exclude<CategoryFilter, "all" | "saved">,
  string
> = {
  saas: "SaaS",
  fullstack: "Full-Stack",
  frontend: "Frontend",
  "backend-api": "Backend API",
};

export function TemplatesClient() {
  const { savedTemplates, deleteTemplate, importTemplates } =
    useSavedTemplates();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [techFilter, setTechFilter] = useState<FrameworkId | "all">("all");
  const [previewItem, setPreviewItem] = useState<TemplateDisplayItem | null>(
    null,
  );
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const allItems = useMemo(() => {
    const builtins: TemplateDisplayItem[] = BUILTIN_TEMPLATES.map((tpl) => ({
      id: tpl.id,
      order: tpl.order,
      name: tpl.name,
      categoryLabel: CATEGORY_LABELS[tpl.category],
      summary: tpl.summary,
      description: tpl.description,
      recommended: tpl.recommended,
      config: tpl.config,
    }));

    const custom: TemplateDisplayItem[] = savedTemplates.map((tpl) => ({
      id: tpl.id,
      name: tpl.name,
      categoryLabel: "Saved Stack",
      summary: tpl.summary,
      description: `Saved locally on ${new Date(tpl.createdAt).toLocaleDateString()} · ${tpl.summary}`,
      isCustom: true,
      config: tpl.config,
    }));

    return { builtins, custom };
  }, [savedTemplates]);

  const filteredItems = useMemo(() => {
    const pool =
      category === "saved"
        ? allItems.custom
        : category === "all"
          ? [...allItems.custom, ...allItems.builtins]
          : allItems.builtins.filter(
              (_, idx) => BUILTIN_TEMPLATES[idx]?.category === category,
            );

    const byTech =
      techFilter === "all"
        ? pool
        : pool.filter((item) => item.config.framework === techFilter);

    const needle = query.trim().toLowerCase();
    if (!needle) return byTech;

    return byTech.filter((item) =>
      `${item.name} ${item.summary} ${item.description} ${item.config.framework} ${item.config.uiLibrary}`
        .toLowerCase()
        .includes(needle),
    );
  }, [allItems, category, techFilter, query]);

  const handleExportJson = () => {
    const blob = new Blob(
      [JSON.stringify({ items: savedTemplates }, null, 2)],
      {
        type: "application/json;charset=utf-8",
      },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "prompt-hub-templates.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const count = importTemplates(text);
      setBackupNotice(
        count > 0
          ? `Imported ${count} saved template(s) successfully.`
          : "No valid templates found in the selected JSON file.",
      );
    } catch {
      setBackupNotice(
        "Could not parse JSON file. Ensure it is a valid backup.",
      );
    } finally {
      e.target.value = "";
    }
  };

  const filterChips: { id: CategoryFilter; label: string }[] = [
    {
      id: "all",
      label: `All (${allItems.custom.length + allItems.builtins.length})`,
    },
    { id: "saas", label: "SaaS" },
    { id: "fullstack", label: "Full-Stack" },
    { id: "frontend", label: "Frontend" },
    { id: "backend-api", label: "Backend API" },
    { id: "saved", label: `My Saved (${allItems.custom.length})` },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Templates Hub"
        title="Starter Templates"
        description="Curated blueprints for Next.js, React (Vite), and Nuxt. Copy an Agent Prompt, inspect files, or load any stack into the Setup Builder."
        actions={
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            <Button
              variant="outline"
              size="lg"
              onClick={() => fileInputRef.current?.click()}
              className="gap-1.5"
            >
              <Upload className="size-3.5" aria-hidden="true" />
              <span>Import JSON</span>
            </Button>
            {savedTemplates.length > 0 ? (
              <Button
                variant="outline"
                size="lg"
                onClick={handleExportJson}
                className="gap-1.5"
              >
                <Download className="size-3.5" aria-hidden="true" />
                <span>Export Saved</span>
              </Button>
            ) : null}
            <Button
              size="lg"
              nativeButton={false}
              render={<Link href="/builder" />}
              className="gap-1.5"
            >
              <SlidersHorizontal className="size-3.5" aria-hidden="true" />
              <span>Setup Builder</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Button>
          </>
        }
      />

      {backupNotice ? (
        <Alert className="flex items-center justify-between gap-2">
          <AlertDescription>{backupNotice}</AlertDescription>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setBackupNotice(null)}
          >
            Dismiss
          </Button>
        </Alert>
      ) : null}

      <TemplatesFilterBar
        query={query}
        onQueryChange={setQuery}
        techFilter={techFilter}
        onTechChange={setTechFilter}
        category={category}
        onCategoryChange={setCategory}
        filterChips={filterChips}
      />

      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
          <p className="text-sm font-medium text-foreground">
            No matching templates found
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Clear your search filter or save custom stacks from the Setup
            Builder summary view.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <TemplateCard
              key={item.id}
              item={item}
              onPreview={setPreviewItem}
              onDelete={item.isCustom ? deleteTemplate : undefined}
            />
          ))}
        </div>
      )}

      <TemplatePreviewDialog
        item={previewItem}
        onClose={() => setPreviewItem(null)}
      />
    </div>
  );
}
