import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPlugin, examplePlugin, type CreatePluginOptions } from '../index'
import type { PandaPlugin } from '@pandacss/types'

describe('createPlugin', () => {
  describe('plugin factory', () => {
    it('should return a valid PandaPlugin object', () => {
      const options: CreatePluginOptions = { name: 'test-plugin' }
      const plugin = createPlugin(options)

      expect(plugin).toBeDefined()
      expect(plugin).toHaveProperty('name')
      expect(plugin).toHaveProperty('hooks')
    })

    it('should set the correct plugin name', () => {
      const options: CreatePluginOptions = { name: '@myorg/my-plugin' }
      const plugin = createPlugin(options)

      expect(plugin.name).toBe('@myorg/my-plugin')
    })

    it('should have hooks object with config:resolved hook', () => {
      const options: CreatePluginOptions = { name: 'test-plugin' }
      const plugin = createPlugin(options)

      expect(plugin.hooks).toBeDefined()
      expect(plugin.hooks).toHaveProperty('config:resolved')
      if (plugin.hooks && plugin.hooks['config:resolved']) {
        expect(typeof plugin.hooks['config:resolved']).toBe('function')
      }
    })

    it('should accept plugin without custom hooks', () => {
      const options: CreatePluginOptions = { name: 'minimal-plugin' }
      const plugin = createPlugin(options)

      expect(plugin).toBeDefined()
      expect(plugin.name).toBe('minimal-plugin')
      expect(plugin.hooks).toBeDefined()
    })

    it('should accept plugin with custom hooks', () => {
      const options: CreatePluginOptions = {
        name: 'custom-plugin',
        hooks: {
          'tokens:created': ({ configure }) => {
            configure({ formatTokenName: (path) => path.join('-') })
          }
        }
      }
      const plugin = createPlugin(options)

      expect(plugin).toBeDefined()
      expect(plugin.hooks).toHaveProperty('tokens:created')
    })
  })

  describe('config:resolved hook behavior', () => {
    let mockArgs: any

    beforeEach(() => {
      mockArgs = {
        config: {
          eject: false,
          presets: undefined,
        },
      }
    })

    it('should execute custom config:resolved hook', () => {
      const customHook = vi.fn()
      const options: CreatePluginOptions = {
        name: 'test-plugin',
        hooks: {
          'config:resolved': customHook
        }
      }
      const plugin = createPlugin(options)

      if (plugin.hooks && plugin.hooks['config:resolved']) {
        plugin.hooks['config:resolved'](mockArgs)
      }

      expect(customHook).toHaveBeenCalledWith(mockArgs)
    })

    it('should call default hook when no custom hook provided', () => {
      const options: CreatePluginOptions = { name: 'test-plugin' }
      const plugin = createPlugin(options)

      // Default hook should execute without errors
      if (plugin.hooks && plugin.hooks['config:resolved']) {
        const hookFn = plugin.hooks['config:resolved']
        expect(() => hookFn(mockArgs)).not.toThrow()
      }
    })

    it('should allow hook to modify config', () => {
      const options: CreatePluginOptions = {
        name: 'test-plugin',
        hooks: {
          'config:resolved': (args) => {
            args.config.eject = true
          }
        }
      }
      const plugin = createPlugin(options)

      if (plugin.hooks && plugin.hooks['config:resolved']) {
        plugin.hooks['config:resolved'](mockArgs)
      }

      expect(mockArgs.config.eject).toBe(true)
    })

    it('should allow multiple operations in hook', () => {
      const options: CreatePluginOptions = {
        name: 'test-plugin',
        hooks: {
          'config:resolved': (args) => {
            args.config.eject = true
            if (!args.config.presets) {
              args.config.presets = []
            }
            args.config.presets.push('@custom/preset')
          }
        }
      }
      const plugin = createPlugin(options)

      if (plugin.hooks && plugin.hooks['config:resolved']) {
        plugin.hooks['config:resolved'](mockArgs)
      }

      expect(mockArgs.config.eject).toBe(true)
      expect(mockArgs.config.presets).toContain('@custom/preset')
    })
  })

  describe('examplePlugin', () => {
    let mockArgs: any

    beforeEach(() => {
      mockArgs = {
        config: {
          eject: false,
          presets: undefined,
        },
      }
    })

    it('should set eject to true', () => {
      if (examplePlugin.hooks && examplePlugin.hooks['config:resolved']) {
        examplePlugin.hooks['config:resolved'](mockArgs)
      }

      expect(mockArgs.config.eject).toBe(true)
    })

    it('should create presets array if it does not exist', () => {
      expect(mockArgs.config.presets).toBeUndefined()

      if (examplePlugin.hooks && examplePlugin.hooks['config:resolved']) {
        examplePlugin.hooks['config:resolved'](mockArgs)
      }

      expect(mockArgs.config.presets).toBeDefined()
      expect(Array.isArray(mockArgs.config.presets)).toBe(true)
    })

    it('should have correct name', () => {
      expect(examplePlugin.name).toBe('@slurpyb/panda-plugin-start')
    })

    it('should have tokens:created hook', () => {
      expect(examplePlugin.hooks).toHaveProperty('tokens:created')
      if (examplePlugin.hooks && examplePlugin.hooks['tokens:created']) {
        expect(typeof examplePlugin.hooks['tokens:created']).toBe('function')
      }
    })
  })

  describe('hook execution order', () => {
    it('should execute custom hooks when provided', () => {
      const hook1 = vi.fn()
      const hook2 = vi.fn()

      const options: CreatePluginOptions = {
        name: 'test-plugin',
        hooks: {
          'config:resolved': hook1,
          'tokens:created': hook2,
        }
      }
      const plugin = createPlugin(options)

      const mockConfig: any = {
        config: {
          eject: false,
          presets: [],
        },
        path: {},
        dependencies: [],
        utils: {},
      }

      const mockTokens = {
        configure: vi.fn(),
      }

      if (plugin.hooks && plugin.hooks['config:resolved']) {
        plugin.hooks['config:resolved'](mockConfig)
      }
      if (plugin.hooks && plugin.hooks['tokens:created']) {
        plugin.hooks['tokens:created'](mockTokens as any)
      }

      expect(hook1).toHaveBeenCalled()
      expect(hook2).toHaveBeenCalled()
    })

    it('should spread hooks correctly', () => {
      const options: CreatePluginOptions = {
        name: 'test-plugin',
        hooks: {
          'config:resolved': vi.fn(),
          'tokens:created': vi.fn(),
          'context:created': vi.fn(),
        }
      }
      const plugin = createPlugin(options)

      expect(plugin.hooks).toHaveProperty('config:resolved')
      expect(plugin.hooks).toHaveProperty('tokens:created')
      expect(plugin.hooks).toHaveProperty('context:created')
    })
  })

  describe('plugin immutability', () => {
    it('should not mutate the options object', () => {
      const options: CreatePluginOptions = {
        name: 'test-plugin',
        description: 'Test description',
      }
      const optionsCopy = { ...options }

      createPlugin(options)

      expect(options).toEqual(optionsCopy)
    })

    it('should create independent plugin instances', () => {
      const options1: CreatePluginOptions = { name: 'plugin-1' }
      const options2: CreatePluginOptions = { name: 'plugin-2' }

      const plugin1 = createPlugin(options1)
      const plugin2 = createPlugin(options2)

      expect(plugin1).not.toBe(plugin2)
      expect(plugin1.hooks).not.toBe(plugin2.hooks)
      expect(plugin1.name).toBe('plugin-1')
      expect(plugin2.name).toBe('plugin-2')
    })
  })

  describe('type safety', () => {
    it('should enforce CreatePluginOptions type', () => {
      const options: CreatePluginOptions = {
        name: 'test-plugin'
      }
      const plugin = createPlugin(options)

      // TypeScript should enforce this at compile time
      expect(plugin).toHaveProperty('name')
      expect(plugin).toHaveProperty('hooks')
    })

    it('should return PandaPlugin type', () => {
      const options: CreatePluginOptions = { name: 'test-plugin' }
      const plugin: PandaPlugin = createPlugin(options)

      expect(plugin).toBeDefined()
    })

    it('should accept optional description', () => {
      const options: CreatePluginOptions = {
        name: 'test-plugin',
        description: 'A test plugin'
      }
      const plugin = createPlugin(options)

      expect(plugin).toBeDefined()
    })
  })
})
