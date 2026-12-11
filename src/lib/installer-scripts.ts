import { sanitizeProjectName } from "@/lib/reconcile-config";
import type { GeneratedBuilderOutput, ProjectSetupConfig } from "@/types";
import {
  emitDirectoriesStep,
  emitFileStep,
  getInstallerBundleFileName,
  normalizePowerShellCommands,
  type ShellFormat,
} from "./installer-shell-helpers";

export { getInstallerBundleFileName, type ShellFormat };

export function generateAuthSecret(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function resolveEnvContent(
  raw: string | null,
  generatedSecret: string | null,
): string | null {
  if (!raw) return null;
  if (!generatedSecret) return raw;
  return raw
    .replace('BETTER_AUTH_SECRET=""', `BETTER_AUTH_SECRET="${generatedSecret}"`)
    .replace('AUTH_SECRET=""', `AUTH_SECRET="${generatedSecret}"`);
}

export function buildWindowsBatLauncher(): string {
  return [
    "@echo off",
    "setlocal",
    'powershell -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup-all.ps1"',
    "if %errorlevel% neq 0 (",
    "  echo.",
    "  echo Setup encountered an error. Review the output above.",
    ")",
    "echo.",
    "pause",
  ].join("\r\n");
}

export function buildAllInOneScript(
  config: ProjectSetupConfig,
  output: GeneratedBuilderOutput,
  shell: ShellFormat,
  options: {
    fromInstallerFolder: boolean;
    generatedSecret?: string | null;
  },
): string {
  const isPs = shell === "powershell";
  const slug = sanitizeProjectName(config.projectName);
  const split = config.backend === "express-ts";
  const secret = options.generatedSecret ?? null;
  const feEnv = resolveEnvContent(output.frontendEnvExample, secret);
  const beEnv = resolveEnvContent(output.backendEnvExample, secret);
  const fromDir = options.fromInstallerFolder;
  const appendNextAgents =
    config.framework === "nextjs" && config.nextjs.agentsMd;

  const header = isPs
    ? [
        "Set-StrictMode -Version Latest",
        '$ErrorActionPreference = "Stop"',
        fromDir
          ? "$InstallerDir = $PSScriptRoot\n$TargetRoot = Split-Path -Parent $InstallerDir\nSet-Location $TargetRoot"
          : "# Run from your desired workspace parent directory",
      ]
    : [
        "#!/usr/bin/env bash",
        "set -euo pipefail",
        ...(fromDir
          ? [
              'INSTALLER_DIR="$(cd "$(dirname "$0")" && pwd)"',
              'cd "$(dirname "$INSTALLER_DIR")"',
            ]
          : []),
      ];

  const feCmd = isPs
    ? normalizePowerShellCommands(output.installFrontendCommand)
    : output.installFrontendCommand;

  const docLines: string[] = [];
  if (split) {
    docLines.push(
      "",
      "# Return to project root directory",
      isPs ? 'Set-Location ".."' : "cd ..",
    );
  }

  docLines.push(
    "",
    ...emitDirectoriesStep(config, shell),
    "",
    "# Write bootstrap prompt, env templates, AGENTS.md, and config files",
    emitFileStep(
      shell,
      fromDir,
      "bootstrap-prompt.md",
      "bootstrap-prompt.md",
      output.agentMasterPrompt,
    ),
  );

  if (feEnv) {
    docLines.push(
      emitFileStep(
        shell,
        fromDir,
        split ? "frontend.env.example" : ".env.example",
        split ? "frontend/.env.example" : ".env.example",
        feEnv,
      ),
    );
  }

  for (const file of output.directAgentsFiles) {
    const bundleName = file.filename.replace(/\//g, "_");
    if (split && file.filename === "frontend/AGENTS.md") {
      docLines.push(
        emitFileStep(
          shell,
          fromDir,
          bundleName,
          "frontend/AGENTS.md",
          file.content,
          appendNextAgents,
        ),
      );
    } else if (!split) {
      docLines.push(
        emitFileStep(
          shell,
          fromDir,
          bundleName,
          file.filename,
          file.content,
          appendNextAgents,
        ),
      );
    }
  }

  for (const cfgFile of output.configFiles) {
    if (split && cfgFile.path.startsWith("backend/")) continue;
    docLines.push(
      emitFileStep(
        shell,
        fromDir,
        getInstallerBundleFileName(cfgFile),
        cfgFile.path,
        cfgFile.content,
      ),
    );
  }

  const backendLines: string[] = [];
  if (split && output.installBackendCommand) {
    backendLines.push(
      "",
      "# Step back to workspace parent before backend setup",
      isPs ? 'Set-Location ".."' : "cd ..",
      "",
      isPs
        ? normalizePowerShellCommands(output.installBackendCommand)
        : output.installBackendCommand,
    );

    if (beEnv) {
      backendLines.push(
        "",
        emitFileStep(
          shell,
          fromDir,
          "backend.env.example",
          ".env.example",
          beEnv,
        ),
      );
    }

    const backendAgents = output.directAgentsFiles.find(
      (f) => f.filename === "backend/AGENTS.md",
    );
    if (backendAgents) {
      backendLines.push(
        emitFileStep(
          shell,
          fromDir,
          backendAgents.filename.replace(/\//g, "_"),
          "AGENTS.md",
          backendAgents.content,
        ),
      );
    }

    for (const cfgFile of output.configFiles) {
      if (!cfgFile.path.startsWith("backend/")) continue;
      backendLines.push(
        emitFileStep(
          shell,
          fromDir,
          getInstallerBundleFileName(cfgFile),
          cfgFile.path.replace(/^backend\//, ""),
          cfgFile.content,
        ),
      );
    }

    backendLines.push(isPs ? 'Set-Location "../.."' : "cd ../..");
  } else {
    docLines.push("", isPs ? 'Set-Location ".."' : "cd ..");
  }

  const footer = isPs
    ? ["", `Write-Host "Setup complete for ${slug}." -ForegroundColor Green`]
    : ["", `echo "Setup complete for ${slug}."`];

  return [...header, "", feCmd, ...docLines, ...backendLines, ...footer].join(
    "\n",
  );
}
