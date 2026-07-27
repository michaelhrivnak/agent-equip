---
name: test-driven-development
description: Use when building NEW behavior — implementing a new function, method, endpoint, component, command, or feature where a test can express the intended behavior up front. Drives a red → green → refactor loop — write a failing test for the next slice of behavior, make it pass with the minimal code, then refactor with the test green. For changing or fixing EXISTING behavior, use the codifying-existing-behavior skill instead. Skip for throwaway spikes, pure config/generated code, UI/visual-only tweaks, and glue with no reasonable test seam.
---

<!-- managed by agent-equip — edit this file and it becomes yours (agent-equip then stops updating it); customize by adding your own skill alongside instead. -->

# Test-Driven Development

When building **new** behavior, write the test first and let it drive the implementation:
**red → green → refactor**. The test defines "done" before any production code exists, so the
code that appears is only what a test demanded — nothing speculative. This is intentional
scope, not a violation of "surgical changes."

For changing or fixing **existing** behavior with code already in place, use the
`codifying-existing-behavior` skill instead — that pins current behavior; this grows new
behavior. For routing review comments / bug reports / change requests on already-shipped work
into the right phase, use `tdd-feedback`.

## When this applies

Invoke when the user asks to build something new:
- "implement / add / build X" where X is a new function, method, class, endpoint, component,
  command, parser, calculation, or feature.
- "write a validator / formatter / transformer for …"
- Any greenfield unit whose intended behavior you can state as concrete input → output examples.

## When to skip (carve-outs)

Do NOT force the loop when the change is:
- **Throwaway / spike**: exploratory code you'll discard once you've learned the shape. Say it's
  a spike; test the real version afterward.
- **Pure config / generated code**: no behavior of your own to assert.
- **UI / visual-only**: layout, styling, copy — no logic to pin. (Logic behind the UI still
  gets TDD.)
- **No reasonable seam**: glue with no observable behavior to assert. State why and proceed.

If unsure whether a unit qualifies, say so and ask. Do not guess.

## Honest TDD needs isolation

The failure mode of TDD is writing the test *after* the code and backfilling it to pass. Guard
against it by keeping the phases from bleeding together — the test writer's analysis must not
pre-shape the implementation, and the implementation must not quietly rewrite the test.

- **If your harness has isolated subagents/workers, run each phase in its own** — one to write
  the failing test, one to make it pass, one to refactor. Each starts with only the context it
  needs and returns real command output. This repo ships Claude-native workers for exactly this
  (see `.claude/agents/tdd-*`); other harnesses can approximate with separate focused passes.
- **If it doesn't, run in one context but hold the discipline**: write and run the test to red
  *before* writing any production code, and don't edit the test to fit the code you wrote.

## One behavior slice per cycle

A cycle covers **one behavior slice** — a small, cohesive set of tests (typically ~2–6) for one
feature surface: the happy path plus its obvious variants (e.g. "store item" with its key
validation cases). Not a single assertion, and not the whole feature at once.

**Sizing.** A good slice is one behavior you could describe in a sentence, plus its obvious
variants. **Split** when it crosses backend/frontend, covers unrelated behaviors, or grows past
~6 tests. **Tighten** (smaller slice) when the logic is risky or subtle — small slices are what
catch a faked implementation.

If the ask is vague ("add search", "build the importer"), **stop and ask** what the first
observable behavior should be — the smallest concrete example (given this input, produce this
output / this effect). Don't infer the whole design from the name. One slice at a time.

## Procedure — red / green / refactor

Match the project's own test framework and conventions (its runner, file layout, fixtures,
assertions). Check `AGENTS.md` and neighboring tests first; if the layout is unclear, search the
test suite directly (or use a read-only subagent if your harness has one) to find where and how
tests are written. Do not impose a framework the project doesn't use.

**Gates are mandatory.** Never advance past a phase until its exit condition is shown as **real
command output**, not a claim.

### 1. Red — write the failing test

Write the tests for the slice. Each asserts **user/caller-observable behavior through a public
interface** (return value, HTTP response, rendered output, side effect) — not internal calls, so
the tests survive refactoring. Structure each as **Arrange–Act–Assert**, with exactly **one Act**
per test; a second action means a second test. Run them and confirm they fail **for the right
reason** — a missing-implementation / wrong-result assertion, not a typo, import error, or setup
mistake. A test that errors before it asserts hasn't gone red yet. **Gate:** the slice fails on
its assertions.

### 2. Green — minimal code to pass

Write the least code that makes the slice pass. Resist implementing behavior no test has asked
for yet — that's the next slice's job. Run the slice; if you broke other tests, that's part of
green — fix them (still minimally). **Gate:** the slice (and the broader suite) passes.

### 3. Refactor — clean up green

With the tests passing, improve names, remove duplication, extract units, tidy structure.
Re-run after each change; it stays green. Do not add behavior or change the tests here. Skipping
is valid when the code is already minimal and focused — say so. **Gate:** still green (show the
run).

### 4. Loop

Repeat for the next slice. For full-stack features, finish the backend cycle(s) before the
frontend cycle(s), so the frontend tests can assert against a real backend contract. Keep each
test focused on one behavior; stop when the behaviors the user asked for are covered — don't
gold-plate with cases nobody needs.

## Out-clauses

The user can override at any time:
- "skip TDD, just write it" → skip the loop cleanly, do not lecture. Consider adding a test after.
- "I'll write the tests myself" → implement, leave the tests to them.
- For a trivial one-liner with obvious behavior, use judgment and state the call: "This is a
  one-line pure helper — writing it and a single test together rather than strict red-first.
  Object?"

When running unattended (CI, an autonomous workspace) with no user to answer, don't block on the scope question — state the first behavior you assumed and proceed, noting the assumption in your report.

## Tradeoff acknowledgment

TDD front-loads effort: you write the test before the code and iterate in small cycles. The cost
is real (more round-trips) and so is the benefit (coverage from day one, a tight spec, minimal
un-asked-for code). Don't let it drift into over-testing trivial glue or designing far beyond the
behavior requested — that trades one excess for another.
