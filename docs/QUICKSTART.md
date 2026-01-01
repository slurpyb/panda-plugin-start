# Quick Start Guide

Get up and running with your PandaCSS plugin in under 5 minutes! 🚀

## Step 1: Initialize Your Plugin

Run the interactive wizard:

```bash
pnpm cli
```

You'll be asked:
- **Plugin name**: `@your-scope/panda-plugin-awesome`
- **Description**: "An awesome PandaCSS plugin"
- **Author**: Your name and email
- **Git setup**: Choose how to handle the existing .git

## Step 2: Review Generated Files

The wizard creates:

```
src/
├── index.ts              # Your plugin entry point
└── lib/
    └── plugin-factory.ts # Plugin factory
```

## Step 3: Customize Your Plugin

Open `/Users/jordan/workspace/github.com/panda-plugin-start/src/index.ts` and modify:

```typescript
import { createPlugin } from "./lib/plugin-factory";

export const myAwesomePlugin = createPlugin({
  name: "@me/panda-plugin-awesome",
  description: "Does something awesome",
  hooks: {
    "config:resolved": (args) => {
      // Add your custom logic here!
      console.log("🎉 Plugin loaded!");

      // Example: Add custom breakpoints
      args.config.theme = {
        ...args.config.theme,
        breakpoints: {
          xs: "375px",
          sm: "640px",
          md: "768px",
          lg: "1024px",
          xl: "1280px",
        },
      };
    },
  },
});
```

## Step 4: Build

```bash
pnpm build
```

Output:
```
✔ Build complete in 736ms
dist/
├── index.js        # Your plugin (1.14 kB)
├── index.d.ts      # TypeScript types
└── cli/            # CLI tools
```

## Step 5: Test Locally

### Option A: Link in Another Project

```bash
# In your plugin directory
pnpm link

# In your PandaCSS project
pnpm link @me/panda-plugin-awesome
```

### Option B: Use Directly

Copy the dist folder to test:

```bash
# In your PandaCSS project
pnpm add file:../panda-plugin-awesome
```

### Configure PandaCSS

```typescript
// panda.config.ts
import { defineConfig } from "@pandacss/dev";
import { myAwesomePlugin } from "@me/panda-plugin-awesome";

export default defineConfig({
  plugins: [myAwesomePlugin],

  // Your other config...
  preflight: true,
  include: ["./src/**/*.{ts,tsx,js,jsx}"],
  exclude: [],
});
```

## Step 6: Verify It Works

Run PandaCSS in your test project:

```bash
pnpm panda codegen
```

You should see your plugin's console log:
```
🎉 Plugin loaded!
```

## What's Next?

### Add More Hooks

```typescript
hooks: {
  "config:resolved": (args) => {
    // Modify config
  },
  "tokens:created": ({ configure }) => {
    // Format tokens
    configure({
      formatTokenName: (path) => "$" + path.join("-"),
    });
  },
  "cssgen:done": ({ artifact }) => {
    // Post-process CSS
    console.log(`Generated: ${artifact.id}`);
  },
}
```

### Make It Configurable

```typescript
export const createAwesomePlugin = (options: {
  prefix?: string;
  theme?: string;
}) => createPlugin({
  name: "@me/panda-plugin-awesome",
  hooks: {
    "config:resolved": (args) => {
      // Use options to customize behavior
      if (options.theme) {
        args.config.theme = { /* custom theme */ };
      }
    },
  },
});

// Usage:
const plugin = createAwesomePlugin({
  prefix: "app",
  theme: "dark"
});
```

### Add Tests

Create `/Users/jordan/workspace/github.com/panda-plugin-start/src/__tests__/plugin.test.ts`:

```typescript
import { describe, it, expect } from "vitest";
import { myAwesomePlugin } from "../index";

describe("myAwesomePlugin", () => {
  it("should have correct name", () => {
    expect(myAwesomePlugin.name).toBe("@me/panda-plugin-awesome");
  });

  it("should modify config", () => {
    const mockConfig = { theme: {} };
    const args = { config: mockConfig };

    myAwesomePlugin.hooks?.["config:resolved"]?.(args);

    expect(mockConfig.theme.breakpoints).toBeDefined();
  });
});
```

Run tests:
```bash
pnpm test
```

### Publish to npm

```bash
# 1. Update version
npm version patch

# 2. Build
pnpm build

# 3. Publish
npm publish
```

## Common Plugin Patterns

### 1. Token Formatter

```typescript
hooks: {
  "tokens:created": ({ configure }) => {
    configure({
      formatTokenName: (path) => `app-${path.join("-")}`,
    });
  },
}
```

### 2. Dark Mode Setup

```typescript
hooks: {
  "config:resolved": (args) => {
    args.config.conditions = {
      ...args.config.conditions,
      dark: ".dark &",
      light: ".light &",
    };
  },
}
```

### 3. Custom Utilities

```typescript
hooks: {
  "config:resolved": (args) => {
    args.config.utilities = {
      ...args.config.utilities,
      textGradient: {
        className: "text-gradient",
        values: "gradients",
        transform: (value: string) => ({
          backgroundImage: value,
          backgroundClip: "text",
          color: "transparent",
        }),
      },
    };
  },
}
```

## Troubleshooting

### Build Fails

```bash
# Clean and rebuild
rm -rf dist node_modules
pnpm install
pnpm build
```

### Plugin Not Loading

Check your panda.config.ts:
```typescript
// ❌ Wrong
plugins: ["@me/plugin"]

// ✅ Correct
import { myPlugin } from "@me/plugin"
plugins: [myPlugin]
```

### Type Errors

```bash
# Ensure PandaCSS types are installed
pnpm add -D @pandacss/types @pandacss/dev
```

## Resources

- 📖 [Full Usage Guide](/Users/jordan/workspace/github.com/panda-plugin-start/docs/USAGE.md)
- 💡 [Plugin Examples](/Users/jordan/workspace/github.com/panda-plugin-start/docs/EXAMPLES.md)
- 🔧 [Implementation Details](/Users/jordan/workspace/github.com/panda-plugin-start/docs/IMPLEMENTATION_SUMMARY.md)
- 🐼 [PandaCSS Docs](https://panda-css.com)

## Need Help?

- Check the [examples](/Users/jordan/workspace/github.com/panda-plugin-start/docs/EXAMPLES.md) for common patterns
- Review [PandaCSS plugin docs](https://panda-css.com/docs/references/config#plugins)
- Look at the example plugin in `/Users/jordan/workspace/github.com/panda-plugin-start/src/index.ts`

---

**That's it!** You now have a fully functional PandaCSS plugin. Happy coding! 🎉
