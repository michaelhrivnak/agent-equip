# Optional: TDD skill-activation hook (NOT installed)

agent-equip ships the TDD workflow **without** a skill-activation hook. The
`test-driven-development` and `tdd-feedback` skills auto-activate on matching work and can be
invoked explicitly. Add the hook below **only if** you observe the skills failing to activate
reliably.

(Separately, this repo *does* install a lightweight `UserPromptSubmit` hook —
`.claude/hooks/feedback-router-reminder.sh` — that only *reminds* the agent to route feedback
through `tdd-feedback`. That one is a nudge, not the forced evaluation described here.)

## What the hook does

A `UserPromptSubmit` hook injects a mandatory evaluation before every response, forcing the agent
to consider skills instead of jumping straight to code:

1. **EVALUATE** — state YES/NO for each available skill, with reasoning.
2. **ACTIVATE** — invoke the relevant skill(s).
3. **IMPLEMENT** — only after activation.

In the source write-up (alexop.dev, citing Scott Spence across 200+ prompts) this raised skill
activation from ~20% to ~84%.

## Why it's off by default

- Runs on **every** prompt (latency + token noise on unrelated chatter).
- Adds a runtime dependency (the script + its interpreter) and a timeout to manage.
- For a workflow you invoke deliberately, explicit activation is enough.

## How to add it later

1. Create `.claude/hooks/user-prompt-skill-eval.sh` (or `.ts`) that prints the MANDATORY SKILL
   ACTIVATION SEQUENCE text above to stdout. Keep it fast (< the configured timeout).
2. Register it in `.claude/settings.json` alongside the existing `UserPromptSubmit` entry:

```json
{
  "hooks": {
    "UserPromptSubmit": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/user-prompt-skill-eval.sh\"",
            "timeout": 5
          }
        ]
      }
    ]
  }
}
```

Source: https://alexop.dev/posts/custom-tdd-workflow-claude-code-vue/
