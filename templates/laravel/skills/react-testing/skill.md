---
name: react-testing
description: Conventions for writing React + Inertia frontend tests (Vitest + React Testing Library) — rendering pages/components with props, querying by role, user interaction, Inertia mocking, and the strict AAA test-comment standard. Loaded by the TDD subagents when the target is TSX/JSX. Use when writing or refactoring React tests in a full-stack Laravel + Inertia app.
---

<!-- managed by agent-equip — edit this file and it becomes yours (agent-equip then stops updating it); customize by adding your own skill alongside instead. -->

# React + Inertia testing conventions

> Stack: React + `@inertiajs/react`, Vite. Test toolchain: **Vitest + React Testing Library +
> jest-dom + user-event + jsdom**, with a `test` block in `vite.config.ts`
> (`environment: 'jsdom'`, `globals: true`, a `setupFiles` entry) and `npm test` /
> `npm run test:watch` scripts. Confirm the real commands from `package.json` if they differ.

## Runner & commands

- **Vitest** + **React Testing Library** + `@testing-library/jest-dom` +
  `@testing-library/user-event`.
- Run one test file: `npx vitest run resources/js/pages/movies/Index.test.tsx`
- Watch a single file while iterating: `npx vitest resources/js/.../X.test.tsx`
- Whole suite: `npm test`. Run the slice under work during a TDD cycle; run the broader suite
  before finishing GREEN.

## Where tests live

- Pages live in `resources/js/pages/` (Inertia resolves `./pages/${name}.tsx`), components in
  `resources/js/components/`.
- Colocate a `*.test.tsx` sibling next to the page/component under test.

## Patterns

- Render the page/component **with props** (the same shape the Laravel Inertia response provides)
  and assert what the user sees. Arrange–Act–Assert is mandatory; for a pure-render test the render
  is the Act:

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Index from './Index'

test('shows the movies returned by the server', () => {
  // Arrange
  const movies = [{ id: 1, title: 'Heat' }]

  // Act
  render(<Index movies={movies} />)

  // Assert
  expect(screen.getByRole('heading', { name: /heat/i })).toBeInTheDocument()
})
```

- **Query by role/text/label**, not test IDs or class names. Use `findBy*` for async UI.
- Drive interaction with `userEvent` (`await userEvent.click(...)`), not `fireEvent`.
- Mock Inertia where components call it: stub `@inertiajs/react`'s `router`, `Link`, `useForm`, or
  `usePage` so you test the component's behavior, not Inertia internals. Pass page data through
  props rather than a real Inertia visit.

## Test-comment standard (strict)

Same canonical AAA form as backend tests — one label per block, label-only line, collapse only
with ` & ` (space-ampersand-space). The Pest guard `tests/Unit/TestCommentStandardTest.php` scans
colocated `resources/js/**/*.test.ts(x)` too, so the standard is enforced across both languages.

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
