import type { GeneratedCustomizeOutput } from "@/types";

export type ShellFormat = "bash" | "powershell";

export interface SetupCommandBlock {
  id: string;
  shortLabel: string;
  label: string;
  codeLabel: string;
  hint: string;
  language: string;
  downloadName: string;
  content: string;
  bundleTargetPath?: string;
}

function formatShellCommands(content: string, shell: ShellFormat): string {
  if (shell === "bash") return content;
  return content.replace(/^(mkdir \S+) && (cd \S+)$/gm, "$1; $2");
}

function formatEnvWriteSnippet(
  targetPath: string,
  content: string,
  shell: ShellFormat,
): string {
  if (shell === "powershell") {
    return `@'\n${content}\n'@ | Set-Content -Path ${targetPath} -Encoding utf8`;
  }
  return `cat << 'EOF' > ${targetPath}\n${content}\nEOF`;
}

export function buildAllSetupBundle(
  blocks: SetupCommandBlock[],
  shell: ShellFormat,
): string {
  return blocks
    .map((block) =>
      block.bundleTargetPath
        ? `# Write ${block.bundleTargetPath}\n${formatEnvWriteSnippet(block.bundleTargetPath, block.content, shell)}`
        : block.content,
    )
    .join("\n\n");
}

export function buildSetupCommandBlocks(
  output: GeneratedCustomizeOutput,
  shell: ShellFormat = "bash",
): SetupCommandBlock[] {
  const scriptExt = shell === "powershell" ? "ps1" : "sh";
  const blocks: SetupCommandBlock[] = [
    {
      id: "frontend-cmd",
      shortLabel: "Frontend",
      label: "Frontend Setup",
      codeLabel: `setup-frontend.${scriptExt}`,
      hint: "Next.js, Tailwind CSS, Biome & packages",
      language: shell,
      downloadName: `setup-frontend.${scriptExt}`,
      content: formatShellCommands(output.frontendCommand, shell),
    },
  ];

  if (output.frontendEnvExample) {
    blocks.push({
      id: "frontend-env",
      shortLabel: output.backendCommand ? "Frontend .env" : ".env",
      label: output.backendCommand ? "Frontend Environment" : "Environment",
      codeLabel: output.backendCommand
        ? "frontend/.env.example"
        : ".env.example",
      hint: "Save as .env in your Next.js folder",
      language: "dotenv",
      downloadName: output.backendCommand
        ? "frontend.env.example"
        : ".env.example",
      content: output.frontendEnvExample,
      bundleTargetPath: output.backendCommand
        ? "frontend/.env.example"
        : ".env.example",
    });
  }

  if (output.backendCommand) {
    blocks.push({
      id: "backend-cmd",
      shortLabel: "Backend",
      label: "Backend Setup (Express + TS)",
      codeLabel: `setup-backend.${scriptExt}`,
      hint: "Express server, TypeScript & Biome",
      language: shell,
      downloadName: `setup-backend.${scriptExt}`,
      content: formatShellCommands(output.backendCommand, shell),
    });
  }

  if (output.backendEnvExample) {
    blocks.push({
      id: "backend-env",
      shortLabel: "Backend .env",
      label: "Backend Environment",
      codeLabel: "backend/.env.example",
      hint: "Save as .env in backend/ with secrets",
      language: "dotenv",
      downloadName: "backend.env.example",
      content: output.backendEnvExample,
      bundleTargetPath: ".env.example",
    });
  }

  return blocks;
}
