/**
 * Validation utilities for the PandaCSS plugin boilerplate
 */

/**
 * Validates an npm package name according to npm naming rules
 * @see https://github.com/npm/validate-npm-package-name
 */
export function validatePackageName(name: string): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Check for empty name
  if (!name || name.length === 0) {
    errors.push("Package name cannot be empty");
    return { valid: false, errors };
  }

  // Check length
  if (name.length > 214) {
    errors.push("Package name cannot exceed 214 characters");
  }

  // Check for leading dots or underscores
  if (name.startsWith(".") || name.startsWith("_")) {
    errors.push("Package name cannot start with a dot or underscore");
  }

  // Check for uppercase
  if (name !== name.toLowerCase()) {
    errors.push("Package name must be lowercase");
  }

  // Check for spaces
  if (/\s/.test(name)) {
    errors.push("Package name cannot contain spaces");
  }

  // Check for URL-unsafe characters
  const urlUnsafe = /[~'!()*]/;
  if (urlUnsafe.test(name)) {
    errors.push("Package name cannot contain URL-unsafe characters: ~'!()*");
  }

  // Check for non-URL-safe characters
  const encoded = encodeURIComponent(name);
  if (encoded !== name) {
    // Allow @ for scoped packages and / for scope separator
    const withoutScope = name.replace(/^@[^/]+\//, "");
    const encodedWithoutScope = encodeURIComponent(withoutScope);
    if (encodedWithoutScope !== withoutScope) {
      errors.push(
        "Package name can only contain URL-safe characters (except @ and / for scopes)"
      );
    }
  }

  // Validate scoped package format
  if (name.startsWith("@")) {
    const parts = name.split("/");
    if (parts.length !== 2) {
      errors.push(
        "Scoped package name must have exactly one slash (e.g., @scope/name)"
      );
    }
    if (parts[0] === "@" || parts[0].length < 2) {
      errors.push("Scope name must be at least 1 character");
    }
    if (!parts[1] || parts[1].length === 0) {
      errors.push("Package name after scope cannot be empty");
    }
  }

  // Check for node_modules or favicon.ico
  if (name === "node_modules" || name === "favicon.ico") {
    errors.push(`"${name}" is a reserved name`);
  }

  // Check for core module names (non-scoped only)
  const coreModules = [
    "http",
    "https",
    "fs",
    "path",
    "os",
    "crypto",
    "buffer",
    "stream",
    "events",
    "util",
    "url",
    "querystring",
    "assert",
    "child_process",
    "cluster",
    "console",
    "constants",
    "dgram",
    "dns",
    "domain",
    "net",
    "readline",
    "repl",
    "string_decoder",
    "sys",
    "timers",
    "tls",
    "tty",
    "v8",
    "vm",
    "zlib",
  ];

  if (!name.startsWith("@") && coreModules.includes(name)) {
    errors.push(`"${name}" is a Node.js core module name`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Suggests a valid package name based on input
 */
export function suggestPackageName(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      // Replace spaces and special chars with hyphens
      .replace(/[\s_~'!()*]+/g, "-")
      // Remove leading/trailing hyphens
      .replace(/^-+|-+$/g, "")
      // Collapse multiple hyphens
      .replace(/-{2,}/g, "-")
      // Remove any remaining invalid characters
      .replace(/[^a-z0-9-@/]/g, "") || "my-panda-plugin"
  );
}

/**
 * Validates a git remote URL
 */
export function validateGitUrl(url: string): boolean {
  // Support HTTPS and SSH git URLs
  const httpsPattern = /^https:\/\/.+\/.+\.git$/;
  const sshPattern = /^git@.+:.+\/.+\.git$/;
  const shortPattern = /^https:\/\/.+\/.+$/; // Without .git suffix

  return httpsPattern.test(url) || sshPattern.test(url) || shortPattern.test(url);
}

/**
 * Extracts repository name from a git URL
 */
export function extractRepoName(url: string): string | null {
  try {
    // Handle SSH URLs
    if (url.startsWith("git@")) {
      const match = url.match(/git@[^:]+:(.+)\.git$/);
      return match ? match[1].split("/").pop() || null : null;
    }

    // Handle HTTPS URLs
    const urlObj = new URL(url);
    const pathParts = urlObj.pathname.split("/").filter(Boolean);
    if (pathParts.length >= 2) {
      const repoName = pathParts[pathParts.length - 1];
      return repoName.replace(/\.git$/, "");
    }

    return null;
  } catch {
    return null;
  }
}
