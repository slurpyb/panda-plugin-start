# PandaCSS Plugin Examples

This document contains real-world examples of PandaCSS plugins using the `createPlugin` factory.

## Table of Contents

1. [Basic Examples](#basic-examples)
2. [Token Manipulation](#token-manipulation)
3. [Configuration Enhancement](#configuration-enhancement)
4. [Code Generation](#code-generation)
5. [Advanced Patterns](#advanced-patterns)

## Basic Examples

### Hello World Plugin

The simplest possible plugin:

```typescript
import { createPlugin } from "@slurpyb/panda-plugin-start";

export const helloWorldPlugin = createPlugin({
  name: "hello-world",
  description: "Logs a greeting when config is resolved",
  hooks: {
    "config:resolved": () => {
      console.log("🐼 Hello from PandaCSS!");
    },
  },
});
```

### Eject Base Preset

Automatically ejects the base preset:

```typescript
export const ejectBasePlugin = createPlugin({
  name: "eject-base",
  description: "Automatically ejects @pandacss/preset-base",
  hooks: {
    "config:resolved": (args) => {
      args.config.eject = true;
    },
  },
});
```

## Token Manipulation

### Token Prefix

Add a prefix to all token names:

```typescript
export const createTokenPrefixPlugin = (prefix: string) => createPlugin({
  name: "token-prefix",
  description: `Adds '${prefix}' prefix to all token names`,
  hooks: {
    "tokens:created": ({ configure }) => {
      configure({
        formatTokenName: (path) => `${prefix}${path.join("-")}`,
      });
    },
  },
});

// Usage:
export const myPlugin = createTokenPrefixPlugin("app-");
// Tokens: app-colors-primary, app-spacing-4, etc.
```

### CSS Variable Format

Format tokens as CSS custom properties:

```typescript
export const cssVarPlugin = createPlugin({
  name: "css-var-format",
  description: "Formats tokens as CSS variables",
  hooks: {
    "tokens:created": ({ configure }) => {
      configure({
        formatTokenName: (path) => `--${path.join("-")}`,
      });
    },
  },
});

// Result: var(--colors-blue-500)
```

### Token Namespace

Add namespaces to different token types:

```typescript
export const tokenNamespacePlugin = createPlugin({
  name: "token-namespace",
  description: "Adds type-based namespacing to tokens",
  hooks: {
    "tokens:created": ({ configure }) => {
      configure({
        formatTokenName: (path, tokenType) => {
          const namespace = tokenType === "colors" ? "clr" :
                          tokenType === "spacing" ? "spc" :
                          tokenType === "sizes" ? "sz" : "tkn";
          return `${namespace}-${path.join("-")}`;
        },
      });
    },
  },
});

// Result: clr-blue-500, spc-4, sz-lg
```

## Configuration Enhancement

### Custom Breakpoints

Add custom responsive breakpoints:

```typescript
export const customBreakpointsPlugin = createPlugin({
  name: "custom-breakpoints",
  description: "Adds mobile-first breakpoints",
  hooks: {
    "config:resolved": (args) => {
      args.config.theme = {
        ...args.config.theme,
        breakpoints: {
          xs: "375px",
          sm: "640px",
          md: "768px",
          lg: "1024px",
          xl: "1280px",
          "2xl": "1536px",
          "3xl": "1920px",
        },
      };
    },
  },
});
```

### Dark Mode Support

Automatically configure dark mode:

```typescript
export const darkModePlugin = createPlugin({
  name: "dark-mode",
  description: "Configures dark mode with class strategy",
  hooks: {
    "config:resolved": (args) => {
      args.config.conditions = {
        ...args.config.conditions,
        dark: ".dark &",
        light: ".light &",
      };
    },
  },
});
```

### RTL Support

Add right-to-left support:

```typescript
export const rtlPlugin = createPlugin({
  name: "rtl-support",
  description: "Adds RTL/LTR directional conditions",
  hooks: {
    "config:resolved": (args) => {
      args.config.conditions = {
        ...args.config.conditions,
        rtl: "[dir=rtl] &",
        ltr: "[dir=ltr] &",
      };
    },
  },
});
```

### Preset Injector

Automatically inject specific presets:

```typescript
export const createPresetInjectorPlugin = (presets: string[]) => createPlugin({
  name: "preset-injector",
  description: "Automatically injects specified presets",
  hooks: {
    "config:resolved": (args) => {
      if (!args.config.presets) {
        args.config.presets = [];
      }
      args.config.presets.push(...presets);
    },
  },
});

// Usage:
export const myPresetsPlugin = createPresetInjectorPlugin([
  "@pandacss/preset-base",
  "@pandacss/preset-panda",
]);
```

## Code Generation

### Custom Utilities

Add custom utility functions:

```typescript
export const customUtilitiesPlugin = createPlugin({
  name: "custom-utilities",
  description: "Adds custom utility patterns",
  hooks: {
    "config:resolved": (args) => {
      args.config.utilities = {
        ...args.config.utilities,
        // Add text gradient utility
        textGradient: {
          className: "text-gradient",
          values: "gradients",
          transform: (value: string) => ({
            backgroundImage: value,
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            color: "transparent",
          }),
        },
      };
    },
  },
});
```

### Component Patterns

Add pre-configured component patterns:

```typescript
export const componentPatternsPlugin = createPlugin({
  name: "component-patterns",
  description: "Adds common component patterns",
  hooks: {
    "config:resolved": (args) => {
      args.config.patterns = {
        ...args.config.patterns,
        card: {
          transform: (props: any) => ({
            display: "flex",
            flexDirection: "column",
            borderRadius: "lg",
            boxShadow: "md",
            padding: "4",
            ...props,
          }),
        },
      };
    },
  },
});
```

## Advanced Patterns

### Theme Validator

Validate theme configuration and warn about issues:

```typescript
export const themeValidatorPlugin = createPlugin({
  name: "theme-validator",
  description: "Validates theme configuration",
  hooks: {
    "config:resolved": (args) => {
      const { theme } = args.config;
      const warnings: string[] = [];

      // Check for required token types
      const requiredTokens = ["colors", "spacing", "fontSizes"];
      requiredTokens.forEach((tokenType) => {
        if (!theme?.tokens?.[tokenType]) {
          warnings.push(`Missing ${tokenType} tokens`);
        }
      });

      // Check for semantic tokens
      if (!theme?.semanticTokens) {
        warnings.push("No semantic tokens defined");
      }

      // Report warnings
      if (warnings.length > 0) {
        console.warn("⚠️ Theme validation warnings:");
        warnings.forEach((w) => console.warn(`  - ${w}`));
      }
    },
  },
});
```

### Performance Monitor

Monitor and log plugin performance:

```typescript
export const performanceMonitorPlugin = createPlugin({
  name: "performance-monitor",
  description: "Monitors build performance",
  hooks: {
    "codegen:prepare": () => {
      console.time("⏱️  Code generation");
    },
    "cssgen:done": () => {
      console.timeEnd("⏱️  Code generation");
    },
  },
});
```

### Auto-Import Plugin

Automatically configure imports:

```typescript
export const autoImportPlugin = createPlugin({
  name: "auto-import",
  description: "Configures automatic imports",
  hooks: {
    "config:resolved": (args) => {
      args.config.importMap = {
        ...args.config.importMap,
        css: "@/styled-system/css",
        recipes: "@/styled-system/recipes",
        patterns: "@/styled-system/patterns",
      };
    },
  },
});
```

### Multi-Theme Support

Enable multiple theme configurations:

```typescript
export const multiThemePlugin = createPlugin({
  name: "multi-theme",
  description: "Supports multiple theme variants",
  hooks: {
    "config:resolved": (args) => {
      // Add theme conditions
      args.config.conditions = {
        ...args.config.conditions,
        themeBlue: '[data-theme="blue"] &',
        themeGreen: '[data-theme="green"] &',
        themeRed: '[data-theme="red"] &',
      };

      // Add semantic tokens for each theme
      args.config.theme = {
        ...args.config.theme,
        semanticTokens: {
          colors: {
            primary: {
              value: {
                _themeBlue: "{colors.blue.500}",
                _themeGreen: "{colors.green.500}",
                _themeRed: "{colors.red.500}",
              },
            },
          },
        },
      };
    },
  },
});
```

### Debug Plugin

Add debugging utilities:

```typescript
export const debugPlugin = createPlugin({
  name: "debug",
  description: "Adds debugging utilities and logging",
  hooks: {
    "config:resolved": (args) => {
      console.log("🔍 PandaCSS Debug Info:");
      console.log("  - Presets:", args.config.presets?.length || 0);
      console.log("  - Utilities:", Object.keys(args.config.utilities || {}).length);
      console.log("  - Patterns:", Object.keys(args.config.patterns || {}).length);
      console.log("  - Conditions:", Object.keys(args.config.conditions || {}).length);
    },
    "tokens:created": ({ tokens }) => {
      console.log("🎨 Token Categories:", Object.keys(tokens));
    },
    "cssgen:done": ({ artifact, content }) => {
      console.log(`📦 Generated: ${artifact.id} (${content.length} bytes)`);
    },
  },
});
```

## Composing Plugins

### Plugin Composition Helper

Create a utility to compose multiple plugins:

```typescript
export const composePlugins = (...plugins: PandaPlugin[]): PandaPlugin => {
  return createPlugin({
    name: "composed-plugin",
    description: "Composed from multiple plugins",
    hooks: {
      "config:resolved": (args) => {
        plugins.forEach((plugin) => {
          plugin.hooks?.["config:resolved"]?.(args);
        });
      },
      "tokens:created": (args) => {
        plugins.forEach((plugin) => {
          plugin.hooks?.["tokens:created"]?.(args);
        });
      },
      // Add other hooks as needed
    },
  });
};

// Usage:
export const myComposedPlugin = composePlugins(
  darkModePlugin,
  customBreakpointsPlugin,
  themeValidatorPlugin
);
```

## Testing Your Plugin

### Test Harness

```typescript
import { describe, it, expect } from "vitest";
import { myPlugin } from "./my-plugin";

describe("myPlugin", () => {
  it("should have correct name", () => {
    expect(myPlugin.name).toBe("my-plugin");
  });

  it("should modify config correctly", () => {
    const mockConfig = { presets: [] };
    const args = { config: mockConfig };

    myPlugin.hooks?.["config:resolved"]?.(args);

    expect(mockConfig.presets.length).toBeGreaterThan(0);
  });
});
```

## Resources

- [PandaCSS Plugin API](https://panda-css.com/docs/references/config#plugins)
- [Available Hooks](https://panda-css.com/docs/concepts/hooks)
- [Token Format](https://panda-css.com/docs/concepts/tokens)
