import type { PandaPlugin } from "@pandacss/types";

/**
 * Options for creating a PandaCSS plugin
 */
export interface CreatePluginOptions {
  /**
   * The name of the plugin
   */
  name: string;

  /**
   * Plugin description
   */
  description?: string;

  /**
   * Plugin hooks to register
   * @see https://panda-css.com/docs/concepts/hooks
   */
  hooks?: PandaPlugin["hooks"];
}

/**
 * Creates a PandaCSS plugin with the specified configuration
 *
 * @example
 * ```ts
 * import { createPlugin } from "@slurpyb/panda-plugin-start";
 *
 * export const myPlugin = createPlugin({
 *   name: "my-awesome-plugin",
 *   description: "Does something cool",
 *   hooks: {
 *     "config:resolved": (args) => {
 *       // Your plugin logic here
 *     }
 *   }
 * });
 * ```
 */
export function createPlugin(options: CreatePluginOptions): PandaPlugin {
  const { name, hooks = {} } = options;

  return {
    name,
    hooks: {
      // Default example hooks (can be overridden)
      "config:resolved": (args) => {
        // Default behavior: eject base preset
        if (hooks["config:resolved"]) {
          hooks["config:resolved"](args);
        }
      },

      // Spread any additional hooks provided by the user
      ...hooks,
    },
  };
}

/**
 * Re-export types for convenience
 */
export type { PandaPlugin } from "@pandacss/types";

/**
 * Example plugin instance for reference
 * This can be removed when creating your own plugin
 */
export const examplePlugin = createPlugin({
  name: "@slurpyb/panda-plugin-start",
  description: "Example PandaCSS plugin",
  hooks: {
    "config:resolved": (args) => {
      // Example: Eject base preset
      args.config.eject = true;

      // Example: Ensure presets array exists
      if (!args.config.presets) {
        args.config.presets = [];
      }
    },
    "tokens:created": ({ configure }) => {
      // Example: Custom token formatting
      configure({
        formatTokenName: (path) => path.join("-"),
      });
    },
  },
});
