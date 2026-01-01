# PandaCSS Plugin Boilerplate - Usage Guide

## Overview

This boilerplate provides a complete setup for creating PandaCSS plugins with:

- **Plugin Factory**: Type-safe `createPlugin()` function with full TypeScript support
- **Interactive CLI**: Beautiful terminal wizard for quick setup
- **Build System**: Pre-configured with tsdown for optimal bundling
- **Example Hooks**: Reference implementations of common plugin patterns

## Quick Start

### 1. Initialize Your Plugin

Run the interactive wizard to customize your plugin:

```bash
pnpm cli
# or
pnpm cli init
```

The wizard will ask you:
- Plugin name (validates npm package naming)
- Description
- Author details
- Git repository preferences

### 2. Implement Your Plugin

Edit `/Users/jordan/workspace/github.com/panda-plugin-start/src/index.ts`:

```typescript
import { createPlugin } from "./lib/plugin-factory";

export const myAwesomePlugin = createPlugin({
  name: "@me/panda-plugin-awesome",
  description: "Does something awesome",
  hooks: {
    "config:resolved": (args) => {
      // Modify the config after it's been resolved
      args.config.eject = true;
    },
    "tokens:created": ({ configure }) => {
      // Configure token processing
      configure({
        formatTokenName: (path) => "$" + path.join("-"),
      });
    },
  },
});
```

### 3. Build

```bash
pnpm build
```

### 4. Test in a PandaCSS Project

```typescript
// panda.config.ts
import { defineConfig } from "@pandacss/dev";
import { myAwesomePlugin } from "@me/panda-plugin-awesome";

export default defineConfig({
  plugins: [myAwesomePlugin],
  // ... rest of your config
});
```

## Plugin Factory API

### `createPlugin(options)`

Creates a PandaCSS plugin with the specified configuration.

**Parameters:**

```typescript
interface CreatePluginOptions {
  /**
   * The name of the plugin
   */
  name: string;

  /**
   * Plugin description (optional)
   */
  description?: string;

  /**
   * Plugin hooks to register
   */
  hooks?: PandaPlugin["hooks"];
}
```

**Returns:** `PandaPlugin`

**Example:**

```typescript
export const tokenFormatterPlugin = createPlugin({
  name: "token-formatter",
  description: "Custom token formatting",
  hooks: {
    "tokens:created": ({ configure }) => {
      configure({
        formatTokenName: (path) => "$" + path.join("-"),
      });
    },
  },
});
```

## Available Hooks

PandaCSS provides several lifecycle hooks for plugins:

### `config:resolved`

Called when the config has been fully resolved.

```typescript
"config:resolved": (args) => {
  // args.config is the resolved configuration
  args.config.eject = true;

  if (!args.config.presets) {
    args.config.presets = [];
  }
}
```

### `tokens:created`

Called when tokens are created.

```typescript
"tokens:created": ({ configure }) => {
  configure({
    formatTokenName: (path) => path.join("-"),
  });
}
```

### `context:created`

Called when the Panda context is created.

```typescript
"context:created": (args) => {
  // Access the context and modify it
  console.log("Context created:", args.context);
}
```

### `codegen:prepare`

Called before code generation starts.

```typescript
"codegen:prepare": (args) => {
  // Prepare for code generation
  console.log("Preparing codegen...");
}
```

### `cssgen:done`

Called when CSS generation is complete.

```typescript
"cssgen:done": ({ artifact, content }) => {
  // Process the generated CSS
  console.log(`Generated ${artifact.id}`);
}
```

## Examples

### Example 1: Preset Injector

Automatically inject presets into the configuration:

```typescript
export const presetInjectorPlugin = createPlugin({
  name: "preset-injector",
  description: "Automatically injects presets",
  hooks: {
    "config:resolved": (args) => {
      if (!args.config.presets) {
        args.config.presets = [];
      }

      args.config.presets.push("@pandacss/preset-base");
    },
  },
});
```

### Example 2: Token Prefix

Add a prefix to all token names:

```typescript
export const tokenPrefixPlugin = createPlugin({
  name: "token-prefix",
  description: "Adds prefix to all tokens",
  hooks: {
    "tokens:created": ({ configure }) => {
      configure({
        formatTokenName: (path) => `app-${path.join("-")}`,
      });
    },
  },
});
```

### Example 3: Custom Conditions

Add custom conditions to the configuration:

```typescript
export const customConditionsPlugin = createPlugin({
  name: "custom-conditions",
  description: "Adds custom breakpoint conditions",
  hooks: {
    "config:resolved": (args) => {
      args.config.conditions = {
        ...args.config.conditions,
        xs: "@media (min-width: 375px)",
        xxl: "@media (min-width: 1920px)",
      };
    },
  },
});
```

### Example 4: Theme Validator

Validate theme configuration:

```typescript
export const themeValidatorPlugin = createPlugin({
  name: "theme-validator",
  description: "Validates theme configuration",
  hooks: {
    "config:resolved": (args) => {
      const { theme } = args.config;

      if (!theme?.tokens?.colors) {
        console.warn("⚠️ No color tokens defined!");
      }

      if (!theme?.tokens?.spacing) {
        console.warn("⚠️ No spacing tokens defined!");
      }
    },
  },
});
```

## CLI Commands

### `panda-plugin init`

Interactive wizard to set up your plugin.

```bash
pnpm cli init
```

### Development Commands

```bash
# Run CLI in development
pnpm cli

# Build the plugin
pnpm build

# Watch mode for development
pnpm dev

# Run tests
pnpm test
```

## Publishing Your Plugin

1. **Update package.json** with your plugin details (done by CLI wizard)

2. **Build the plugin:**
   ```bash
   pnpm build
   ```

3. **Test locally:**
   ```bash
   pnpm link
   # In your test project:
   pnpm link @your-scope/your-plugin
   ```

4. **Publish to npm:**
   ```bash
   npm publish
   ```

## TypeScript Support

The plugin factory includes full TypeScript support:

```typescript
import type { CreatePluginOptions, PandaPlugin } from "@me/panda-plugin-awesome";

// Type-safe plugin creation
const plugin: PandaPlugin = createPlugin({
  name: "typed-plugin",
  hooks: {
    // Fully typed hook arguments
    "config:resolved": (args) => {
      // args.config has full type information
    },
  },
});
```

## Advanced Patterns

### Composing Multiple Plugins

```typescript
export const composedPlugin = createPlugin({
  name: "composed",
  hooks: {
    "config:resolved": (args) => {
      // Call multiple plugin behaviors
      presetInjector(args);
      themeValidator(args);
    },
  },
});
```

### Configurable Plugins

```typescript
export const createConfigurablePlugin = (options: {
  prefix?: string;
}) => createPlugin({
  name: "configurable",
  hooks: {
    "tokens:created": ({ configure }) => {
      configure({
        formatTokenName: (path) =>
          options.prefix
            ? `${options.prefix}-${path.join("-")}`
            : path.join("-"),
      });
    },
  },
});

// Usage:
const myPlugin = createConfigurablePlugin({ prefix: "app" });
```

## Troubleshooting

### Build Errors

If you encounter build errors:

```bash
# Clean and rebuild
rm -rf dist node_modules
pnpm install
pnpm build
```

### Type Errors

Ensure you have the correct PandaCSS types installed:

```bash
pnpm add -D @pandacss/types @pandacss/dev
```

### CLI Issues

If the CLI doesn't work:

```bash
# Rebuild
pnpm build

# Run directly with tsx in development
pnpm cli
```

## Resources

- [PandaCSS Documentation](https://panda-css.com)
- [Plugin API Reference](https://panda-css.com/docs/references/config#plugins)
- [Hook Lifecycle](https://panda-css.com/docs/concepts/hooks)

## Support

For issues or questions:
- Open an issue on GitHub
- Check the PandaCSS Discord community
- Review the example plugins in this repository
