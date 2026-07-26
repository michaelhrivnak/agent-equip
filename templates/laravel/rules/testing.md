# Testing

- Tests run via `php artisan test` (Pest or PHPUnit — check `composer.json` / `tests/`). Every
  change should be covered by a new or updated test; run the affected tests and make sure they pass.
- Run the minimum tests needed — filter to the file or test you're working on
  (`php artisan test --compact --filter=...`) rather than the whole suite.
- Fix failures one at a time; don't move on until the one you're working on passes.
- Follow the **strict AAA test-comment standard** (`// Arrange` / `// Act` / `// Assert`, one
  label per block, label-only line) — it is machine-enforced by the seeded
  `tests/Unit/TestCommentStandardTest.php`. Backend conventions (Pest, factories, `RefreshDatabase`,
  Inertia assertions, external-HTTP fixtures) live in the `laravel-testing` skill; frontend
  (Vitest + Testing Library) in `react-testing`.
