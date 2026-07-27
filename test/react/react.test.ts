import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { install } from "../../src/install.ts";
import { listStacks, stackMeta } from "../../src/templates.ts";
import { useSandbox } from "../helpers.ts";

const ctx = useSandbox();

test("react: is a discoverable stack with picker metadata", () => {
	expect(listStacks()).toContain("react");
	expect(stackMeta("react").label).toBe("React");
});

test("react: ships the react-testing skill and its Vitest testing rule in AGENTS.md", () => {
	install({ target: ctx.target, stack: "react", commitHelper: false });
	expect(
		existsSync(join(ctx.target, ".agent-equip/skills/react-testing.md")),
	).toBe(true);
	expect(
		existsSync(join(ctx.target, ".claude/skills/react-testing/SKILL.md")),
	).toBe(true);
	const agents = readFileSync(join(ctx.target, "AGENTS.md"), "utf8");
	expect(agents).toContain("Vitest");
	expect(agents).toContain("`.agent-equip/skills/react-testing.md`");
});

test("react: ships the precommit hook and Conductor setup", () => {
	install({ target: ctx.target, stack: "react", commitHelper: false });
	expect(existsSync(join(ctx.target, ".agent-equip/precommit"))).toBe(true);
	expect(existsSync(join(ctx.target, ".conductor/setup.sh"))).toBe(true);
	expect(
		readFileSync(join(ctx.target, ".agent-equip/precommit"), "utf8"),
	).toContain("vitest");
});
