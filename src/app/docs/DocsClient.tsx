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
        description="Reference guide for Prompt Hub’s 4-step workflow, manual setup commands, AGENTS.md clean-code rules, and browser-only persistence."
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
              Prompt Hub is a frontend-only developer workbench. Every manual
              CLI command, config file, and{" "}
              <code className="rounded bg-elevated px-1.5 py-0.5 text-xs text-foreground">
                AGENTS.md
              </code>{" "}
              clean-code rule file is computed deterministically in your browser
              with no backend or external API calls.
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
                AGENTS.md Rules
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
              4-Step Workflow
            </h2>
            <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
              <li>
                <strong className="font-medium text-foreground">
                  Foundation:
                </strong>{" "}
                Project slug, core framework (Next.js or React Vite), package
                manager (pnpm, npm, yarn, bun), and backend architecture.
              </li>
              <li>
                <strong className="font-medium text-foreground">
                  Framework CLI Setup:
                </strong>{" "}
                Language, router mode, and Cache Components — with Tailwind CSS,
                Biome, React Compiler, Turbopack, Empty Starter, Git init,{" "}
                <code className="rounded bg-elevated px-1 py-0.5 text-xs text-foreground">
                  src/
                </code>
                ,{" "}
                <code className="rounded bg-elevated px-1 py-0.5 text-xs text-foreground">
                  @/*
                </code>
                , and{" "}
                <code className="rounded bg-elevated px-1 py-0.5 text-xs text-foreground">
                  AGENTS.md
                </code>{" "}
                pre-configured by default for Next.js.
              </li>
              <li>
                <strong className="font-medium text-foreground">
                  UI &amp; Data Stack:
                </strong>{" "}
                UI library, optional Google Fonts, MongoDB + Mongoose (default),
                and opt-in toggles for State Management, Data Fetching, Forms,
                and Schema Validation.
              </li>
              <li>
                <strong className="font-medium text-foreground">
                  Features &amp; Ops:
                </strong>{" "}
                Better Auth (On/Off), Stripe and SSLCommerz payment gateways,
                and optional Express security/logging/monitoring add-ons.
              </li>
            </ol>
          </section>

          <section
            id="outputs"
            className="scroll-mt-20 space-y-3 border-t border-border pt-8"
          >
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Manual Commands &amp; AGENTS.md
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Copy the generated{" "}
              <strong className="font-medium text-foreground">
                Manual Commands
              </strong>{" "}
              to run each scaffold and package install directly in your
              terminal. Then copy{" "}
              <strong className="font-medium text-foreground">AGENTS.md</strong>{" "}
              into your project root so coding agents always follow clean-code
              base rules (300-line file limit, strict typing, zero dead code,
              framework conventions, and official-docs-first practices).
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
              Switching core options automatically keeps downstream settings
              valid — for example, switching to Next.js locks in your mandatory
              CLI defaults and adjusts CSS paths automatically.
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
              Your workspace stays on your device:
            </p>
            <CodeBlock
              label="Browser storage keys"
              language="ini"
              variant="command"
              content={`prompt-hub-theme       = "prompt-light" | "prompt-dark"\nprompt-hub.builder.v4  = { config, step, updatedAt }\nprompt-hub.ui.v1       = { sidebarCollapsed }`}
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
