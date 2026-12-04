import type { GeneratedCustomizeOutput } from "@/types";

export interface SetupCommandBlock {
  id: string;
  shortLabel: string;
  label: string;
  hint: string;
  language: string;
  content: string;
  bundlePrefix: string;
}

export function buildSetupCommandBlocks(
  output: GeneratedCustomizeOutput,
): SetupCommandBlock[] {
  const blocks: SetupCommandBlock[] = [
    {
      id: "frontend-cmd",
      shortLabel: "Frontend",
      label: "Frontend Setup Commands",
      hint: "Scaffold Next.js, Tailwind CSS, Biome, and frontend dependencies",
      language: "bash",
      content: output.frontendCommand,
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
      hint: "Create .env in your Next.js app directory with these variables",
      language: "dotenv",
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
      language: "bash",
      content: output.backendCommand,
      bundlePrefix: "",
    });
  }

  if (output.backendEnvExample) {
    blocks.push({
      id: "backend-env",
      shortLabel: "Backend .env",
      label: "backend/.env.example",
      hint: "Create .env in backend/ and fill in database and secret values",
      language: "dotenv",
      content: output.backendEnvExample,
      bundlePrefix: "# backend/.env.example\n",
    });
  }

  return blocks;
}
