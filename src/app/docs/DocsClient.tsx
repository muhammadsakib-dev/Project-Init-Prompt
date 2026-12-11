"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { CodeBlock, Kbd, PageHeader } from "@/components";
import { Button } from "@/components/ui/button";
import { DocsToc } from "./components";

export function DocsClient() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Resources"
        title="Documentation"
        description="Reference guide for Prompt Hub’s workflow, output generators, folder export, and browser-only persistence."
        actions={
          <Button
            size="lg"
            nativeButton={false}
            render={<Link href="/builder" />}
            className="gap-1.5"
          >
            <span>Open Setup Builder</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        }
      />

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[210px_minmax(0,1fr)]">
        <DocsToc />

        <article className="max-w-3xl space-y-10 pb-12">
          <section id="overview" className="scroll-mt-20 space-y-3">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Overview
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Prompt Hub is a frontend-only developer workbench. Every stack
              preset, compatibility rule, config file, shell script, and AI
              agent prompt is computed deterministically in the browser with no
              backend, database, or external API calls.
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Changes made in the{" "}
              <Link href="/builder" className="text-primary hover:underline">
                Setup Builder
              </Link>{" "}
              immediately synchronize across{" "}
              <Link href="/files" className="text-primary hover:underline">
                Generated Files
              </Link>
              ,{" "}
              <Link href="/prompts" className="text-primary hover:underline">
                Agent Prompts
              </Link>
              , and{" "}
              <Link href="/commands" className="text-primary hover:underline">
                Daily Commands
              </Link>
              .
            </p>
          </section>

          <section
            id="workflow"
            className="scroll-mt-20 space-y-3 border-t border-border pt-8"
          >
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              5-Step Workflow
            </h2>
            <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
              <li>
                <strong className="font-medium text-foreground">
                  Foundation:
                </strong>{" "}
                Project slug, package manager (pnpm, npm, yarn, bun), core
                framework (Next.js, React Vite, Nuxt), and backend mode.
              </li>
              <li>
                <strong className="font-medium text-foreground">
                  Framework CLI Setup:
                </strong>{" "}
                Official scaffold flags, language, Tailwind CSS, linter, source
                directory, and import alias.
              </li>
              <li>
                <strong className="font-medium text-foreground">
                  UI &amp; Data Stack:
                </strong>{" "}
                Framework-compatible UI library, database ORM, state store, data
                fetching, forms, and schema validation.
              </li>
              <li>
                <strong className="font-medium text-foreground">
                  Features &amp; Ops:
                </strong>{" "}
                Optional auth, payment gateways, Docker files, quality tools,
                testing, observability, and deploy target.
              </li>
              <li>
                <strong className="font-medium text-foreground">
                  Structure &amp; Agent Brief:
                </strong>{" "}
                Architecture pattern, folders, AGENTS.md rules, file-line cap,
                and optional app scope.
              </li>
            </ol>
          </section>

          <section
            id="outputs"
            className="scroll-mt-20 space-y-3 border-t border-border pt-8"
          >
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Prompts &amp; Scripts
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Use{" "}
              <strong className="font-medium text-foreground">
                Full Bootstrap Prompt
              </strong>{" "}
              in a fresh workspace so an AI coding agent executes the scaffold
              CLI, installs dependencies, creates directories, and writes
              configs in one pass. Use{" "}
              <strong className="font-medium text-foreground">
                Structure &amp; Rules Only
              </strong>{" "}
              when applying conventions to an existing repository.
            </p>
            <CodeBlock
              label="Running a generated script locally"
              language="bash"
              variant="command"
              content={`# Windows (PowerShell)\npowershell -ExecutionPolicy Bypass -File ./setup-all.ps1\n\n# macOS / Linux (Bash)\nbash ./setup-all.sh`}
            />
          </section>

          <section
            id="folder-export"
            className="scroll-mt-20 space-y-3 border-t border-border pt-8"
          >
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Folder Bundle Export
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              In Chromium-based browsers supporting the File System Access API,
              Prompt Hub can write a self-contained{" "}
              <code className="rounded bg-elevated px-1.5 py-0.5 text-xs text-foreground">
                &lt;project-slug&gt;-installer/
              </code>{" "}
              folder directly to disk containing{" "}
              <code className="rounded bg-elevated px-1.5 py-0.5 text-xs text-foreground">
                run-setup.bat
              </code>
              ,{" "}
              <code className="rounded bg-elevated px-1.5 py-0.5 text-xs text-foreground">
                setup-all.ps1
              </code>
              ,{" "}
              <code className="rounded bg-elevated px-1.5 py-0.5 text-xs text-foreground">
                setup-all.sh
              </code>
              , and all generated starter files. Auth secrets are generated
              locally via{" "}
              <code className="rounded bg-elevated px-1.5 py-0.5 text-xs text-foreground">
                crypto.getRandomValues
              </code>
              .
            </p>
          </section>

          <section
            id="reconciliation"
            className="scroll-mt-20 space-y-3 border-t border-border pt-8"
          >
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Auto-Reconciliation
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Switching core options automatically reconciles incompatible
              downstream choices—for example, switching from Next.js to React
              (Vite) adjusts{" "}
              <code className="rounded bg-elevated px-1.5 py-0.5 text-xs text-foreground">
                native-fullstack
              </code>{" "}
              to{" "}
              <code className="rounded bg-elevated px-1.5 py-0.5 text-xs text-foreground">
                frontend-only
              </code>{" "}
              and updates framework-specific UI, state, and form libraries. An
              Undo banner lets you revert any automatic adjustment in one click.
            </p>
          </section>

          <section
            id="persistence"
            className="scroll-mt-20 space-y-3 border-t border-border pt-8"
          >
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Local Storage &amp; Shareable URLs
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Your workspace and saved templates stay on your device:
            </p>
            <CodeBlock
              label="Browser storage keys"
              language="ini"
              variant="command"
              content={`prompt-hub-theme              = "prompt-light" | "prompt-dark"\nprompt-hub.builder.v3         = { config, step, updatedAt }\nprompt-hub.user-templates.v1  = { items: SavedUserTemplate[] } (max 24)\nprompt-hub.ui.v1              = { sidebarCollapsed }`}
            />
            <p className="text-sm leading-relaxed text-muted-foreground">
              Shareable links encode your configuration as base64url in{" "}
              <code className="rounded bg-elevated px-1.5 py-0.5 text-xs text-foreground">
                /builder?fw=...&amp;cfg=...
              </code>{" "}
              and validate every enum against strict allow-lists on load.
            </p>
          </section>

          <section
            id="shortcuts"
            className="scroll-mt-20 space-y-3 border-t border-border pt-8"
          >
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Keyboard Shortcuts
            </h2>
            <dl className="divide-y divide-border rounded-xl border border-border bg-card px-4 text-xs">
              <div className="flex items-center justify-between py-3">
                <dt className="text-foreground">Open Command Palette</dt>
                <dd className="flex items-center gap-1">
                  <Kbd>Ctrl</Kbd>
                  <Kbd>K</Kbd>
                  <span className="mx-1 text-muted-foreground">/</span>
                  <Kbd>⌘</Kbd>
                  <Kbd>K</Kbd>
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-foreground">Navigate palette items</dt>
                <dd className="flex items-center gap-1">
                  <Kbd>↑</Kbd>
                  <Kbd>↓</Kbd>
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-foreground">Run selected command</dt>
                <dd>
                  <Kbd>↵</Kbd>
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-foreground">Close dialog or palette</dt>
                <dd>
                  <Kbd>Esc</Kbd>
                </dd>
              </div>
            </dl>
          </section>
        </article>
      </div>
    </div>
  );
}
