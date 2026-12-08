import { sanitizeProjectName } from "@/lib/customize-helpers";
import {
  buildAllInOneScript,
  buildWindowsBatLauncher,
  resolveEnvContent,
} from "@/lib/installer-scripts";
import type { CustomizeSelections, GeneratedCustomizeOutput } from "@/types";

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
  selections: CustomizeSelections,
  output: GeneratedCustomizeOutput,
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
  const slug = sanitizeProjectName(selections.projectName);
  const bundleFolder = `${slug}-installer`;
  const bundleDir = await parentDir.getDirectoryHandle(bundleFolder, {
    create: true,
  });

  const files: { name: string; content: string }[] = [
    { name: "run-setup.bat", content: buildWindowsBatLauncher() },
    {
      name: "setup-all.ps1",
      content: buildAllInOneScript(selections, output, "powershell", {
        fromInstallerFolder: true,
        generatedSecret,
      }),
    },
    {
      name: "setup-all.sh",
      content: buildAllInOneScript(selections, output, "bash", {
        fromInstallerFolder: true,
        generatedSecret,
      }),
    },
    { name: "init-prompt.md", content: output.initPrompt },
    { name: "folder-structure.txt", content: output.folderTree },
    ...output.directAgentsFiles.map((file) => ({
      name: file.filename,
      content: file.content,
    })),
  ];

  const feEnv = resolveEnvContent(output.frontendEnvExample, generatedSecret);
  if (feEnv) {
    files.push({
      name: output.backendCommand ? "frontend.env.example" : ".env.example",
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
