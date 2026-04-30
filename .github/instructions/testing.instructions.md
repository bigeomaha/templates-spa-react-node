---
applyTo: "**/*.test.{ts,tsx}"
---

## Test conventions

Read full examples in .github/CONVENTIONS.md section 7.

### Structure — required in every test file
```typescript
describe('[FunctionOrComponent]', () => {
  describe('happy path', () => { ... });
  describe('error cases', () => { ... });
  describe('boundary conditions', () => { ... });
});
```

### Naming — always descriptive
```
✓ it('should throw NOT_FOUND when user does not exist')
✓ it('should filter deleted_at: null on every query')
✗ it('works')
✗ it('test 1')
```

### Mock at module level
```typescript
vi.mock('@/lib/db', () => ({
  prisma: {
    userprofile: { findUnique: vi.fn(), create: vi.fn(), update: vi.fn() },
    $transaction: vi.fn(),
  },
}));
```

### Required per service test suite
```
□ Happy path
□ NOT_FOUND when resource missing
□ deleted_at: null filter verified
□ At least one throw or rejection
□ Boundary and invalid inputs
```

### Required per data-fetching component
```
□ Loading state shows skeleton
□ Error state shows UiMessageComp error
□ Empty state shows UiMessageComp empty
□ Success state renders data
```

### Environment
```
// Add to top of component/hook test files:
// @vitest-environment jsdom
// Services/schemas use default node environment
```

### Do not
- Change a test just to make it pass
- Test implementation details — test the contract
- Mock the database in integration tests
