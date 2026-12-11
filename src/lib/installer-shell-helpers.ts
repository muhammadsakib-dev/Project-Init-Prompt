import type { GeneratedFileItem, ProjectSetupConfig } from "@/types";

export type ShellFormat = "powershell" | "bash";

export function getInstallerBundleFileName(file: GeneratedFileItem): string {
  return file.path.replace(/\//g, "_");
}

function safeBashWrite(
  targetPath: string,
  content: string,
  append = false,
): string {
  let delimiter = "PH_EOF_BLOCK";
  let suffix = 1;
  while (content.includes(delimiter)) {
    delimiter = `PH_EOF_BLOCK_${suffix}`;
    suffix += 1;
  }
  const op = append ? ">>" : ">";
  return `cat << '${delimiter}' ${op} "${targetPath}"\n${append ? "\n" : ""}${content}\n${delimiter}`;
}

function safePowerShellWrite(
  targetPath: string,
  content: string,
  append = false,
): string {
  const safeContent = content.replace(/^'@$/gm, "' @");
  const cmdlet = append ? "Add-Content" : "Set-Content";
  return `@'\n${append ? "\n" : ""}${safeContent}\n'@ | ${cmdlet} -Path "${targetPath}" -Encoding utf8`;
}

export function emitFileStep(
  shell: ShellFormat,
  fromInstallerFolder: boolean,
  sourceName: string,
  destPath: string,
  content: string,
  append = false,
): string {
  if (shell === "powershell") {
    if (!fromInstallerFolder) {
      return safePowerShellWrite(destPath, content, append);
    }
    return append
      ? `Get-Content -Raw (Join-Path $InstallerDir "${sourceName}") | Add-Content -Path "${destPath}" -Encoding utf8`
      : `Copy-Item -Path (Join-Path $InstallerDir "${sourceName}") -Destination "${destPath}" -Force`;
  }
  if (!fromInstallerFolder) {
    return safeBashWrite(destPath, content, append);
  }
  return append
    ? `printf "\\n" >> "${destPath}" && cat "$INSTALLER_DIR/${sourceName}" >> "${destPath}"`
    : `cp "$INSTALLER_DIR/${sourceName}" "${destPath}"`;
}

export function emitDirectoriesStep(
  config: ProjectSetupConfig,
  shell: ShellFormat,
): string[] {
  const split = config.backend === "express-ts";
  const prefix =
    config.framework === "nextjs" && !config.srcDir
      ? ""
      : config.framework === "nuxt"
        ? ""
        : "src/";
  const fePrefix = split ? "frontend/" : "";

  const dirs = config.directories.map((dir) =>
    dir === "public" || dir === "tests"
      ? `${fePrefix}${dir}`
      : `${fePrefix}${prefix}${dir}`,
  );
  if (dirs.length === 0) return [];

  if (shell === "powershell") {
    const joined = dirs.map((d) => `"${d}"`).join(", ");
    return [
      "# Create selected folder structure",
      `New-Item -ItemType Directory -Force -Path @(${joined}) | Out-Null`,
    ];
  }
  const joined = dirs.map((d) => `"${d}"`).join(" ");
  return ["# Create selected folder structure", `mkdir -p ${joined}`];
}

export function normalizePowerShellCommands(commands: string): string {
  return commands
    .replace(
      /^mkdir (\S+) && cd (\S+)$/gm,
      'New-Item -ItemType Directory -Force -Path "$1" | Out-Null; Set-Location "$1"',
    )
    .replace(/^cd (\S+)$/gm, 'Set-Location "$1"')
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();
      const needsExitCheck =
        trimmed.startsWith("npm ") ||
        trimmed.startsWith("npx ") ||
        trimmed.startsWith("pnpm ") ||
        trimmed.startsWith("yarn ") ||
        trimmed.startsWith("bun ") ||
        trimmed.startsWith("bunx ");
      if (needsExitCheck) {
        return `${line}\nif ($LASTEXITCODE -ne 0) { throw "Command failed with exit code $LASTEXITCODE" }`;
      }
      return line;
    })
    .join("\n");
}
