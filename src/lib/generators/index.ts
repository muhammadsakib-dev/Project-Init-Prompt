import { detectCompatibilityIssues } from "@/lib/reconcile-config";
import type { GeneratedBuilderOutput, ProjectSetupConfig } from "@/types";
import { buildDirectAgentsFiles, buildStackBadges } from "./agents-files";
import { buildCliCommands } from "./cli-commands";
import { buildConfigFiles } from "./config-files";
import { buildDailyCommands } from "./daily-commands-gen";
import { buildEnvFiles } from "./env-files";
import { buildFolderBlueprint } from "./folder-tree";
import { buildVerifiedPackages } from "./package-audit";

export function generateBuilderOutput(
  config: ProjectSetupConfig,
): GeneratedBuilderOutput {
  const stackBadges = buildStackBadges(config);
  const issues = detectCompatibilityIssues(config);
  const cli = buildCliCommands(config);
  const configFiles = buildConfigFiles(config);
  const envFiles = buildEnvFiles(config);
  const blueprint = buildFolderBlueprint(config);
  const directAgentsFiles = buildDirectAgentsFiles(config, stackBadges);

  return {
    stackBadges,
    issues,
    createCommand: cli.createCommand,
    installFrontendCommand: cli.installFrontendCommand,
    installBackendCommand: cli.installBackendCommand,
    manualCommandsText: cli.manualCommandsText,
    runCommands: cli.runCommands,
    dailyCommands: buildDailyCommands(config),
    configFiles,
    frontendEnvExample: envFiles.frontendEnvExample,
    backendEnvExample: envFiles.backendEnvExample,
    folderTree: blueprint.folderTree,
    directoryGuide: blueprint.directoryGuide,
    directAgentsFiles,
    verifiedPackages: buildVerifiedPackages(config),
  };
}
