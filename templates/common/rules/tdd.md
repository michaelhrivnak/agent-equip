# Test-driven development

- **New behavior is test-first** via the `test-driven-development` skill: red → green → refactor,
  one behavior **slice** (~2–6 tests) per cycle. Where the harness supports isolated
  subagents/workers, run each phase in its own so the test can't be retrofitted; otherwise hold
  the discipline in one context (test to red before any production code).
- **Every test is Arrange–Act–Assert** — three blocks, exactly one Act per test. Assert
  user/caller-observable behavior through public interfaces so tests survive refactoring.
- **Gates are mandatory** — never advance past red/green/refactor until the exit condition is
  shown as **real command output**, not a claim.
- **Feedback on shipped work** (review comments, bug reports, "remove/rename/change X") routes
  through the `tdd-feedback` skill, which classifies each item (bug / behavior change / cleanup /
  non-code) into the right phase — bugs get a failing reproducer first.
- For changing **existing** behavior, use `codifying-existing-behavior` instead — it pins current
  behavior before the change.
