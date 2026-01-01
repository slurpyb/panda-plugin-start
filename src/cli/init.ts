import * as p from "@clack/prompts";
import { existsSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";
import { execSync } from "child_process";

/**
 * Validates npm package name
 * @see https://docs.npmjs.com/cli/v8/configuring-npm/package-json#name
 */
function validatePackageName(name: string): string | undefined {
  if (!name || name.length === 0) {
    return "Package name is required";
  }

  if (name.length > 214) {
    return "Package name must be 214 characters or less";
  }

  if (name.startsWith(".") || name.startsWith("_")) {
    return "Package name cannot start with . or _";
  }

  if (name !== name.toLowerCase()) {
    return "Package name must be lowercase";
  }

  const invalidChars = /[^a-z0-9\-_@\/]/;
  if (invalidChars.test(name)) {
    return "Package name can only contain lowercase letters, numbers, hyphens, underscores, @ and /";
  }

  return undefined;
}

/**
 * Validates email address
 */
function validateEmail(email: string): string | undefined {
  if (!email || email.length === 0) {
    return undefined; // Email is optional
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return "Please enter a valid email address";
  }

  return undefined;
}

/**
 * Checks if directory is a git repository
 */
function isGitRepo(cwd: string): boolean {
  try {
    execSync("git rev-parse --git-dir", { cwd, stdio: "pipe" });
    return true;
  } catch {
    return false;
  }
}

/**
 * Gets the current git remote URL
 */
function getGitRemoteUrl(cwd: string): string | null {
  try {
    const url = execSync("git remote get-url origin", { cwd, encoding: "utf-8" }).trim();
    return url;
  } catch {
    return null;
  }
}

/**
 * Initialize a new PandaCSS plugin with interactive prompts
 */
export async function initPlugin(cwd: string = process.cwd()) {
  console.clear();

  p.intro("🐼 PandaCSS Plugin Generator");

  const packageJsonPath = join(cwd, "package.json");

  if (!existsSync(packageJsonPath)) {
    p.outro("❌ No package.json found. Please run this command in a valid npm project.");
    process.exit(1);
  }

  const currentPackageJson = JSON.parse(readFileSync(packageJsonPath, "utf-8"));

  // Collect user inputs
  const pluginName = await p.text({
    message: "What is your plugin name?",
    placeholder: "@your-scope/panda-plugin-name",
    initialValue: currentPackageJson.name || "",
    validate: validatePackageName,
  });

  if (p.isCancel(pluginName)) {
    p.cancel("Operation cancelled.");
    process.exit(0);
  }

  const description = await p.text({
    message: "Plugin description:",
    placeholder: "A PandaCSS plugin that...",
    initialValue: currentPackageJson.description || "",
  });

  if (p.isCancel(description)) {
    p.cancel("Operation cancelled.");
    process.exit(0);
  }

  const authorName = await p.text({
    message: "Author name:",
    placeholder: "Your Name",
    initialValue: currentPackageJson.author?.split("<")[0]?.trim() || "",
  });

  if (p.isCancel(authorName)) {
    p.cancel("Operation cancelled.");
    process.exit(0);
  }

  const authorEmail = await p.text({
    message: "Author email (optional):",
    placeholder: "your.email@example.com",
    initialValue: currentPackageJson.author?.match(/<(.+)>/)?.[1] || "",
    validate: validateEmail,
  });

  if (p.isCancel(authorEmail)) {
    p.cancel("Operation cancelled.");
    process.exit(0);
  }

  // Handle git repository setup
  const gitRepo = isGitRepo(cwd);
  let gitAction: string | symbol = "keep";

  if (gitRepo) {
    const remoteUrl = getGitRemoteUrl(cwd);

    gitAction = await p.select({
      message: "Git repository detected. What would you like to do?",
      options: [
        { value: "keep", label: "Keep existing .git as-is" },
        { value: "upstream", label: `Add current origin as upstream (${remoteUrl || "unknown"})` },
        { value: "fresh", label: "Remove .git and initialize fresh repository" },
      ],
    });

    if (p.isCancel(gitAction)) {
      p.cancel("Operation cancelled.");
      process.exit(0);
    }
  }

  // Show spinner while processing
  const s = p.spinner();
  s.start("Setting up your plugin...");

  try {
    // Update package.json
    const updatedPackageJson = {
      ...currentPackageJson,
      name: pluginName as string,
      description: description as string,
      author: authorEmail
        ? `${authorName} <${authorEmail}>`
        : authorName as string,
      bin: {
        "panda-plugin": "./dist/cli/index.js"
      }
    };

    writeFileSync(packageJsonPath, JSON.stringify(updatedPackageJson, null, 2) + "\n");

    // Generate plugin scaffolding
    const pluginIndexPath = join(cwd, "src", "index.ts");
    const pluginContent = `import { createPlugin } from "./lib/plugin-factory";

export const ${(pluginName as string).replace(/[@\/\-]/g, "_")}Plugin = createPlugin({
  name: "${pluginName}",
  description: "${description}",
  hooks: {
    "config:resolved": (args) => {
      // Your plugin logic here
      console.log("🐼 ${pluginName} plugin loaded!");
    },
  },
});

export { createPlugin } from "./lib/plugin-factory";
export type { CreatePluginOptions, PandaPlugin } from "./lib/plugin-factory";
`;

    writeFileSync(pluginIndexPath, pluginContent);

    // Create plugin factory library
    const libDir = join(cwd, "src", "lib");
    if (!existsSync(libDir)) {
      execSync(`mkdir -p "${libDir}"`, { cwd });
    }

    const factoryPath = join(libDir, "plugin-factory.ts");
    const factoryContent = `import type { PandaPlugin } from "@pandacss/types";

export interface CreatePluginOptions {
  name: string;
  description?: string;
  hooks?: PandaPlugin["hooks"];
}

export function createPlugin(options: CreatePluginOptions): PandaPlugin {
  const { name, hooks = {} } = options;

  return {
    name,
    hooks,
  };
}

export type { PandaPlugin };
`;

    writeFileSync(factoryPath, factoryContent);

    // Handle git operations
    if (gitAction === "fresh") {
      execSync('rm -rf .git', { cwd });
      execSync('git init', { cwd });
      s.message("Initialized fresh git repository");
    } else if (gitAction === "upstream") {
      const remoteUrl = getGitRemoteUrl(cwd);
      if (remoteUrl) {
        try {
          execSync('git remote rename origin upstream', { cwd });
          s.message(`Renamed origin to upstream: ${remoteUrl}`);
        } catch (error) {
          s.message("Note: Could not rename remote (might already exist)");
        }
      }
    }

    s.stop("✅ Plugin setup complete!");

    p.note(
      `Next steps:

1. Install dependencies:
   pnpm install

2. Update src/index.ts with your plugin logic

3. Build your plugin:
   pnpm build

4. Test in a PandaCSS project:
   Add to panda.config.ts:

   import { ${(pluginName as string).replace(/[@\/\-]/g, "_")}Plugin } from "${pluginName}"

   export default defineConfig({
     plugins: [${(pluginName as string).replace(/[@\/\-]/g, "_")}Plugin],
   })
`,
      "Getting started"
    );

    p.outro("Happy coding! 🐼✨");
  } catch (error) {
    s.stop("❌ Setup failed");
    p.outro(`Error: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  }
}
