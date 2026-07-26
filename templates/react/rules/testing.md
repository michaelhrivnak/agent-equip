# Testing

- Tests run via **Vitest** + **React Testing Library** (`npm test` / `npx vitest run` — check
  `package.json`). Every change should be covered by a new or updated test; run the affected
  tests and make sure they pass.
- Run the minimum needed while iterating — filter to a file
  (`npx vitest run path/to/Component.test.tsx`) rather than the whole suite.
- Query by **role/text/label**, drive interaction with `userEvent`, and assert what the user sees
  — not implementation details or test IDs. Fix failures one at a time.
- Follow the **strict AAA test-comment standard** (`// Arrange` / `// Act` / `// Assert`, one label
  per block, label-only line). Full conventions live in the `react-testing` skill.
