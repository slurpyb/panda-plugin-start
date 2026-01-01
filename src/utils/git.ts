/**
 * Git utilities for the PandaCSS plugin wizard
 */

import { execSync } from "child_process";
import { existsSync } from "fs";
import { join } from "path";

/**
 * Check if the current directory is a git repository
 */
export function isGitRepository(dir: string = process.cwd()): boolean {
  return existsSync(join(dir, ".git"));
}

/**
 * Get the current git remote origin URL
 */
export function getOriginUrl(dir: string = process.cwd()): string | null {
  try {
    const result = execSync("git remote get-url origin", {
      cwd: dir,
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "pipe"],
    });
    return result.trim() || null;
  } catch {
    return null;
  }
}

/**
 * Get all configured remotes
 */
export function getRemotes(
  dir: string = process.cwd()
): Array<{ name: string; url: string }> {
  try {
    const result = execSync("git remote -v", {
      cwd: dir,
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "pipe"],
    });

    const remotes = new Map<string, string>();

    result.split("\n").forEach((line) => {
      const match = line.match(/^(\S+)\s+(\S+)\s+\(fetch\)$/);
      if (match) {
        remotes.set(match[1], match[2]);
      }
    });

    return Array.from(remotes.entries()).map(([name, url]) => ({ name, url }));
  } catch {
    return [];
  }
}

/**
 * Check if a remote with the given name exists
 */
export function hasRemote(
  remoteName: string,
  dir: string = process.cwd()
): boolean {
  const remotes = getRemotes(dir);
  return remotes.some((r) => r.name === remoteName);
}

/**
 * Remove the .git directory and reinitialize
 */
export function reinitializeGit(dir: string = process.cwd()): void {
  execSync("rm -rf .git", { cwd: dir, stdio: "pipe" });
  execSync("git init", { cwd: dir, stdio: "pipe" });
}

/**
 * Rename origin to upstream and optionally set a new origin
 */
export function renameOriginToUpstream(dir: string = process.cwd()): void {
  try {
    execSync("git remote rename origin upstream", {
      cwd: dir,
      stdio: "pipe",
    });
  } catch (error) {
    // Remote might not exist, which is fine
  }
}

/**
 * Add a new remote
 */
export function addRemote(
  name: string,
  url: string,
  dir: string = process.cwd()
): void {
  execSync(`git remote add ${name} ${url}`, {
    cwd: dir,
    stdio: "pipe",
  });
}

/**
 * Set a remote URL
 */
export function setRemoteUrl(
  name: string,
  url: string,
  dir: string = process.cwd()
): void {
  execSync(`git remote set-url ${name} ${url}`, {
    cwd: dir,
    stdio: "pipe",
  });
}

/**
 * Remove a remote
 */
export function removeRemote(
  name: string,
  dir: string = process.cwd()
): void {
  try {
    execSync(`git remote remove ${name}`, {
      cwd: dir,
      stdio: "pipe",
    });
  } catch {
    // Remote might not exist
  }
}

/**
 * Get current branch name
 */
export function getCurrentBranch(dir: string = process.cwd()): string | null {
  try {
    const result = execSync("git branch --show-current", {
      cwd: dir,
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "pipe"],
    });
    return result.trim() || null;
  } catch {
    return null;
  }
}

/**
 * Check if there are uncommitted changes
 */
export function hasUncommittedChanges(dir: string = process.cwd()): boolean {
  try {
    const result = execSync("git status --porcelain", {
      cwd: dir,
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "pipe"],
    });
    return result.trim().length > 0;
  } catch {
    return false;
  }
}

/**
 * Create initial commit
 */
export function createInitialCommit(
  message: string = "Initial commit",
  dir: string = process.cwd()
): void {
  execSync("git add -A", { cwd: dir, stdio: "pipe" });
  execSync(`git commit -m "${message}"`, { cwd: dir, stdio: "pipe" });
}

/**
 * Fetch from a specific remote
 */
export function fetchRemote(
  remoteName: string,
  dir: string = process.cwd()
): void {
  execSync(`git fetch ${remoteName}`, {
    cwd: dir,
    stdio: "pipe",
  });
}

export interface GitSetupOptions {
  /**
   * Keep existing git history and add template as upstream
   */
  keepHistory: boolean;

  /**
   * URL of the template repository (for upstream)
   */
  templateUrl?: string;

  /**
   * New origin URL for the user's repository
   */
  newOriginUrl?: string;
}

/**
 * Set up git for the new plugin project
 */
export function setupGitForPlugin(
  options: GitSetupOptions,
  dir: string = process.cwd()
): void {
  const { keepHistory, templateUrl, newOriginUrl } = options;

  if (keepHistory && templateUrl) {
    // Rename origin to upstream so user can pull template updates
    const currentOrigin = getOriginUrl(dir);

    if (currentOrigin) {
      renameOriginToUpstream(dir);
    }

    // If user provided a new origin, add it
    if (newOriginUrl) {
      addRemote("origin", newOriginUrl, dir);
    }
  } else {
    // Fresh start - remove existing git and reinitialize
    reinitializeGit(dir);

    // If user provided a new origin, add it
    if (newOriginUrl) {
      addRemote("origin", newOriginUrl, dir);
    }
  }
}
