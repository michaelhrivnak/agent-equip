---
name: tdd-feedback
description: Use when addressing feedback or change requests on already-completed work — code-review comments, bug reports, or "remove / rename / change X after it shipped". Classifies each item — bug / behavior change / pure cleanup / non-code — and routes it into the correct test-driven phase (a failing reproducer for bugs, a new red slice for behavior changes, a green-suite refactor for cleanup, or a direct edit). Skip for building brand-new behavior — use test-driven-development instead — and for changes the user has explicitly said are not TDD work.
---

<!-- managed by agent-equip — edit this file and it becomes yours (agent-equip then stops updating it); customize by adding your own skill alongside instead. -->

# TDD Feedback Router

This skill is a **classifier + router**, not a new loop. The red → green → refactor machinery
lives in the `test-driven-development` skill — this skill only decides *which phase* a piece of
feedback enters, then defers all the write-test / make-pass / refactor mechanics and gates to it.
Do not duplicate the loop here.

`test-driven-development` fires on "implement / build / add" (new work). This one fires on
feedback against work that is **already done**. They classify on different axes: the other skill
sizes a *slice* of new behavior; this one classifies the *feedback type* (bug / behavior change /
cleanup / non-code).

## When this activates

- Work is **clearly TDD-driven** (an active cycle, or the user invoked this skill / said "use
  tdd-feedback") → route on any review / bug / change-request language.
- **Otherwise → confirm first.** When it isn't clear the work runs via TDD, ask before routing —
  don't hijack an ordinary edit.

## Approval before dispatch

Every code branch shows its classification and a short plan for approval before any test or code
is written. Only the DIRECT (non-code) branch skips approval.

## Hard rules

- **Bug → test-first, ALWAYS.** A failing reproducer goes in (red) before the fix (Beck's
  regression-test pattern). Never patch the code first.
- **Cleanup → refactor only against a GREEN suite.** Two hats: never mix structural and
  behavioral change in one pass.
- **Behavior change → a new slice**, one at a time, approved first. Never bolt it onto a refactor.
- **Ambiguous / mixed feedback → SPLIT it.** Route each item separately. Don't batch a "fix this
  bug and also add X and rename Y" comment as one cycle.

## Classifier

```
Feedback item in →
 ├─ Behavior wrong / something broken?      → BUG
 │     full red → green → refactor cycle; RED = a failing reproducer test
 │     show classification + the red plan → then run the loop
 │
 ├─ New / changed behavior?                 → SLICE
 │  ("also do X", "change the validation")
 │     hand to the normal test-driven-development loop, starting at a new red slice
 │
 ├─ Pure structural cleanup?                → REFACTOR HAT
 │  (rename, extract, env→const, dedup)
 │     PRECONDITION: run the full suite, show it GREEN now
 │     refactor only, behavior-preserving; POST: still green (show the run)
 │     A test breaks → it tested implementation, not behavior; fix the test, flag it
 │
 └─ Non-code? (docs, comments, prose naming) → DIRECT
       handle directly, no cycle, no plan card
```

| Class        | Phase(s)                                   | Gates                                              |
|--------------|--------------------------------------------|----------------------------------------------------|
| BUG          | red (reproducer) → green → refactor         | red fails for the right reason · green passes · stays green |
| SLICE        | normal test-driven-development loop         | the same three gates                               |
| REFACTOR HAT | refactor only                               | precondition green · post-refactor still green     |
| DIRECT       | none                                        | none                                               |

## Reference

- See `test-driven-development` for loop mechanics, gate wording, and slice sizing — don't
  duplicate them here.
- **Integration:** if your harness has a review-comment gathering step (e.g. the `review-comments`
  skill), run it first to collect + group the feedback, then invoke this skill **per item**.

## Convention note

The **SLICE branch** — treating a behavior-change review comment as a new red slice — is a house
convention extending Canon TDD, not an authoritative cited rule. The BUG (regression test) and
REFACTOR (green-suite, two-hats) branches are well established; the behavior-change routing is
the opinionated part.
