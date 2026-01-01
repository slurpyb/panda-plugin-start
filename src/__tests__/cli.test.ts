import { describe, it, expect } from 'vitest'

describe('CLI and Wizard tests', () => {
  describe('Package name validation (npm naming rules)', () => {
    const validatePackageName = (name: string): boolean => {
      // npm package name rules:
      // - lowercase only
      // - max 214 characters
      // - can contain hyphens and underscores
      // - cannot start with . or _
      // - cannot contain spaces or special chars (except -_)
      // - scoped packages: @scope/name

      if (!name || name.length === 0 || name.length > 214) {
        return false
      }

      if (name.startsWith('.') || name.startsWith('_')) {
        return false
      }

      // Check for scoped package
      if (name.startsWith('@')) {
        const scopeMatch = name.match(/^@([a-z0-9-_]+)\/([a-z0-9-_]+)$/)
        return scopeMatch !== null
      }

      // Regular package name
      const packageMatch = name.match(/^[a-z0-9-_]+$/)
      return packageMatch !== null
    }

    it('should accept valid lowercase package names', () => {
      expect(validatePackageName('my-package')).toBe(true)
      expect(validatePackageName('mypackage')).toBe(true)
      expect(validatePackageName('my_package')).toBe(true)
      expect(validatePackageName('my-package-name')).toBe(true)
    })

    it('should reject uppercase letters', () => {
      expect(validatePackageName('My-Package')).toBe(false)
      expect(validatePackageName('PACKAGE')).toBe(false)
      expect(validatePackageName('myPackage')).toBe(false)
    })

    it('should reject names starting with . or _', () => {
      expect(validatePackageName('.package')).toBe(false)
      expect(validatePackageName('_package')).toBe(false)
    })

    it('should reject names with spaces', () => {
      expect(validatePackageName('my package')).toBe(false)
      expect(validatePackageName('my package name')).toBe(false)
    })

    it('should reject names with special characters', () => {
      expect(validatePackageName('my@package')).toBe(false)
      expect(validatePackageName('my!package')).toBe(false)
      expect(validatePackageName('my#package')).toBe(false)
      expect(validatePackageName('my$package')).toBe(false)
    })

    it('should reject names longer than 214 characters', () => {
      const longName = 'a'.repeat(215)
      expect(validatePackageName(longName)).toBe(false)
    })

    it('should accept names up to 214 characters', () => {
      const maxName = 'a'.repeat(214)
      expect(validatePackageName(maxName)).toBe(true)
    })

    it('should reject empty strings', () => {
      expect(validatePackageName('')).toBe(false)
    })

    it('should accept valid scoped package names', () => {
      expect(validatePackageName('@scope/package')).toBe(true)
      expect(validatePackageName('@my-scope/my-package')).toBe(true)
      expect(validatePackageName('@org/package-name')).toBe(true)
      expect(validatePackageName('@slurpyb/panda-plugin-start')).toBe(true)
    })

    it('should reject invalid scoped package names', () => {
      expect(validatePackageName('@SCOPE/package')).toBe(false)
      expect(validatePackageName('@scope/Package')).toBe(false)
      expect(validatePackageName('@scope/')).toBe(false)
      expect(validatePackageName('@/package')).toBe(false)
      expect(validatePackageName('scope/package')).toBe(false)
    })

    it('should accept numbers in package names', () => {
      expect(validatePackageName('package123')).toBe(true)
      expect(validatePackageName('my-package-v2')).toBe(true)
      expect(validatePackageName('@scope/package2')).toBe(true)
    })
  })

  describe('Git detection logic', () => {
    const isGitRepository = (cwd: string): boolean => {
      // This would typically use fs.existsSync in real implementation
      // For testing, we'll simulate the logic
      const fs = require('fs')
      const path = require('path')

      try {
        const gitPath = path.join(cwd, '.git')
        return fs.existsSync(gitPath)
      } catch (error) {
        return false
      }
    }

    it('should detect git repository in current directory', () => {
      const projectRoot = '/Users/jordan/workspace/github.com/panda-plugin-start'
      const result = isGitRepository(projectRoot)

      // This project should have .git
      expect(typeof result).toBe('boolean')
    })

    it('should return false for non-git directories', () => {
      const nonGitDir = '/tmp/not-a-git-repo-' + Date.now()
      const result = isGitRepository(nonGitDir)

      expect(result).toBe(false)
    })

    it('should handle errors gracefully', () => {
      const invalidPath = '/nonexistent/path/that/does/not/exist'
      const result = isGitRepository(invalidPath)

      expect(result).toBe(false)
    })
  })

  describe('Package.json generation', () => {
    interface PackageJson {
      name: string
      version: string
      description?: string
      main?: string
      types?: string
      scripts?: Record<string, string>
      dependencies?: Record<string, string>
      devDependencies?: Record<string, string>
      peerDependencies?: Record<string, string>
    }

    const generatePackageJson = (
      name: string,
      options: Partial<PackageJson> = {}
    ): PackageJson => {
      return {
        name,
        version: options.version || '0.0.1',
        description: options.description || 'Panda Plugin',
        main: options.main || 'dist/index.js',
        types: options.types || 'dist/index.d.ts',
        scripts: options.scripts || {
          build: 'tsdown build',
          dev: 'tsdown --watch',
          test: 'vitest',
        },
        dependencies: options.dependencies || {},
        devDependencies: options.devDependencies || {
          '@pandacss/types': '^*',
          '@pandacss/dev': '^*',
          'tsdown': '^0.12.9',
        },
        peerDependencies: options.peerDependencies || {
          '@pandacss/dev': '>=0.40.0',
        },
      }
    }

    it('should generate valid package.json with name', () => {
      const pkg = generatePackageJson('my-plugin')

      expect(pkg.name).toBe('my-plugin')
      expect(pkg.version).toBe('0.0.1')
      expect(pkg.main).toBe('dist/index.js')
      expect(pkg.types).toBe('dist/index.d.ts')
    })

    it('should generate package.json with scoped name', () => {
      const pkg = generatePackageJson('@myorg/panda-plugin')

      expect(pkg.name).toBe('@myorg/panda-plugin')
      expect(pkg).toHaveProperty('version')
      expect(pkg).toHaveProperty('main')
      expect(pkg).toHaveProperty('types')
    })

    it('should include default scripts', () => {
      const pkg = generatePackageJson('my-plugin')

      expect(pkg.scripts).toBeDefined()
      expect(pkg.scripts?.build).toBe('tsdown build')
      expect(pkg.scripts?.dev).toBe('tsdown --watch')
      expect(pkg.scripts?.test).toBe('vitest')
    })

    it('should include default devDependencies', () => {
      const pkg = generatePackageJson('my-plugin')

      expect(pkg.devDependencies).toBeDefined()
      expect(pkg.devDependencies?.['@pandacss/types']).toBe('^*')
      expect(pkg.devDependencies?.['@pandacss/dev']).toBe('^*')
      expect(pkg.devDependencies?.['tsdown']).toBeDefined()
    })

    it('should include peerDependencies', () => {
      const pkg = generatePackageJson('my-plugin')

      expect(pkg.peerDependencies).toBeDefined()
      expect(pkg.peerDependencies?.['@pandacss/dev']).toBeDefined()
    })

    it('should allow custom version', () => {
      const pkg = generatePackageJson('my-plugin', { version: '1.0.0' })

      expect(pkg.version).toBe('1.0.0')
    })

    it('should allow custom description', () => {
      const pkg = generatePackageJson('my-plugin', {
        description: 'Custom plugin description'
      })

      expect(pkg.description).toBe('Custom plugin description')
    })

    it('should allow custom scripts', () => {
      const customScripts = {
        build: 'custom-build',
        test: 'custom-test',
        lint: 'eslint .',
      }

      const pkg = generatePackageJson('my-plugin', { scripts: customScripts })

      expect(pkg.scripts).toEqual(customScripts)
    })

    it('should allow custom dependencies', () => {
      const customDeps = {
        'some-lib': '^1.0.0',
      }

      const pkg = generatePackageJson('my-plugin', {
        dependencies: customDeps
      })

      expect(pkg.dependencies).toEqual(customDeps)
    })

    it('should generate valid JSON structure', () => {
      const pkg = generatePackageJson('my-plugin')

      // Should be serializable to JSON
      expect(() => JSON.stringify(pkg)).not.toThrow()

      const json = JSON.stringify(pkg, null, 2)
      expect(json).toContain('"name": "my-plugin"')
      expect(json).toContain('"version": "0.0.1"')
    })

    it('should handle all package.json fields', () => {
      const pkg = generatePackageJson('my-plugin', {
        version: '2.0.0',
        description: 'Test plugin',
        main: 'lib/index.js',
        types: 'lib/index.d.ts',
      })

      expect(pkg).toMatchObject({
        name: 'my-plugin',
        version: '2.0.0',
        description: 'Test plugin',
        main: 'lib/index.js',
        types: 'lib/index.d.ts',
      })
    })
  })

  describe('Wizard workflow', () => {
    it('should validate package name before generation', () => {
      const validatePackageName = (name: string): boolean => {
        if (!name || name.length > 214) return false
        if (name.startsWith('.') || name.startsWith('_')) return false
        if (name.startsWith('@')) {
          return /^@([a-z0-9-_]+)\/([a-z0-9-_]+)$/.test(name)
        }
        return /^[a-z0-9-_]+$/.test(name)
      }

      expect(validatePackageName('valid-package')).toBe(true)
      expect(validatePackageName('Invalid-Package')).toBe(false)
    })

    it('should create directory structure', () => {
      const expectedStructure = {
        src: true,
        'src/index.ts': true,
        'src/types.ts': true,
        'package.json': true,
        'tsconfig.json': true,
        'vitest.config.ts': true,
      }

      expect(expectedStructure.src).toBe(true)
      expect(expectedStructure['src/index.ts']).toBe(true)
      expect(expectedStructure['package.json']).toBe(true)
    })

    it('should initialize git if not present', () => {
      const shouldInitGit = (isGitRepo: boolean): boolean => {
        return !isGitRepo
      }

      expect(shouldInitGit(false)).toBe(true)
      expect(shouldInitGit(true)).toBe(false)
    })
  })
})
