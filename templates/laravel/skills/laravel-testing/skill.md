---
name: laravel-testing
description: Conventions for writing Laravel backend tests (Pest/PHPUnit) — Feature vs Unit tests, database refresh, factories, HTTP assertions, Inertia response assertions, external-HTTP fixtures, and the strict AAA test-comment standard. Loaded by the TDD subagents when the target is PHP. Use when writing or refactoring Laravel tests.
---

<!-- managed by agent-equip — edit this file and it becomes yours (agent-equip then stops updating it); customize by adding your own skill alongside instead. -->

# Laravel testing conventions

> Stack: **Pest** (+ `pest-plugin-laravel`), Inertia (`inertiajs/inertia-laravel`). Tests in
> `tests/Feature` and `tests/Unit`. Confirm the real runner from `composer.json` if it differs.

## Runner & commands

- **Pest** (`./vendor/bin/pest`) or `php artisan test` (the `composer test` script typically
  clears config then runs `php artisan test`).
- Run one test file: `php artisan test tests/Feature/Foo/BarTest.php`
- Run by name filter: `php artisan test --compact --filter='renders the movie list'`
- Run the **single** test under work during a TDD cycle — not the whole suite — until the gate is
  met; run the broader suite before finishing GREEN.

## Test types

- `tests/Feature/` — integration / behavior through HTTP, the default for features. Hit routes,
  assert responses, DB state, and Inertia props.
- `tests/Unit/` — pure units (a service, a value object) with no framework boot. Use only when
  there's genuine isolated logic.
- If the app is organized by domain, mirror the tree: `tests/Feature/{Domain}/` and
  `tests/Unit/{Domain}/` map to the matching `app/` namespace.

## Patterns

- Use `RefreshDatabase` (Pest: `uses(RefreshDatabase::class)`) for DB tests.
- Build state with **model factories** (`Movie::factory()->create()`), never raw inserts.
- HTTP: `$this->actingAs($user)->get(route('movies.index'))` then `->assertOk()`,
  `->assertRedirect()`, `->assertForbidden()`.
- Test **behavior, not implementation**: assert response/DB/side-effects the caller observes, not
  internal method calls.

## External HTTP / API fixtures

When a test fakes an external API, the faked response body must be a **byte-exact slice of a real
response** in the API's native wire format — never a hand-fabricated shape (fabricated fixtures
drift from what the API actually emits and still pass).

- Commit the slice under `tests/Fixtures/{Domain}/{source}/` in the exact format + extension the
  API returns (`.tsv.gz`, `.json`, …). Curate a handful of real records covering the cases under
  test; document them in a comment at the top of the test file (compressed/opaque fixtures don't
  diff).
- Load bytes through a small helper (e.g. a global `fixtureBytes($path)` in `tests/Pest.php`
  wrapping Pest's built-in `fixture()`), then fake with it:

  ```php
  Http::fake(['*datasets.example.com*' => Http::response(
      fixtureBytes('Catalog/source/title.basics.tsv.gz')
  )]);
  ```
- Run `Http::preventStrayRequests()` in a global `beforeEach` for Feature tests so any un-faked
  external request fails the test. Fake every external call.
- Synthetic bodies are allowed **only** for inputs that can't exist in real data: malformed/corrupt
  payloads, blank lines, HTTP error statuses.
- Keep fixtures minimal in bytes — only required whitespace. A real capture is committed exactly as
  the API emits it; a constructed body gets minified to a single line the same way, so it diffs
  cleanly. (This is about external-response fixtures — DB state still uses factories.)

## Inertia assertions

For Inertia pages, assert the component name and props with `AssertableInertia`:

```php
use Inertia\Testing\AssertableInertia as Assert;

$this->get(route('movies.index'))
    ->assertInertia(fn (Assert $page) => $page
        ->component('movies/Index')   // resolves resources/js/pages/movies/Index.tsx
        ->has('movies', 3)
        ->where('movies.0.title', 'Heat')
    );
```

This verifies the backend contract the React page depends on — pair it with the frontend
`react-testing` cycle for full-stack features.

## Test-comment standard (strict)

Unlike production code (where comments are trimmed to non-obvious *why*), test comments are
**deliberate and mandatory**. One canonical form, machine-enforced by
`tests/Unit/TestCommentStandardTest.php`:

1. **AAA labels are mandatory, one per block, label-only line.** `// Arrange`, `// Act`,
   `// Assert` — each on its own line carrying ONLY the label (or a collapsed concat, see #2).
   Never append prose to the label line.
2. **Collapse only when one statement serves two roles** (e.g. an exception test where
   `expect(fn () => …)->toThrow(...)` both acts and asserts). Use a single concatenated label
   joined by ` & ` (space-ampersand-space): `// Arrange & Act`, `// Act & Assert`. Only `&` — never
   `/` or a no-space variant.
3. **Missing / unneeded block → never silently absent.** Keep the label, put the reason on the
   next line:

   ```php
   // Arrange
   // enum under test, no state to set up
   ```
4. **Why-prose always on its own line(s), above the label it explains.** The AAA line stays
   label-only — never the fused `// Arrange: a query that…` form.

## RED checklist (for the tdd-test-writer subagent)

- A small cohesive set (2–6) of failing tests for one behavior slice; each describes one
  user-observable behavior.
- Arrange–Act–Assert: three blank-line-separated blocks, one Act per test; label form per the
  standard above.

```php
it('stores a movie', function () {
    // Arrange
    $user = User::factory()->create();

    // Act
    $response = $this->actingAs($user)->post(route('movies.store'), ['title' => 'Heat']);

    // Assert
    $response->assertRedirect();
    expect(Movie::where('title', 'Heat')->exists())->toBeTrue();
});
```
- Run it; it must fail on the **assertion** (red for the right reason), not on a missing
  route/class crash that hides the real expectation. A "404/500 because not built yet" is
  acceptable red only when that status IS the behavior under test; otherwise stub the route so the
  assertion is what fails.

## REFACTOR targets (for the tdd-refactorer subagent)

- Extract fat controller logic into **actions**, **services**, or **form requests**.
- Move validation to form requests; authorization to policies.
- Remove duplication; clarify names. Keep all tests green; show the run.
