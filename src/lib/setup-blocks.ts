import type { GeneratedCustomizeOutput } from "@/types";

export type ShellFormat = "bash" | "powershell";

export interface SetupCommandBlock {
  id: string;
  shortLabel: string;
  label: string;
  hint: string;
  language: string;
  downloadName: string;
  content: string;
  bundlePrefix: string;
}

function formatShellCommands(content: string, shell: ShellFormat): string {
  if (shell === "bash") return content;
  return content.replace(/^(mkdir \S+) && (cd \S+)$/gm, "$1; $2");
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
      label: "Frontend Setup Commands",
      hint: "Scaffold Next.js, Tailwind CSS, Biome, and frontend dependencies",
      language: shell,
      downloadName: `setup-frontend.${scriptExt}`,
      content: formatShellCommands(output.frontendCommand, shell),
      bundlePrefix: "",
    },
  ];

  if (output.frontendEnvExample) {
    blocks.push({
      id: "frontend-env",
      shortLabel: output.backendCommand ? "Frontend .env" : ".env",
      label: output.backendCommand
        ? "frontend/.env.example"
        : ".env.example (Frontend)",
      hint: "Save as .env in your Next.js app directory",
      language: "dotenv",
      downloadName: output.backendCommand
        ? "frontend.env.example"
        : ".env.example",
      content: output.frontendEnvExample,
      bundlePrefix: `# ${output.backendCommand ? "frontend/.env.example" : ".env.example"}\n`,
    });
  }

  if (output.backendCommand) {
    blocks.push({
      id: "backend-cmd",
      shortLabel: "Backend",
      label: "Backend Setup Commands (Express + TS)",
      hint: "Initialize Express.js server, TypeScript config, and Biome",
      language: shell,
      downloadName: `setup-backend.${scriptExt}`,
      content: formatShellCommands(output.backendCommand, shell),
      bundlePrefix: "",
    });
  }

  if (output.backendEnvExample) {
    blocks.push({
      id: "backend-env",
      shortLabel: "Backend .env",
      label: "backend/.env.example",
      hint: "Save as .env in backend/ and fill in database and secret values",
      language: "dotenv",
      downloadName: "backend.env.example",
      content: output.backendEnvExample,
      bundlePrefix: "# backend/.env.example\n",
    });
  }

  return blocks;
}
