/**
 * Type definitions for PandaCSS Plugin Boilerplate
 *
 * This file provides comprehensive TypeScript types for building
 * PandaCSS plugins with excellent developer experience.
 *
 * Features TypeScript 5.x capabilities:
 * - Const type parameters for better inference
 * - satisfies operator for type validation
 * - NoInfer for preventing unwanted inference
 * - Template literal types for hook names
 * - Advanced utility types for DX
 */

import type {
  Preset,
  PandaPlugin,
  PandaHooks,
  UserConfig,
  ConfigResolvedHookArgs,
  TokenCreatedHookArgs,
  UtilityCreatedHookArgs,
  ContextCreatedHookArgs,
  ConfigChangeHookArgs,
  ParserResultBeforeHookArgs,
  ParserResultAfterHookArgs,
  CodegenPrepareHookArgs,
  CodegenDoneHookArgs,
  CssgenDoneHookArgs,
  Artifact,
  HooksApiInterface,
} from "@pandacss/types";

// ============================================================================
// Core Plugin Types with Generic Extension Support
// ============================================================================

/**
 * Options for configuring a PandaCSS plugin with extensibility
 * @template TOptions - Custom options type for plugin-specific configuration
 * @template TContext - Custom context type shared across hooks
 */
export interface PandaPluginOptions<
  TOptions extends Record<string, unknown> = Record<string, unknown>,
  TContext extends Record<string, unknown> = Record<string, unknown>
> {
  /**
   * Presets to include with the plugin
   * Can be preset names (strings), Preset objects, or Promise<Preset>
   */
  presets?: Array<string | Preset | Promise<Preset>>;

  /**
   * Custom plugin-specific options
   * Use generics to define your own option schema
   */
  options?: TOptions;

  /**
   * Shared context accessible across all hooks
   * Useful for maintaining state between hook invocations
   */
  context?: TContext;

  /**
   * Enable debug logging for plugin operations
   * @default false
   */
  debug?: boolean;
}

/**
 * Extended plugin options with all configuration
 * @template THooks - Hook types for better inference
 */
export interface CreatePluginOptions<THooks extends Partial<PandaHooks> = Partial<PandaHooks>> {
  /**
   * The unique name of the plugin (should be npm package name)
   * @example "@myorg/panda-plugin-awesome"
   */
  name: string;

  /**
   * Optional description of what the plugin does
   */
  description?: string;

  /**
   * Plugin hooks to register
   * @see https://panda-css.com/docs/concepts/hooks
   */
  hooks?: THooks;
}

// ============================================================================
// Hook Types
// ============================================================================

/**
 * All available PandaCSS hook names as a union type
 */
export type PandaHookName =
  | "config:resolved"
  | "preset:resolved"
  | "tokens:created"
  | "utility:created"
  | "context:created"
  | "config:change"
  | "parser:before"
  | "parser:after"
  | "codegen:prepare"
  | "codegen:done"
  | "cssgen:done";

/**
 * Extract the arguments type for a specific hook
 * Uses PandaHooks directly for better type inference
 */
export type HookArgs<T extends PandaHookName> = T extends keyof PandaHooks
  ? Parameters<PandaHooks[T]>[0]
  : never;

/**
 * Extract the return type for a specific hook
 * Uses PandaHooks directly for better type inference
 */
export type HookReturn<T extends PandaHookName> = T extends keyof PandaHooks
  ? ReturnType<PandaHooks[T]>
  : never;

// ============================================================================
// Utility Types
// ============================================================================

/**
 * Make specific properties of a type required
 */
export type RequireKeys<T, K extends keyof T> = T & Required<Pick<T, K>>;

/**
 * Make specific properties of a type optional
 */
export type OptionalKeys<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

/**
 * Deep partial type for nested objects
 */
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

/**
 * Extract only function properties from a type
 */
export type FunctionProperties<T> = {
  [K in keyof T]: T[K] extends (...args: any[]) => any ? K : never;
}[keyof T];

// ============================================================================
// Plugin Factory Types
// ============================================================================

/**
 * Simple factory function type for creating plugins
 */
export type SimplePluginFactory = <T extends CreatePluginOptions>(
  options: T
) => PandaPlugin;

/**
 * Plugin with guaranteed hooks object
 */
export type PluginWithHooks = PandaPlugin & {
  hooks: NonNullable<PandaPlugin["hooks"]>;
};

// ============================================================================
// Config Manipulation Types
// ============================================================================

/**
 * Utility type for config paths (dot notation)
 * @example "theme.tokens.colors" | "patterns.stack"
 */
export type ConfigPath = string;

/**
 * Options for the utils.omit function in hooks
 */
export interface OmitOptions {
  /**
   * Paths to omit from the config
   * @example ["patterns.stack", "theme.tokens.colors.primary"]
   */
  paths: ConfigPath[];
}

// ============================================================================
// Token Types
// ============================================================================

/**
 * Token formatter function type
 */
export type TokenFormatter = (path: string[]) => string;

/**
 * CSS variable formatter function type
 */
export type CssVarFormatter = (path: string[]) => string;

/**
 * Hash function type for utility classes
 */
export type HashFunction = (
  paths: string[],
  toHash: (value: string) => string
) => string;

/**
 * Token configuration options
 */
export interface TokenConfigureOptions {
  formatTokenName?: TokenFormatter;
  formatCssVar?: CssVarFormatter;
}

/**
 * Utility configuration options
 */
export interface UtilityConfigureOptions {
  toHash?: HashFunction;
}

// ============================================================================
// Parser Configuration Types
// ============================================================================

/**
 * Tag matcher function for JSX extraction
 */
export type TagMatcher = (tag: string) => boolean;

/**
 * Tag property matcher function for JSX extraction
 */
export type TagPropMatcher = (tag: string, prop: string) => boolean;

/**
 * Parser configuration options
 */
export interface ParserConfigureOptions {
  matchTag?: TagMatcher;
  matchTagProp?: TagPropMatcher;
}

// ============================================================================
// Advanced TypeScript 5.x Utility Types
// ============================================================================

/**
 * NoInfer helper to prevent unwanted type inference in generics
 * Useful for constraining generic parameters
 */
export type NoInfer<T> = [T][T extends unknown ? 0 : never];

/**
 * Prettify complex types for better IDE tooltips
 * Flattens intersection types for readability
 */
export type Prettify<T> = {
  [K in keyof T]: T[K];
} & {};

/**
 * Require at least one property from a set
 * @example RequireAtLeastOne<{a?: string, b?: number}, 'a' | 'b'>
 */
export type RequireAtLeastOne<T, Keys extends keyof T = keyof T> = Pick<
  T,
  Exclude<keyof T, Keys>
> &
  {
    [K in Keys]-?: Required<Pick<T, K>> & Partial<Pick<T, Exclude<Keys, K>>>;
  }[Keys];

/**
 * Require exactly one property from a set (XOR)
 * @example RequireExactlyOne<{a?: string, b?: number}, 'a' | 'b'>
 */
export type RequireExactlyOne<T, Keys extends keyof T = keyof T> = Pick<
  T,
  Exclude<keyof T, Keys>
> &
  {
    [K in Keys]-?: Required<Pick<T, K>> & Partial<Record<Exclude<Keys, K>, never>>;
  }[Keys];

/**
 * Type-safe omit that preserves the rest of the object structure
 */
export type StrictOmit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;

/**
 * Type-safe pick that ensures keys exist
 */
export type StrictPick<T, K extends keyof T> = Pick<T, K>;

/**
 * Make all properties mutable (removes readonly)
 */
export type Mutable<T> = {
  -readonly [P in keyof T]: T[P];
};

/**
 * Deep readonly type
 */
export type DeepReadonly<T> = {
  readonly [P in keyof T]: T[P] extends object ? DeepReadonly<T[P]> : T[P];
};

/**
 * Extract async return type (unwrap Promise)
 */
export type AsyncReturnType<T extends (...args: any) => Promise<any>> = T extends (
  ...args: any
) => Promise<infer R>
  ? R
  : never;

/**
 * Make properties readonly conditionally
 */
export type ConditionalReadonly<T, K extends keyof T> = Omit<T, K> & Readonly<Pick<T, K>>;

// ============================================================================
// Hook Handler Types with Context Support
// ============================================================================

/**
 * Type-safe hook handler with context
 * @template THook - The hook name
 * @template TContext - Custom context type
 */
export type HookHandler<
  THook extends PandaHookName,
  TContext extends Record<string, unknown> = Record<string, unknown>
> = (args: HookArgs<THook>, context?: TContext) => HookReturn<THook>;

/**
 * Map of hook handlers with optional context
 * @template TContext - Custom context type shared across hooks
 */
export type HookHandlers<TContext extends Record<string, unknown> = Record<string, unknown>> = {
  [THook in PandaHookName]?: HookHandler<THook, TContext>;
};

/**
 * Async-compatible hook handler
 */
export type AsyncHookHandler<
  THook extends PandaHookName,
  TContext extends Record<string, unknown> = Record<string, unknown>
> = (
  args: HookArgs<THook>,
  context?: TContext
) => Promise<Awaited<HookReturn<THook>>> | HookReturn<THook>;

// ============================================================================
// Plugin Factory and Builder Types
// ============================================================================

/**
 * Factory function to create a typed plugin
 * @template TOptions - Custom options type
 * @template TContext - Custom context type
 */
export type PluginFactory<
  TOptions extends Record<string, unknown> = Record<string, unknown>,
  TContext extends Record<string, unknown> = Record<string, unknown>
> = (options?: PandaPluginOptions<TOptions, TContext>) => PandaPlugin;

/**
 * Plugin builder with fluent API for better DX
 * @template TOptions - Custom options type
 * @template TContext - Custom context type
 */
export interface PluginBuilder<
  TOptions extends Record<string, unknown> = Record<string, unknown>,
  TContext extends Record<string, unknown> = Record<string, unknown>
> {
  /**
   * Set plugin name
   */
  name(name: string): this;

  /**
   * Register a single hook handler
   */
  hook<THook extends PandaHookName>(hookName: NoInfer<THook>, handler: HookHandler<THook, TContext>): this;

  /**
   * Register multiple hooks at once
   */
  hooks(handlers: Partial<PandaHooks>): this;

  /**
   * Add initialization logic
   */
  init(fn: (options: TOptions) => TContext | Promise<TContext>): this;

  /**
   * Build the final plugin object
   */
  build(): PandaPlugin;
}

/**
 * Plugin with options schema for runtime validation
 */
export interface TypedPlugin<TOptions extends Record<string, unknown>> extends PandaPlugin {
  /**
   * Options schema for validation
   */
  optionsSchema?: {
    validate: (options: unknown) => options is TOptions;
    default: TOptions;
  };
}

// ============================================================================
// Artifact Manipulation Types
// ============================================================================

/**
 * Artifact ID type for better autocomplete
 */
export type ArtifactId = Artifact["id"];

/**
 * Artifact files type (from files array)
 */
export type ArtifactFiles = Artifact["files"];

/**
 * Individual artifact file content
 */
export type ArtifactFile = ArtifactFiles[number];

/**
 * Helper to filter artifact files by extension
 * @template TExt - File extension like '.js' | '.d.ts'
 */
export type FilterFilesByExt<TExt extends string> = Extract<
  ArtifactFile,
  { file: `${string}${TExt}` }
>;

/**
 * Artifact transformer function
 */
export type ArtifactTransform = (artifact: Artifact) => Artifact | Promise<Artifact>;

/**
 * Batch artifact processor
 */
export type ArtifactBatchProcessor = (artifacts: Artifact[]) => Artifact[] | Promise<Artifact[]>;

// ============================================================================
// Enhanced Context Types
// ============================================================================

/**
 * Enhanced context with utility methods
 */
export interface EnhancedContext extends HooksApiInterface {
  /**
   * Plugin-specific data store
   */
  store: Map<string, unknown>;

  /**
   * Helper methods for data management
   */
  data: {
    get<T = unknown>(key: string): T | undefined;
    set<T = unknown>(key: string, value: T): void;
    has(key: string): boolean;
    delete(key: string): boolean;
    clear(): void;
  };
}

// ============================================================================
// Type Guards and Validators
// ============================================================================

/**
 * Type guard to check if a value is a valid hook name
 */
export function isValidHookName(name: string): name is PandaHookName {
  const validHooks: readonly PandaHookName[] = [
    "config:resolved",
    "preset:resolved",
    "tokens:created",
    "utility:created",
    "context:created",
    "config:change",
    "parser:before",
    "parser:after",
    "codegen:prepare",
    "codegen:done",
    "cssgen:done",
  ] as const;
  return validHooks.includes(name as PandaHookName);
}

/**
 * Type guard for PandaPlugin
 */
export function isPandaPlugin(value: unknown): value is PandaPlugin {
  return (
    typeof value === "object" &&
    value !== null &&
    "name" in value &&
    typeof (value as any).name === "string"
  );
}

// ============================================================================
// Configuration Helpers
// ============================================================================

/**
 * Config transformation function type
 */
export type ConfigTransform = (config: UserConfig) => UserConfig | Promise<UserConfig>;

/**
 * Config validator function type
 */
export type ConfigValidator = (config: UserConfig) => boolean | string | string[];

/**
 * Config modification helper interface
 */
export interface ConfigModifier {
  omit: <K extends string>(config: UserConfig, paths: K[]) => UserConfig;
  pick: <K extends string>(config: UserConfig, paths: K[]) => Partial<UserConfig>;
  merge: (target: UserConfig, source: DeepPartial<UserConfig>) => UserConfig;
  validate: (config: UserConfig, rules: ConfigValidator[]) => { valid: boolean; errors: string[] };
}

// ============================================================================
// Re-exports for convenience
// ============================================================================

export type {
  // Core types from @pandacss/types
  PandaPlugin,
  Preset,
  PandaHooks,
  UserConfig,
  Artifact,
  HooksApiInterface,
  // Hook argument types
  ConfigResolvedHookArgs,
  TokenCreatedHookArgs,
  UtilityCreatedHookArgs,
  ContextCreatedHookArgs,
  ConfigChangeHookArgs,
  ParserResultBeforeHookArgs,
  ParserResultAfterHookArgs,
  CodegenPrepareHookArgs,
  CodegenDoneHookArgs,
  CssgenDoneHookArgs,
};
