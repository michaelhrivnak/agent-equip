---
name: react-testing
description: Conventions for writing React frontend tests (Vitest + React Testing Library) — rendering components with props, querying by role, user interaction, mocking, and the strict AAA test-comment standard. Loaded by the TDD subagents when the target is TSX/JSX. Use when writing or refactoring React tests.
---

<!-- managed by agent-equip — edit this file and it becomes yours (agent-equip then stops updating it); customize by adding your own skill alongside instead. -->

# React testing conventions

> Stack: React + Vite. Test toolchain: **Vitest + React Testing Library + jest-dom + user-event +
> jsdom**, with a `test` block in `vite.config.ts` (`environment: 'jsdom'`, `globals: true`, a
> `setupFiles` entry) and `npm test` / `npm run test:watch` scripts. Confirm the real commands
> from `package.json` if they differ.

## Runner & commands

- **Vitest** + **React Testing Library** + `@testing-library/jest-dom` +
  `@testing-library/user-event`.
- Run one test file: `npx vitest run src/components/MovieList.test.tsx`
- Watch a single file while iterating: `npx vitest src/.../X.test.tsx`
- Whole suite: `npm test`. Run the slice under work during a TDD cycle; run the broader suite
  before finishing GREEN.

## Where tests live

- Colocate a `*.test.tsx` sibling next to the component under test (or under `__tests__/` if that's
  the project's convention — match what's already there).

## Patterns

- Render the component **with props** and assert what the user sees. Arrange–Act–Assert is
  mandatory; for a pure-render test the render is the Act:

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MovieList from './MovieList'

test('shows the movies it is given', () => {
  // Arrange
  const movies = [{ id: 1, title: 'Heat' }]

  // Act
  render(<MovieList movies={movies} />)

  // Assert
  expect(screen.getByRole('heading', { name: /heat/i })).toBeInTheDocument()
})
```

- **Query by role/text/label**, not test IDs or class names. Use `findBy*` for async UI.
- Drive interaction with `userEvent` (`await userEvent.click(...)`), not `fireEvent`.
- Mock modules at the boundary (network, routing) so you test the component's behavior, not its
  dependencies' internals. Pass data through props rather than reaching into global state.

## Test-comment standard (strict)

Test comments are deliberate and mandatory — one canonical form:

1. **AAA labels mandatory, one per block, label-only line.** `// Arrange`, `// Act`, `// Assert` —
   each alone on its line, no prose appended.
2. **Collapse only when one statement serves two roles**, joined by ` & ` (space-ampersand-space):
   `// Arrange & Act`, `// Act & Assert`. Only `&` — never `/` or a no-space variant.
3. **Missing / unneeded block → label + reason on the next line**, never silently absent.
4. **Why-prose on its own line(s), above the label it explains.** The AAA line stays label-only.

## RED checklist (for the tdd-test-writer subagent)

- A small cohesive set (2–6) of failing tests for one behavior slice; each describes one
  user-observable behavior (something rendered, or a reaction to interaction).
- Render with realistic props; assert via role/text.
- Run it; it must fail on the **assertion** (element/behavior absent), not on a render crash from
  an unrelated missing mock.

## REFACTOR targets (for the tdd-refactorer subagent)

- Extract repeated logic into **hooks** (`useX`) and repeated markup into **components**.
- Simplify conditionals; clarify prop and variable names.
- Keep accessibility roles intact so behavior-level tests stay valid. Keep tests green; show the
  run.
