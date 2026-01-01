import { describe, it, expectTypeOf } from 'vitest'
import { createPlugin, type CreatePluginOptions } from '../index'
import type { PandaPlugin } from '@pandacss/types'

describe('Type-level tests', () => {
  describe('CreatePluginOptions', () => {
    it('should have name property of string type', () => {
      const options: CreatePluginOptions = {
        name: 'test-plugin'
      }

      expectTypeOf(options.name).toBeString()
    })

    it('should have optional description property', () => {
      const options: CreatePluginOptions = {
        name: 'test-plugin',
        description: 'Test description'
      }

      expectTypeOf(options.description).toEqualTypeOf<string | undefined>()
    })

    it('should accept plugin without description', () => {
      const options: CreatePluginOptions = {
        name: 'minimal-plugin'
      }

      expectTypeOf(options).toMatchTypeOf<CreatePluginOptions>()
    })

    it('should accept plugin with custom hooks', () => {
      const options: CreatePluginOptions = {
        name: 'custom-plugin',
        hooks: {
          'config:resolved': (args) => {
            args.config.eject = true
          }
        }
      }

      expectTypeOf(options).toMatchTypeOf<CreatePluginOptions>()
    })

    it('should have hooks property matching PandaPlugin hooks', () => {
      const options: CreatePluginOptions = {
        name: 'test-plugin',
        hooks: {}
      }

      expectTypeOf(options.hooks).toEqualTypeOf<PandaPlugin['hooks'] | undefined>()
    })
  })

  describe('createPlugin function', () => {
    it('should accept CreatePluginOptions as parameter', () => {
      expectTypeOf(createPlugin).parameter(0).toEqualTypeOf<CreatePluginOptions>()
    })

    it('should return PandaPlugin type', () => {
      expectTypeOf(createPlugin).returns.toEqualTypeOf<PandaPlugin>()
    })

    it('should have correct parameter signature', () => {
      const options: CreatePluginOptions = { name: 'test' }
      const result = createPlugin(options)

      expectTypeOf(result).toEqualTypeOf<PandaPlugin>()
    })
  })

  describe('PandaPlugin return type', () => {
    it('should have name property as string', () => {
      const options: CreatePluginOptions = { name: 'test' }
      const plugin = createPlugin(options)

      expectTypeOf(plugin.name).toBeString()
    })

    it('should have hooks property', () => {
      const options: CreatePluginOptions = { name: 'test' }
      const plugin = createPlugin(options)

      expectTypeOf(plugin.hooks).not.toBeNever()
    })

    it('should have config:resolved hook', () => {
      const options: CreatePluginOptions = { name: 'test' }
      const plugin = createPlugin(options)

      if (plugin.hooks) {
        expectTypeOf(plugin.hooks['config:resolved']).not.toBeNever()
      }
    })
  })

  describe('Hook parameters', () => {
    it('should accept correct args in config:resolved hook', () => {
      const options: CreatePluginOptions = { name: 'test' }
      const plugin = createPlugin(options)

      if (plugin.hooks && plugin.hooks['config:resolved']) {
        const hookFn = plugin.hooks['config:resolved']
        // Type check that the hook accepts the correct arguments
        expectTypeOf(hookFn).parameter(0).toMatchTypeOf<{ config: any }>()
      }
    })

    it('should handle hook with optional return type', () => {
      const options: CreatePluginOptions = { name: 'test' }
      const plugin = createPlugin(options)

      if (plugin.hooks && plugin.hooks['config:resolved']) {
        const hookFn = plugin.hooks['config:resolved']
        // Hook should be a function
        expectTypeOf(hookFn).toBeFunction()
      }
    })
  })

  describe('Type constraints', () => {
    it('should require name property in options', () => {
      // Options must have name property
      const validOptions: CreatePluginOptions = { name: 'test' }
      expectTypeOf(validOptions).toMatchTypeOf<CreatePluginOptions>()
    })

    it('should not allow invalid property types', () => {
      const options = {
        name: 'test',
        description: 'valid',
      } as CreatePluginOptions

      expectTypeOf(options).toHaveProperty('name')
      expectTypeOf(options.name).toBeString()
    })

    it('should enforce string type for name', () => {
      const options: CreatePluginOptions = {
        name: 'test-plugin' // Valid string
      }

      expectTypeOf(options.name).toBeString()
    })
  })

  describe('Generic type compatibility', () => {
    it('should be assignable to PandaPlugin type', () => {
      const options: CreatePluginOptions = { name: 'test' }
      const plugin = createPlugin(options)

      expectTypeOf(plugin).toMatchTypeOf<PandaPlugin>()
    })

    it('should work with spread operator', () => {
      const options: CreatePluginOptions = { name: 'test' }
      const plugin = createPlugin(options)

      const spreadPlugin = { ...plugin }

      expectTypeOf(spreadPlugin).toMatchTypeOf<PandaPlugin>()
    })

    it('should maintain type through destructuring', () => {
      const options: CreatePluginOptions = { name: 'test' }
      const { name, hooks } = createPlugin(options)

      expectTypeOf(name).toBeString()
      expectTypeOf(hooks).not.toBeNever()
    })
  })

  describe('Hook type variations', () => {
    it('should accept various hook types', () => {
      const options: CreatePluginOptions = {
        name: 'test',
        hooks: {
          'config:resolved': (args) => {},
          'tokens:created': ({ configure }) => {},
        }
      }

      expectTypeOf(options.hooks).toMatchTypeOf<PandaPlugin['hooks'] | undefined>()
    })

    it('should handle optional hooks', () => {
      const options: CreatePluginOptions = {
        name: 'test',
        hooks: undefined
      }

      expectTypeOf(options.hooks).toEqualTypeOf<PandaPlugin['hooks'] | undefined>()
    })

    it('should maintain hook function signatures', () => {
      const options: CreatePluginOptions = {
        name: 'test',
        hooks: {
          'config:resolved': (args) => {
            expectTypeOf(args.config).toBeObject()
          }
        }
      }

      expectTypeOf(options).toMatchTypeOf<CreatePluginOptions>()
    })
  })
})
