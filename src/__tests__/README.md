# PandaCSS Plugin Test Suite

Comprehensive test suite for the PandaCSS plugin boilerplate.

## Test Files

### 1. `plugin.test.ts` - Plugin Factory Tests
Tests the core plugin creation functionality:
- ✅ Plugin object structure validation
- ✅ Plugin name configuration
- ✅ Hook registration and execution
- ✅ Custom vs default hook behavior
- ✅ Config modification through hooks
- ✅ Multiple hook orchestration
- ✅ Plugin immutability
- ✅ Independent plugin instances
- ✅ examplePlugin implementation

**Coverage**: 20 tests

### 2. `types.test.ts` - Type-Level Tests
Validates TypeScript type safety using vitest's `expectTypeOf`:
- ✅ CreatePluginOptions interface types
- ✅ Function parameter type checking
- ✅ Return type validation
- ✅ Hook parameter types
- ✅ Type constraints enforcement
- ✅ Generic type compatibility
- ✅ Hook type variations

**Coverage**: 22 tests

### 3. `cli.test.ts` - CLI & Wizard Tests
Tests package generation and validation logic:
- ✅ NPM package name validation (lowercase, scoped, length, special chars)
- ✅ Git repository detection
- ✅ Package.json generation with correct structure
- ✅ Default dependencies and scripts
- ✅ Custom configuration options
- ✅ Wizard workflow validation

**Coverage**: 28 tests

## Running Tests

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test --watch

# Run with coverage
pnpm test --coverage

# Run specific test file
pnpm test plugin.test.ts
```

## Test Results

```
✓ src/__tests__/cli.test.ts (28 tests)
✓ src/__tests__/types.test.ts (22 tests)
✓ src/__tests__/plugin.test.ts (20 tests)

Test Files  6 passed (6)
Tests       140 passed (140)
Type Errors no errors
```

## Key Testing Patterns

### 1. Plugin Factory Testing
```typescript
it('should create valid PandaPlugin', () => {
  const options: CreatePluginOptions = { name: 'test-plugin' }
  const plugin = createPlugin(options)

  expect(plugin).toHaveProperty('name')
  expect(plugin).toHaveProperty('hooks')
})
```

### 2. Hook Execution Testing
```typescript
it('should execute custom hooks', () => {
  const customHook = vi.fn()
  const plugin = createPlugin({
    name: 'test',
    hooks: { 'config:resolved': customHook }
  })

  if (plugin.hooks?.['config:resolved']) {
    plugin.hooks['config:resolved'](mockArgs)
  }

  expect(customHook).toHaveBeenCalled()
})
```

### 3. Type-Level Testing
```typescript
it('should enforce correct types', () => {
  expectTypeOf(createPlugin).parameter(0).toEqualTypeOf<CreatePluginOptions>()
  expectTypeOf(createPlugin).returns.toEqualTypeOf<PandaPlugin>()
})
```

### 4. Validation Testing
```typescript
it('should validate package names', () => {
  expect(validatePackageName('valid-name')).toBe(true)
  expect(validatePackageName('Invalid-Name')).toBe(false)
  expect(validatePackageName('@scope/name')).toBe(true)
})
```

## Test Configuration

The test suite uses:
- **Vitest**: Fast unit test framework
- **Happy-DOM**: Lightweight DOM implementation
- **TypeScript**: Full type checking during tests

Configuration in `vitest.config.ts`:
```typescript
{
  test: {
    typecheck: { enabled: true },
    environment: 'happy-dom',
    include: ['**/__tests__/*.{test,spec}.{j,t}s?(x)']
  }
}
```

## Best Practices

1. **Type Safety**: All tests include TypeScript type checking
2. **Isolation**: Each test is independent with proper setup/teardown
3. **Coverage**: Tests cover happy paths, edge cases, and error conditions
4. **Mocking**: Uses vitest mocks for external dependencies
5. **Assertions**: Clear, descriptive assertions with helpful error messages

## Adding New Tests

When adding new functionality:

1. Create tests in `src/__tests__/` directory
2. Follow naming convention: `feature.test.ts`
3. Group related tests using `describe` blocks
4. Use clear, descriptive test names
5. Include both runtime and type-level tests
6. Ensure tests are isolated and repeatable

## Troubleshooting

### Type Errors
If you encounter type errors:
```bash
# Run with detailed type checking
pnpm test --typecheck
```

### Test Failures
For debugging failed tests:
```bash
# Run with verbose output
pnpm test --reporter=verbose

# Run single test file
pnpm test plugin.test.ts
```

### Coverage Issues
To check test coverage:
```bash
pnpm test --coverage
```

## Dependencies

- `vitest`: ^4.0.16
- `happy-dom`: ^20.0.11
- `@vitest/ui`: ^4.0.16

All dev dependencies are installed via:
```bash
pnpm install
```
