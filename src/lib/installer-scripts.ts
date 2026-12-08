import { sanitizeProjectName } from "@/lib/customize-helpers";
import type { ShellFormat } from "@/lib/setup-blocks";
import type { CustomizeSelections, GeneratedCustomizeOutput } from "@/types";

function safeBashHeredoc(targetPath: string, content: string): string {
  let delimiter = "PH_EOF_BLOCK";
  let suffix = 1;
  while (content.includes(delimiter)) {
    delimiter = `PH_EOF_BLOCK_${suffix}`;
    suffix += 1;
  }
  return `cat << '${delimiter}' > "${targetPath}"\n${content}\n${delimiter}`;
}

function safePowerShellWrite(targetPath: string, content: string): string {
  const safeContent = content.replace(/^'@$/gm, "' @");
  return `@'\n${safeContent}\n'@ | Set-Content -Path "${targetPath}" -Encoding utf8`;
}

function emitFileStep(
  shell: ShellFormat,
  fromInstallerFolder: boolean,
  sourceName: string,
  destPath: string,
  content: string,
): string {
  if (shell === "powershell") {
    return fromInstallerFolder
      ? `Copy-Item -Path (Join-Path $InstallerDir "${sourceName}") -Destination "${destPath}" -Force`
      : safePowerShellWrite(destPath, content);
  }
  return fromInstallerFolder
    ? `cp "$INSTALLER_DIR/${sourceName}" "${destPath}"`
    : safeBashHeredoc(destPath, content);
}

function normalizePowerShellCommands(commands: string): string {
  return commands
    .replace(
      /^mkdir (\S+) && cd (\S+)$/gm,
      'New-Item -ItemType Directory -Force -Path "$1" | Out-Null; Set-Location "$1"',
    )
    .replace(/^cd (\S+)$/gm, 'Set-Location "$1"')
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();
      if (
        trimmed.startsWith("pnpm ") ||
        trimmed.startsWith("bun ") ||
        trimmed.startsWith("bunx ")
      ) {
        return `${line}\nif ($LASTEXITCODE -ne 0) { throw "Command failed with exit code $LASTEXITCODE" }`;
      }
      return line;
    })
    .join("\n");
}

export function resolveEnvContent(
  raw: string | null,
  generatedSecret: string | null,
): string | null {
  if (!raw) return null;
  if (!generatedSecret || !raw.includes('BETTER_AUTH_SECRET=""')) return raw;
  return raw.replace(
    'BETTER_AUTH_SECRET=""',
    `BETTER_AUTH_SECRET="${generatedSecret}"`,
  );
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
  selections: CustomizeSelections,
  output: GeneratedCustomizeOutput,
  shell: ShellFormat,
  options: {
    fromInstallerFolder: boolean;
    generatedSecret?: string | null;
  },
): string {
  const isPs = shell === "powershell";
  const slug = sanitizeProjectName(selections.projectName);
  const splitBackend = selections.backend === "express-ts";
  const secret = options.generatedSecret ?? null;
  const feEnv = resolveEnvContent(output.frontendEnvExample, secret);
  const beEnv = resolveEnvContent(output.backendEnvExample, secret);
  const fromDir = options.fromInstallerFolder;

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
    ? normalizePowerShellCommands(output.frontendCommand)
    : output.frontendCommand;

  const docLines: string[] = [
    "",
    "# Write documentation, prompts, and env templates",
    emitFileStep(
      shell,
      fromDir,
      "init-prompt.md",
      "init-prompt.md",
      output.initPrompt,
    ),
    emitFileStep(
      shell,
      fromDir,
      "folder-structure.txt",
      "folder-structure.txt",
      output.folderTree,
    ),
  ];

  if (feEnv) {
    docLines.push(
      emitFileStep(
        shell,
        fromDir,
        output.backendCommand ? "frontend.env.example" : ".env.example",
        splitBackend ? "frontend/.env.example" : ".env.example",
        feEnv,
      ),
    );
  }

  for (const file of output.directAgentsFiles) {
    docLines.push(
      emitFileStep(shell, fromDir, file.filename, file.filename, file.content),
    );
    if (splitBackend && file.filename === "FRONTEND_AGENTS.md") {
      docLines.push(
        emitFileStep(
          shell,
          fromDir,
          file.filename,
          "frontend/AGENTS.md",
          file.content,
        ),
      );
    }
  }

  const backendLines: string[] = [];
  if (splitBackend && output.backendCommand) {
    backendLines.push(
      "",
      isPs
        ? normalizePowerShellCommands(output.backendCommand)
        : output.backendCommand,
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
      (f) => f.filename === "BACKEND_AGENTS.md",
    );
    if (backendAgents) {
      backendLines.push(
        emitFileStep(
          shell,
          fromDir,
          backendAgents.filename,
          "AGENTS.md",
          backendAgents.content,
        ),
      );
    }
    backendLines.push(isPs ? 'Set-Location ".."' : "cd ..");
  }

  const footer = isPs
    ? ["", `Write-Host "Setup complete for ${slug}." -ForegroundColor Green`]
    : ["", `echo "Setup complete for ${slug}."`];

  return [...header, "", feCmd, ...docLines, ...backendLines, ...footer].join(
    "\n",
  );
}
