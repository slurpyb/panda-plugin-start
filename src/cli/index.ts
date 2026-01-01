#!/usr/bin/env node

import { Command } from "commander";
import { initPlugin } from "./init";

const program = new Command();

program
  .name("panda-plugin")
  .description("PandaCSS Plugin CLI - Scaffold and manage PandaCSS plugins")
  .version("0.0.1");

program
  .command("init")
  .description("Initialize a new PandaCSS plugin with interactive prompts")
  .action(async () => {
    await initPlugin(process.cwd());
  });

// Default to init if no command specified
if (!process.argv.slice(2).length) {
  initPlugin(process.cwd());
} else {
  program.parse(process.argv);
}
