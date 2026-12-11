import { detectCompatibilityIssues } from "@/lib/reconcile-config";
import type { GeneratedBuilderOutput, ProjectSetupConfig } from "@/types";
import {
  buildAgentMasterPrompt,
  buildAgentRulesOnlyPrompt,
  buildDirectAgentsFiles,
  buildStackBadges,
} from "./ai-prompts";
import { buildCliCommands } from "./cli-commands";
import { buildConfigFiles } from "./config-files";
import { buildDailyCommands } from "./daily-commands-gen";
import { buildDockerFiles } from "./docker-files";
import { buildEnvFiles } from "./env-files";
import { buildFeaturePrompts } from "./feature-prompts";
import { buildFolderBlueprint } from "./folder-tree";
import { buildVerifiedPackages } from "./package-audit";

export function generateBuilderOutput(
  config: ProjectSetupConfig,
): GeneratedBuilderOutput {
  const stackBadges = buildStackBadges(config);
  const issues = detectCompatibilityIssues(config);
  const cli = buildCliCommands(config);
  const configFiles = [
    ...buildDockerFiles(config),
    ...buildConfigFiles(config),
  ];
  const envFiles = buildEnvFiles(config);
  const blueprint = buildFolderBlueprint(config);
  const directAgentsFiles = buildDirectAgentsFiles(config, stackBadges);

  const masterInput = {
    config,
    stackBadges,
    installFrontendCommand: cli.installFrontendCommand,
    installBackendCommand: cli.installBackendCommand,
    folderTree: blueprint.folderTree,
    directoryGuide: blueprint.directoryGuide,
    configFiles,
    frontendEnvExample: envFiles.frontendEnvExample,
    backendEnvExample: envFiles.backendEnvExample,
    directAgentsFiles,
  };

  return {
    stackBadges,
    issues,
    createCommand: cli.createCommand,
    installFrontendCommand: cli.installFrontendCommand,
    installBackendCommand: cli.installBackendCommand,
    runCommands: cli.runCommands,
    dailyCommands: buildDailyCommands(config),
    configFiles,
    frontendEnvExample: envFiles.frontendEnvExample,
    backendEnvExample: envFiles.backendEnvExample,
    folderTree: blueprint.folderTree,
    directoryGuide: blueprint.directoryGuide,
    agentMasterPrompt: buildAgentMasterPrompt(masterInput),
    agentRulesOnlyPrompt: buildAgentRulesOnlyPrompt(masterInput),
    directAgentsFiles,
    featurePrompts: buildFeaturePrompts(config),
    verifiedPackages: buildVerifiedPackages(config),
  };
}
