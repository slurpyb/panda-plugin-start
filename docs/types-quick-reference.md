# PandaCSS Plugin Types - Quick Reference

## 🚀 Getting Started

```typescript
import type {
  PandaPlugin,
  PandaPluginOptions,
  HookArgs,
  HookReturn,
} from './src/types'
```

## 📦 Core Types

### Plugin Definition
```typescript
const plugin: PandaPlugin = {
  name: 'my-plugin',
  hooks: { /* ... */ }
}
```

### Plugin with Options
```typescript
interface MyOptions {
  enabled: boolean
  prefix?: string
}

const options: PandaPluginOptions<MyOptions> = {
  options: { enabled: true, prefix: '$' },
  presets: [],
  debug: false
}
```

## 🪝 All Hooks Reference

### Config Hooks
```typescript
// config:resolved - Modify config after preset merge
hooks: {
  'config:resolved': ({ config, utils, path, dependencies }) => {
    return utils.omit(config, ['patterns.stack'])
  }
}

// config:change - React to config file changes
hooks: {
  'config:change': ({ config, changes }) => {
    console.log('Config changed:', changes)
  }
}
```

### Token & Utility Hooks
```typescript
// tokens:created - Configure token engine
hooks: {
  'tokens:created': ({ configure }) => {
    configure({
      formatTokenName: (path) => `$${path.join('-')}`
    })
  }
}

// utility:created - Configure classname engine
hooks: {
  'utility:created': ({ configure }) => {
    configure({
      toHash: (paths, toHash) => {
        return paths.map(toHash).join('_')
      }
    })
  }
}
```

### Parser Hooks
```typescript
// parser:before - Transform before parsing
hooks: {
  'parser:before': ({ filePath, content, configure }) => {
    configure({
      matchTag: (tag) => tag !== 'Select.Content',
      matchTagProp: (tag, prop) => !(tag === 'Select.Content' && prop === 'position')
    })
    return content // or transformed content
  }
}

// parser:after - Modify extraction results
hooks: {
  'parser:after': ({ filePath, result }) => {
    // Add custom extraction results
  }
}
```

### Codegen Hooks
```typescript
// codegen:prepare - Modify files before writing
hooks: {
  'codegen:prepare': ({ artifacts, changed }) => {
    return artifacts.map(artifact => ({
      ...artifact,
      files: artifact.files.map(file => ({
        ...file,
        code: transformCode(file.code)
      }))
    }))
  }
}

// codegen:done - After codegen completes
hooks: {
  'codegen:done': ({ changed }) => {
    console.log('Generated:', changed)
  }
}
```

### CSS Generation Hook
```typescript
// cssgen:done - Transform final CSS
hooks: {
  'cssgen:done': ({ artifact, content }) => {
    if (artifact === 'styles.css') {
      return removeUnusedVars(content)
    }
  }
}
```

### Context Hook
```typescript
// context:created - Access Panda API
hooks: {
  'context:created': ({ ctx, logger }) => {
    const result = ctx.processor.css({ color: 'red' })
    logger.info('CSS:', result.toCss())
  }
}
```

## 🎯 Type Utilities

### Extract Hook Types
```typescript
// Get parameter types for any hook
type ConfigArgs = HookArgs<'config:resolved'>
type TokenArgs = HookArgs<'tokens:created'>

// Get return types
type ConfigReturn = HookReturn<'config:resolved'>
type ParserReturn = HookReturn<'parser:before'>
```

### Hook Handlers
```typescript
import type { HookHandler, AsyncHookHandler } from './src/types'

// Synchronous handler
const handler: HookHandler<'config:resolved'> = ({ config, utils }) => {
  return utils.omit(config, ['patterns.stack'])
}

// Async handler
const asyncHandler: AsyncHookHandler<'codegen:prepare'> = async ({ artifacts }) => {
  const transformed = await transformArtifacts(artifacts)
  return transformed
}
```

### With Context
```typescript
interface MyContext {
  cache: Map<string, any>
  count: number
}

const handler: HookHandler<'parser:after', MyContext> = (args, context) => {
  context?.cache.set(args.filePath, args.result)
  context.count++
}
```

## 🏗️ Plugin Factory

### Basic Factory
```typescript
import type { PluginFactory } from './src/types'

interface Options {
  prefix: string
}

const createPlugin: PluginFactory<Options> = (config) => ({
  name: 'my-plugin',
  hooks: {
    'tokens:created': ({ configure }) => {
      configure({
        formatTokenName: (path) =>
          `${config?.options?.prefix ?? ''}${path.join('-')}`
      })
    }
  }
})

// Usage
const plugin = createPlugin({
  options: { prefix: '$' }
})
```

### Builder Pattern
```typescript
import type { PluginBuilder } from './src/types'

const builder: PluginBuilder = {
  _name: '',
  _hooks: {},

  name(name: string) {
    this._name = name
    return this
  },

  hook(hookName, handler) {
    this._hooks[hookName] = handler
    return this
  },

  build() {
    return {
      name: this._name,
      hooks: this._hooks
    }
  }
}

// Usage
const plugin = builder
  .name('my-plugin')
  .hook('config:resolved', ({ config }) => config)
  .build()
```

## 🛠️ Common Patterns

### Remove Config Paths
```typescript
hooks: {
  'config:resolved': ({ config, utils }) => {
    return utils.omit(config, [
      'patterns.stack',
      'theme.tokens.colors.primary'
    ])
  }
}
```

### Prefix Token Names
```typescript
hooks: {
  'tokens:created': ({ configure }) => {
    configure({
      formatTokenName: (path) => `$${path.join('-')}`
    })
  }
}
```

### Custom Hash Function
```typescript
hooks: {
  'utility:created': ({ configure }) => {
    configure({
      toHash: (paths, toHash) => {
        return paths.map(p => toHash(p).slice(0, 6)).join('_')
      }
    })
  }
}
```

### Ignore JSX Tags
```typescript
hooks: {
  'parser:before': ({ configure }) => {
    configure({
      matchTag: (tag) => tag !== 'MyIgnoredComponent'
    })
  }
}
```

### Transform Generated Files
```typescript
hooks: {
  'codegen:prepare': ({ artifacts }) => {
    return artifacts.map(artifact => ({
      ...artifact,
      files: artifact.files.map(file => ({
        ...file,
        code: file.code?.replace(/old/g, 'new')
      }))
    }))
  }
}
```

### Modify CSS Output
```typescript
hooks: {
  'cssgen:done': ({ artifact, content }) => {
    if (artifact === 'styles.css') {
      // Remove unused CSS variables
      return content.replace(/--unused-[\w-]+:[^;]+;/g, '')
    }
  }
}
```

## 🔍 Type Guards

```typescript
import { isValidHookName, isPandaPlugin } from './src/types'

// Check if string is valid hook name
if (isValidHookName('config:resolved')) {
  // TypeScript knows it's PandaHookName
}

// Check if object is plugin
if (isPandaPlugin(value)) {
  // TypeScript knows it's PandaPlugin
  console.log(value.name)
}
```

## 📊 Advanced Types

### Require At Least One
```typescript
import type { RequireAtLeastOne } from './src/types'

interface Options {
  a?: string
  b?: number
}

type ValidOptions = RequireAtLeastOne<Options, 'a' | 'b'>
// Must have at least a or b
```

### Require Exactly One
```typescript
import type { RequireExactlyOne } from './src/types'

type XorOptions = RequireExactlyOne<Options, 'a' | 'b'>
// Must have exactly one: either a or b, not both
```

### Deep Partial
```typescript
import type { DeepPartial } from './src/types'

type PartialConfig = DeepPartial<UserConfig>
// All properties and nested properties are optional
```

### Prettify (for IDE tooltips)
```typescript
import type { Prettify } from './src/types'

type Complex = A & B & C
type Simple = Prettify<Complex>
// Flattens intersection for better IDE display
```

## 🎨 Artifact Manipulation

```typescript
import type {
  Artifact,
  ArtifactId,
  ArtifactFile,
  FilterFilesByExt
} from './src/types'

// Filter TypeScript files
type TsFiles = FilterFilesByExt<'.ts'>
type DtsFiles = FilterFilesByExt<'.d.ts'>

// Transform artifacts
const transform = (artifacts: Artifact[]): Artifact[] => {
  return artifacts.map(artifact => ({
    ...artifact,
    files: artifact.files.filter(f => f.file.endsWith('.ts'))
  }))
}
```

## 📝 Best Practices

1. **Use Type Extraction**: Prefer `HookArgs<T>` over manual types
2. **Add JSDoc Comments**: Document your plugin options
3. **Use Type Guards**: Validate at runtime when needed
4. **Leverage Generics**: Make plugins reusable with custom options
5. **Export Types**: Let users of your plugin access types
6. **Use NoInfer**: Prevent unwanted type inference in generics

## 🔗 Resources

- Main types file: `/src/types.ts`
- Full documentation: `/docs/types-overview.md`
- PandaCSS hooks docs: https://panda-css.com/docs/concepts/hooks
