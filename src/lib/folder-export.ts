import {
  buildAllInOneScript,
  buildWindowsBatLauncher,
  getInstallerBundleFileName,
  resolveEnvContent,
} from "@/lib/installer-scripts";
import { sanitizeProjectName } from "@/lib/reconcile-config";
import type { GeneratedBuilderOutput, ProjectSetupConfig } from "@/types";

interface WritableStreamLike {
  write(data: string): Promise<void>;
  close(): Promise<void>;
}

interface FileHandleLike {
  createWritable(): Promise<WritableStreamLike>;
}

interface DirectoryHandleLike {
  name: string;
  getDirectoryHandle(
    name: string,
    options?: { create?: boolean },
  ): Promise<DirectoryHandleLike>;
  getFileHandle(
    name: string,
    options?: { create?: boolean },
  ): Promise<FileHandleLike>;
}

type DirectoryPickerFn = (options?: {
  mode?: "read" | "readwrite";
}) => Promise<DirectoryHandleLike>;

export function isDirectoryPickerSupported(): boolean {
  if (typeof window === "undefined") return false;
  const win = window as unknown as { showDirectoryPicker?: DirectoryPickerFn };
  return typeof win.showDirectoryPicker === "function";
}

async function writeTextFile(
  dir: DirectoryHandleLike,
  fileName: string,
  content: string,
) {
  const fileHandle = await dir.getFileHandle(fileName, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(content);
  await writable.close();
}

export async function exportAllInOneToDirectory(
  config: ProjectSetupConfig,
  output: GeneratedBuilderOutput,
  generatedSecret: string | null,
): Promise<{
  parentName: string;
  bundleFolder: string;
  fileCount: number;
}> {
  const win = window as unknown as { showDirectoryPicker?: DirectoryPickerFn };
  if (typeof win.showDirectoryPicker !== "function") {
    throw new Error("UNSUPPORTED_BROWSER");
  }

  const parentDir = await win.showDirectoryPicker({ mode: "readwrite" });
  const slug = sanitizeProjectName(config.projectName);
  const bundleFolder = `${slug}-installer`;
  const bundleDir = await parentDir.getDirectoryHandle(bundleFolder, {
    create: true,
  });

  const files: { name: string; content: string }[] = [
    { name: "run-setup.bat", content: buildWindowsBatLauncher() },
    {
      name: "setup-all.ps1",
      content: buildAllInOneScript(config, output, "powershell", {
        fromInstallerFolder: true,
        generatedSecret,
      }),
    },
    {
      name: "setup-all.sh",
      content: buildAllInOneScript(config, output, "bash", {
        fromInstallerFolder: true,
        generatedSecret,
      }),
    },
    { name: "bootstrap-prompt.md", content: output.agentMasterPrompt },
    ...output.directAgentsFiles.map((file) => ({
      name: file.filename.replace(/\//g, "_"),
      content: file.content,
    })),
    ...output.configFiles.map((file) => ({
      name: getInstallerBundleFileName(file),
      content: file.content,
    })),
  ];

  const feEnv = resolveEnvContent(output.frontendEnvExample, generatedSecret);
  if (feEnv) {
    files.push({
      name: output.installBackendCommand
        ? "frontend.env.example"
        : ".env.example",
      content: feEnv,
    });
  }

  const beEnv = resolveEnvContent(output.backendEnvExample, generatedSecret);
  if (beEnv) {
    files.push({ name: "backend.env.example", content: beEnv });
  }

  for (const item of files) {
    await writeTextFile(bundleDir, item.name, item.content);
  }

  return {
    parentName: parentDir.name,
    bundleFolder,
    fileCount: files.length,
  };
}
