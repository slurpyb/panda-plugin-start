# PandaCSS Plugin CLI

Interactive CLI for scaffolding and managing PandaCSS plugins.

## Usage

### Initialize a new plugin

```bash
# Run the init wizard
pnpm cli

# Or explicitly
pnpm cli init
```

### What it does

The CLI wizard will:

1. **Collect plugin information:**
   - Plugin name (validates npm package naming)
   - Description
   - Author name and email

2. **Handle git repository:**
   - Detect existing `.git` directory
   - Offer options:
     - Keep existing git as-is
     - Add current origin as upstream (for pulling template updates)
     - Remove and initialize fresh repository

3. **Generate scaffolding:**
   - Update `package.json` with your information
   - Create plugin factory boilerplate
   - Set up proper TypeScript structure

4. **Next steps guidance:**
   - Installation instructions
   - Usage examples
   - Testing recommendations

## Development

```bash
# Run CLI in development
pnpm cli

# Build for distribution
pnpm build
```

## Example Output

```
🐼 PandaCSS Plugin Generator

? What is your plugin name? @acme/panda-plugin-awesome
? Plugin description: An awesome PandaCSS plugin
? Author name: John Doe
? Author email (optional): john@example.com
? Git repository detected. What would you like to do? Add current origin as upstream

✅ Plugin setup complete!

┌  Getting started
│
│  Next steps:
│
│  1. Install dependencies:
│     pnpm install
│
│  2. Update src/index.ts with your plugin logic
│
│  3. Build your plugin:
│     pnpm build
│
│  4. Test in a PandaCSS project:
│     Add to panda.config.ts:
│
│     import { acme_panda_plugin_awesomePlugin } from "@acme/panda-plugin-awesome"
│
│     export default defineConfig({
│       plugins: [acme_panda_plugin_awesomePlugin],
│     })
│
└

Happy coding! 🐼✨
```
