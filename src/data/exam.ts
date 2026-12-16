export type DomainTask = {
  id: string;
  text: string;
  how: string[];
  verify: string;
};

export type Domain = {
  id: string;
  name: string;
  weight: number;
  color: string;
  summary: string;
  tasks: DomainTask[];
  examLens: string[];
  keyConcepts: { term: string; detail: string; how: string[] }[];
  pitfalls: string[];
  practice: string[];
};

export type Scenario = {
  id: number;
  title: string;
  summary: string;
  domains: string[];
  keyTech: string[];
  decisions: { prompt: string; options: { text: string; correct: boolean; why: string }[] }[];
};

export const examFacts = {
  name: "Claude Certified Architect – Foundations",
  code: "CCAR-F",
  level: "Foundations",
  questions: 60,
  scored: "60 scenario-based multiple-choice questions (MCQ), 1 correct answer each",
  structure: "4 scenarios drawn at random from a published bank of 6 per sitting",
  duration: "120 minutes (plan ~135 min seat time)",
  passing: "720 / 1000 (scaled)",
  fee: "$125 USD (before partner-tier discount)",
  validity: "12 months",
  prerequisites: "No formal prerequisites (6+ months hands-on Claude experience strongly recommended)",
  delivery: "Pearson VUE (online proctored or test center)",
  languages: "English, Japanese",
  audience: "Solution architects designing/implementing production Claude applications (6+ months recommended across Claude API, Agent SDK, Claude Code, MCP).",
  registration: "Requires Claude Partner Network company email/domain; registration via Anthropic Partner Academy / Skilljar (verify current eligibility/flow).",
  guideVersion: "Aligned to exam guide v1.2 (Dec 2026 public update). Verify against the latest official PDF before scheduling.",
};

export const domains: Domain[] = [
  {
    id: "d1",
    name: "Agentic Architecture & Orchestration",
    weight: 27,
    color: "#4f8cff",
    summary: "Design agent loops, multi-agent coordination, tool-use control, state, and handoffs for autonomous but bounded systems.",
    tasks: [
      { id: "1.1", text: "Design and implement agentic loops for autonomous task execution.", how: [
        "Define the task goal, available tools, stop condition, and max steps/budget before coding.",
        "Implement the loop: call model → if stop_reason is tool_use, execute requested tool in your harness → append tool_result (matching tool_use_id) → call model again.",
        "Handle end_turn as completion; handle other stop reasons (max_tokens/stop_sequence) defensively.",
        "Add guardrails: step limit, timeout, permission checks, and verification before final answer."
      ], verify: "Done when a trace shows tool_use -> tool_result -> end_turn, plus a safe stop on error/limit." },
      { id: "1.2", text: "Orchestrate multi-agent systems with coordinator and subagent patterns.", how: [
        "Use a coordinator only when work needs specialization, isolation, or parallelism; otherwise keep one agent.",
        "Define each subagent's role, tool allowlist, and required output schema.",
        "Have coordinator delegate, collect structured results, resolve conflicts, and produce final response.",
        "Keep coordinator responsible for recovery/escalation policy."
      ], verify: "Done when coordinator can dispatch to 2+ specialists and merge their structured outputs." },
      { id: "1.3", text: "Configure subagent invocation, context passing, and spawning.", how: [
        "Spawn a subagent with a focused prompt: goal, constraints, inputs, and exact deliverable format.",
        "Pass only relevant context (IDs, key facts, file paths) — not full history/log dumps.",
        "Scope tools to the minimum needed for that subagent's job.",
        "Require evidence/provenance in the subagent's return payload."
      ], verify: "Done when subagent completes with minimal context and no unnecessary tool access." },
      { id: "1.4", text: "Implement multi-step workflows with enforcement and handoff.", how: [
        "Model workflow states (gather -> act -> verify -> report) and allowed transitions.",
        "Add enforcement gates for risky actions (policy check, approval, schema validation).",
        "Persist handoff payload: current state, completed steps, evidence, open risks, next owner.",
        "Design resume/retry behavior for each failed step."
      ], verify: "Done when a failed mid-step can be resumed or handed off without losing state." },
      { id: "1.5", text: "Apply Agent SDK hooks for tool call interception.", how: [
        "Pick hook points (e.g., pre-tool-use / post-tool-use) supported by your SDK/runtime.",
        "In pre-hook: validate tool name/args, enforce policy/allowlist, redact secrets, block unsafe calls.",
        "In post-hook: log result metadata, detect errors, emit audit/provenance records.",
        "Keep hooks deterministic and fast; fail closed for high-risk actions."
      ], verify: "Done when a forbidden tool call is blocked and an allowed call is logged with outcome." },
      { id: "1.6", text: "Design task decomposition strategies.", how: [
        "Split by dependency and risk: independent read/analysis tasks first, mutating actions last.",
        "Give each subtask an owner, inputs, output schema, and definition of done.",
        "Parallelize only independent subtasks; serialize when state conflicts exist.",
        "Recompose with verification against the original goal/acceptance criteria."
      ], verify: "Done when each subtask is independently testable and the recomposed result meets criteria." },
      { id: "1.7", text: "Manage session state, resumption, and forking.", how: [
        "Choose resume when continuing same task; fork for alternate approach; fresh session for unrelated/contaminated context.",
        "Store minimal durable state: objective, decisions, artifacts, tool outcomes, unresolved risks.",
        "On resume, restate critical constraints and last known good state.",
        "Verify session semantics against current SDK/product docs (behavior evolves)."
      ], verify: "Done when you can justify resume vs fork vs fresh for 3 scenarios with state preserved safely." },
    ],
    examLens: [
      "Know the loop: gather context -> act (tool/model) -> verify -> repeat/stop.",
      "Pick the smallest architecture that meets reliability/latency/cost needs.",
      "Use coordinator + specialists when tasks differ in tools, context, or risk.",
      "State/session decisions (resume vs fork vs fresh) affect correctness and auditability.",
    ],
    keyConcepts: [
      { term: "Agentic loop", detail: "Model reasons, selects tools/actions, observes results, and continues until stop condition. The harness (your code) executes tools and enforces boundaries.", how: ["Implement call->tool_result->call cycle.", "Log stop_reason, tool calls, and final decision.", "Add max-steps and timeout stop conditions."] },
      { term: "stop_reason", detail: "Common stop reasons: 'tool_use' = model requested a tool call (execute it, return tool_result, continue loop); 'end_turn' = model finished its turn. Handle other stop reasons defensively (e.g., max_tokens/stop_sequence) per current API docs.", how: ["Branch on stop_reason explicitly.", "For tool_use: execute tool, return tool_result with matching tool_use_id.", "For end_turn: validate/return answer; for max_tokens: continue or summarize safely."] },
      { term: "Coordinator + subagents", detail: "Coordinator decomposes/dispatches; subagents do focused work with limited tools/context and return structured results.", how: ["Define coordinator contract and subagent contracts.", "Give each subagent only needed tools/context.", "Require structured output schema from each subagent."] },
      { term: "Subagent spawning (Task/Agent tool)", detail: "Subagents can be spawned for isolated work (tool/name varies by surface; verify current Claude Code/SDK naming). Pass only needed context; define clear deliverable and schema.", how: ["Write a task prompt with objective, constraints, inputs, output schema.", "Pass file paths/IDs, not whole transcripts.", "Set least-privilege tool access."] },
      { term: "Hooks (lifecycle/tool interception)", detail: "Intercept lifecycle/tool events for validation, logging, policy, or blocking (e.g., pre/post tool-use hooks). Verify exact hook names/events in the current Agent SDK/Claude Code docs.", how: ["Register pre-tool hook for arg/policy validation.", "Register post-tool hook for audit logging/redaction.", "Test deny + allow paths."] },
      { term: "State/resume/fork", detail: "Resume continues session state; fork branches for alternative paths; fresh context avoids contamination but loses history. Verify exact session semantics in current SDK/product docs.", how: ["Persist state snapshot after key steps.", "Use resume for same goal, fork for alternatives, fresh for clean slate.", "Restate critical constraints on resume."] },
    ],
    pitfalls: [
      "Letting agents run unbounded without stop/approval/budget conditions.",
      "Passing whole conversation/context to every subagent (cost + confusion + leakage).",
      "Using multi-agent when a single agent with tools is enough.",
      "Treating model text as completion without tool/result verification.",
    ],
    practice: [
      "Design a coordinator for the multi-agent research scenario; define each subagent's input/output schema.",
      "Write pseudocode for a loop that handles tool_use, tool errors, max steps, and end_turn.",
      "Choose resume vs fork for: retry after tool failure, explore alternative plan, new customer ticket.",
    ],
  },
  {
    id: "d2",
    name: "Tool Design & MCP Integration",
    weight: 18,
    color: "#2fbf71",
    summary: "Expose the right tools with clear contracts, safe errors, and appropriate MCP/server configuration.",
    tasks: [
      { id: "2.1", text: "Design tool interfaces with clear descriptions.", how: [
        "Name tools with specific action + object (e.g., lookup_order, process_refund).",
        "Write description: what it does, when to use, when not to use, side effects, return shape.",
        "Define JSON schema with types, required fields, enums, constraints, and additionalProperties policy.",
        "Add examples for ambiguous args and document idempotency/irreversibility."
      ], verify: "Done when a model can pick the right tool and produce valid args from the description alone." },
      { id: "2.2", text: "Implement structured error responses for MCP tools.", how: [
        "Return tool failure with isError=true (protocol-level result) and structured content.",
        "Include machine-readable fields: code, message, retryable, safe_next_action, details (non-sensitive).",
        "Classify errors: validation, auth, not_found, business_rule, transient, internal.",
        "Never include secrets, tokens, or raw sensitive stack traces."
      ], verify: "Done when caller can decide retry vs escalate from the error payload without guessing." },
      { id: "2.3", text: "Distribute tools across agents and configure tool access.", how: [
        "List tools by risk: read-only, mutating, destructive/external.",
        "Give each agent the minimum set needed (coordinator often no mutating tools).",
        "Use allowlists/scoped config per agent/subagent/environment.",
        "Add human approval for destructive/irreversible actions."
      ], verify: "Done when no agent can call a tool outside its role; destructive tools are gated." },
      { id: "2.4", text: "Integrate MCP servers into Claude Code and agent workflows.", how: [
        "Configure MCP server in the correct scope (.mcp.json/project/user) with command/env/auth.",
        "Review trust boundary: what data/server can access, what tools it exposes.",
        "Test discovery (tool list), a safe read call, and an error path.",
        "Document when to use MCP vs built-in local tool vs simple function."
      ], verify: "Done when server tools are discoverable, callable, and scoped with documented trust assumptions." },
      { id: "2.5", text: "Select and apply the built-in tools (Read, Write, Edit, Bash, Grep, Glob).", how: [
        "Prefer least-powerful tool: Glob to find files, Grep to search content, Read to inspect, Edit for targeted changes, Write for new files, Bash for commands/tests.",
        "Use Bash for system commands, not as a replacement for Read/Grep/Edit.",
        "Scope searches (paths/globs) to reduce noise and context waste.",
        "After edits, run verification commands (tests/lint/typecheck) via Bash."
      ], verify: "Done when each action uses the narrowest tool and results are verified." },
    ],
    examLens: [
      "Tool descriptions are prompt surface area: be explicit about inputs, side effects, and when to use/not use.",
      "Errors should be structured/actionable (and use MCP isError semantics) so the agent can recover or escalate.",
      "Least privilege: give each agent only tools it needs; separate read vs mutating tools.",
      "MCP is for tool/data connectivity; don't confuse it with agent-to-agent protocol (A2A).",
    ],
    keyConcepts: [
      { term: "MCP primitives", detail: "Servers expose tools (actions), resources (context/data), and prompts/templates. Clients discover capabilities.", how: ["Inspect server capabilities.", "Use tools for actions, resources for context, prompts for reusable templates.", "Expose only needed primitives."] },
      { term: "Tool schema quality", detail: "Use precise names, typed params, required/optional fields, enums, and examples in descriptions. Avoid ambiguous catch-all tools.", how: ["Write strict JSON schema.", "Mark required vs optional.", "Add enums/constraints and clear descriptions."] },
      { term: "Tool error contract", detail: "Mark tool execution failures as errors (MCP tool result isError) and return structured, machine-readable content: what failed, why, code, retryable?, safe next action. Never leak secrets/stack traces.", how: ["Return isError for failures.", "Include code/retryable/safe_next_action.", "Map error type to caller behavior (retry/escalate/ask user)."] },
      { term: "Tool distribution", detail: "Coordinator may only plan/delegate; specialist gets domain tools. Use allowedTools / scoped access where supported.", how: ["Make a tool-access matrix per agent.", "Deny by default; allow minimally.", "Gate mutating tools with approval."] },
      { term: "Claude Code built-ins", detail: "Read/Write/Edit/Bash/Grep/Glob are core local tools; choose the least powerful tool that works (Grep/Glob/Read before Bash when possible).", how: ["Map task to tool before acting.", "Avoid Bash for file reading/searching when dedicated tool exists.", "Verify after mutation."] },
      { term: "MCP config", detail: "Project/user MCP config (e.g., .mcp.json) defines servers/commands/env. Review trust, auth, and data exposure before enabling.", how: ["Add server config in correct scope.", "Store secrets in env/secret manager, not committed files.", "Test connect/list/call/error paths."] },
    ],
    pitfalls: [
      "Vague tool descriptions causing wrong tool selection or bad args.",
      "Returning raw stack traces/secrets to the model.",
      "Giving every agent every tool, including destructive ones.",
      "Using MCP where a simple local function/tool would do.",
    ],
    practice: [
      "Design MCP tools for customer support: get_customer, lookup_order, process_refund, escalate_to_human. Specify schemas and errors.",
      "Which tool for: find files named *.test.ts, search 'TODO', edit one function, run tests? (Glob/Grep/Read/Edit/Bash).",
      "Write an error response for process_refund when order is not refundable.",
    ],
  },
  {
    id: "d3",
    name: "Claude Code Configuration & Workflows",
    weight: 20,
    color: "#f59e0b",
    summary: "Configure Claude Code so project context, commands, rules, and review workflows are reliable and scoped.",
    tasks: [
      { id: "3.1", text: "Configure CLAUDE.md hierarchy and scoping.", how: [
        "Put stable project facts in CLAUDE.md: stack, run/test commands, architecture boundaries, safety rules.",
        "Keep it short and factual; remove stale/procedural noise.",
        "Use more specific/project/user-level instructions appropriately (more specific wins).",
        "Never put secrets; reference env/secret manager instead."
      ], verify: "Done when Claude can run/build/test and follow project conventions without repeated prompting." },
      { id: "3.2", text: "Create custom slash commands and skills.", how: [
        "Identify repeated workflow (review, test-fix, migration, release checklist).",
        "Create a skill/command with clear name, description, inputs, and steps.",
        "Limit tool access where supported; include verification/output format.",
        "Test invocation and refine from real failures."
      ], verify: "Done when the command/skill runs consistently and produces expected structured outcome." },
      { id: "3.3", text: "Apply path-specific rules for conditional convention loading.", how: [
        "Create .claude/rules/*.md for distinct areas (API, frontend, tests, infra).",
        "Add path-scoping frontmatter so rules load only for matching files.",
        "Keep rules actionable (do/don't, patterns, required checks).",
        "Test by editing files inside and outside scope."
      ], verify: "Done when only relevant rules apply for a given file path." },
      { id: "3.4", text: "Choose between plan mode and direct execution.", how: [
        "Use direct execution for small, obvious, low-blast-radius changes.",
        "Use plan mode for ambiguous requirements, multi-file refactors, migrations, or risky/prod-impacting work.",
        "In plan mode: inspect codebase, propose smallest safe plan, list risks/tests, then implement.",
        "Switch to execution only after plan is clear."
      ], verify: "Done when mode choice is justified by blast radius, ambiguity, and reversibility." },
      { id: "3.5", text: "Apply iterative refinement techniques.", how: [
        "Make a small change, run the narrowest relevant check, read failure, then revise.",
        "Ask for evidence (test/lint output, diff, repro) not just confidence.",
        "Keep a tight loop: one hypothesis/fix at a time for hard bugs.",
        "Summarize what changed and what was verified."
      ], verify: "Done when each iteration has an observed result and final state is verified." },
      { id: "3.6", text: "Integrate Claude Code into CI/CD pipelines.", how: [
        "Run non-interactively (-p/--print) with explicit prompt and bounded scope.",
        "Constrain permissions/tools; never expose prod secrets.",
        "Request machine-readable output (--output-format/--json-schema) and validate it in CI.",
        "Gate actions on exit code + schema + human review for risky changes."
      ], verify: "Done when CI fails safely on invalid output and only passes on validated structured results." },
    ],
    examLens: [
      "CLAUDE.md is persistent, high-signal project context; keep it concise and factual.",
      "Rules/skills/commands load based on scope and need — use the right mechanism.",
      "Plan mode for risky/ambiguous/multi-file work; direct execution for small bounded edits.",
      "CI use needs non-interactive flags, bounded tools, structured output, and safe permissions.",
    ],
    keyConcepts: [
      { term: "CLAUDE.md hierarchy", detail: "User/project/directory-level instructions can apply; more specific/project context guides behavior. Keep instructions actionable.", how: ["Add commands/architecture/safety rules.", "Keep concise; prune stale content.", "Place nearest to scope that needs it."] },
      { term: ".claude/rules/", detail: "Path-scoped rules (YAML frontmatter) load conditionally for matching files — good for frontend/API/test conventions.", how: ["Create rule file with paths/frontmatter.", "Write concrete conventions/checks.", "Test matching and non-matching files."] },
      { term: "Skills / commands", detail: "Skills (`.claude/skills/*/SKILL.md`) package reusable workflows/knowledge; legacy commands still work. Skills can control invocation and tool access.", how: ["Define trigger/description clearly.", "Script repeatable steps and outputs.", "Restrict tools and include verification."] },
      { term: "Plan mode", detail: "Explore and propose before editing. Use when blast radius is unclear, requirements are ambiguous, or changes are architectural.", how: ["Inspect relevant code first.", "Write plan with risks/tests.", "Execute after approval/clarity."] },
      { term: "Iterative refinement", detail: "Small diffs + run checks + inspect failures + revise. Ask for verification evidence, not confidence.", how: ["Change minimally.", "Run targeted test/lint.", "Fix from observed output."] },
      { term: "Claude Code in CI", detail: "Use non-interactive CLI (`-p/--print`), structured output (`--output-format json`, `--json-schema`), constrained permissions/tools, and review gates.", how: ["Use non-interactive flags.", "Enforce JSON schema.", "Gate merges on validated result."] },
    ],
    pitfalls: [
      "Huge CLAUDE.md with stale/procedural noise (wastes context, causes drift).",
      "Putting secrets in CLAUDE.md/rules/skills or allowing risky commands by default.",
      "Using direct execution for a migration/ambiguous prod bug.",
      "Treating CI agent output as trusted without schema/exit-code/review checks.",
    ],
    practice: [
      "Draft CLAUDE.md for a Nuxt+TS app: stack, commands, architecture boundaries, safety rules.",
      "Create a rule that applies only to `src/api/**`.",
      "Design a CI review step: prompt, JSON schema output, allowed tools, pass/fail handling.",
    ],
  },
  {
    id: "d4",
    name: "Prompt Engineering & Structured Output",
    weight: 20,
    color: "#d946ef",
    summary: "Make model behavior testable with clear instructions, examples, schemas, and validation loops.",
    tasks: [
      { id: "4.1", text: "Design prompts with explicit criteria.", how: [
        "Specify task, audience, inputs, constraints, and definition of done.",
        "Define output format/fields and acceptance criteria (what passes/fails).",
        "Include edge cases and refusal/escalation conditions.",
        "Test with representative good/bad inputs."
      ], verify: "Done when two runs on similar input produce outputs meeting the same criteria." },
      { id: "4.2", text: "Apply few-shot prompting for consistency.", how: [
        "Pick 2-5 representative examples covering normal and edge cases.",
        "Keep examples consistent with the schema/rules you want enforced.",
        "Include one negative/edge example (missing field, ambiguous case) when relevant.",
        "Remove examples that conflict or add unnecessary style noise."
      ], verify: "Done when output format/behavior stabilizes across test inputs." },
      { id: "4.3", text: "Enforce structured output using tool use and JSON schemas.", how: [
        "Define JSON schema (or tool input schema) with required/optional/nullable/enum fields.",
        "Instruct model to return data matching schema only; avoid prose around JSON when machine-consumed.",
        "Validate programmatically before downstream use.",
        "Handle invalid output as an error path, not a success."
      ], verify: "Done when invalid model output is rejected and valid output parses into typed data." },
      { id: "4.4", text: "Implement validation, retry, and feedback loops for extraction.", how: [
        "Parse output; run schema validation then business-rule validation.",
        "On failure, send back specific errors and the prior output/request to fix.",
        "Limit retries (e.g., 1-2); change strategy if same error repeats.",
        "On exhaustion, fallback to human review/queue with evidence."
      ], verify: "Done when system recovers from a fixable error and safely escalates unfixable ones." },
      { id: "4.5", text: "Design batch processing strategies.", how: [
        "Use batch for high-volume, non-urgent, non-interactive jobs (extraction/classification).",
        "Define per-item input, idempotency key, schema, and result storage.",
        "Set concurrency/rate/error handling; capture per-item failures for retry.",
        "Use real-time path for interactive/tool-loop/low-latency needs."
      ], verify: "Done when batch run produces validated per-item results with retryable failure handling." },
      { id: "4.6", text: "Design multi-instance and multi-pass review architectures.", how: [
        "Separate passes by role: generate -> critique/verify -> final decision.",
        "Give verifier explicit checklist/rubric and original evidence.",
        "Use independent pass for high-stakes extraction/review to reduce misses.",
        "Reconcile disagreements with rule: escalate, majority, or human review."
      ], verify: "Done when second pass catches at least one seeded error/false positive in tests." },
    ],
    examLens: [
      "Prompt = task + context + constraints + output contract + eval criteria.",
      "Prefer structured outputs (tool_use/JSON schema) when downstream code consumes results.",
      "Validation-retry loops need bounded retries and error feedback; escalate on repeated failure.",
      "Batch for throughput/cost; real-time tool loops for interactive/stateful work.",
    ],
    keyConcepts: [
      { term: "Explicit criteria", detail: "Define what 'good' means: required fields, allowed values, edge cases, refusal conditions, and format.", how: ["Write acceptance criteria.", "Add edge-case examples.", "Test pass/fail cases."] },
      { term: "Few-shot", detail: "Use representative examples to lock style/format. Include edge cases; avoid contradictory examples.", how: ["Select minimal representative examples.", "Include edge case.", "Remove conflicting examples."] },
      { term: "tool_use / JSON schema", detail: "Schema-constrained outputs reduce parsing ambiguity. Use enums/required/nullable thoughtfully; handle schema violations.", how: ["Define schema.", "Validate response.", "Handle schema errors with bounded retry."] },
      { term: "Validation-retry", detail: "Parse -> validate (schema/business rules) -> feed specific errors back -> retry with limit -> fallback/human review.", how: ["Validate.", "Return specific errors.", "Retry max N then escalate."] },
      { term: "Batch processing", detail: "Message Batches API: async, cost-saving for large non-urgent jobs; know tradeoffs (latency window, no interactive multi-turn tool loop).", how: ["Choose batch for async bulk jobs.", "Track per-item status.", "Use real-time for interactive flows."] },
      { term: "Multi-pass review", detail: "Separate generation from critique/extraction/verification passes to reduce misses and hallucinations.", how: ["Pass 1 generate/extract.", "Pass 2 verify against rubric/evidence.", "Escalate disagreements."] },
    ],
    pitfalls: [
      "Relying on 'return JSON' prose without schema enforcement/validation.",
      "Infinite retries or retrying without telling the model what failed.",
      "Using batch for requests needing immediate user interaction or tool-driven state.",
      "Overlong prompts with conflicting instructions.",
    ],
    practice: [
      "Write a schema for invoice extraction with required/optional/nullable fields and an 'other'+detail pattern.",
      "Design a 2-pass CI review: pass 1 find issues, pass 2 verify/filter false positives.",
      "Given 10k docs overnight, choose batch or real-time and justify.",
    ],
  },
  {
    id: "d5",
    name: "Context Management & Reliability",
    weight: 15,
    color: "#ef4444",
    summary: "Keep the right information in context, handle failures safely, and know when to escalate to humans.",
    tasks: [
      { id: "5.1", text: "Manage conversation context to preserve critical information.", how: [
        "Identify critical state: goal, constraints, decisions, latest tool results, open risks.",
        "Summarize long history into a compact state block; drop stale/noisy details.",
        "Restate key constraints before high-risk actions (lost-in-the-middle mitigation).",
        "Use external state/files for durable notes when appropriate."
      ], verify: "Done when agent can continue after compaction without losing goal/constraints/evidence." },
      { id: "5.2", text: "Design escalation and ambiguity resolution patterns.", how: [
        "Define escalation triggers: missing required info, low confidence, destructive action, policy conflict, repeated failure.",
        "Ask a clarifying question when safe; otherwise escalate with context/options.",
        "Provide handoff payload: what happened, evidence, risk, recommended options, what needs human decision.",
        "Never guess on high-impact ambiguous actions."
      ], verify: "Done when ambiguous/destructive cases produce a clear escalate/clarify path with evidence." },
      { id: "5.3", text: "Implement error propagation across multi-agent systems.", how: [
        "Standardize error/status schema across tools/subagents (ok/error, code, retryable, evidence).",
        "Have subagents return partial results + error status, not silent failure.",
        "Coordinator applies policy: retry bounded times, fallback, or escalate.",
        "Log provenance and final decision."
      ], verify: "Done when a subagent failure surfaces to coordinator and triggers correct recovery/escalation." },
      { id: "5.4", text: "Manage context in large codebase exploration.", how: [
        "Start with structure map (tree/glob), then targeted searches (grep) for symbols/errors.",
        "Read only relevant files/sections; summarize findings as you go.",
        "Avoid dumping whole repo/logs into context.",
        "Record file paths/line evidence for conclusions."
      ], verify: "Done when you locate root cause with targeted reads and cited file paths." },
      { id: "5.5", text: "Design human review workflows and confidence calibration.", how: [
        "Route high-impact/uncertain outputs to human review queue.",
        "Show evidence, confidence/risk signal, proposed action, and alternatives.",
        "Capture reviewer decision and feed back into rules/tests.",
        "Define SLA/ownership for review queue."
      ], verify: "Done when low-confidence/high-risk output is blocked pending human decision with full context." },
      { id: "5.6", text: "Preserve information provenance and handle uncertainty.", how: [
        "Attach source for key claims (file path/line, tool result ID, document source).",
        "Mark unknowns explicitly; use nullable/unknown fields instead of guesses.",
        "Separate observed facts from inferred conclusions.",
        "Propagate uncertainty into final answer and next action."
      ], verify: "Done when every key claim has evidence or is explicitly marked unknown." },
    ],
    examLens: [
      "Context is limited and positional; prioritize critical facts/constraints/recent state.",
      "Escalate when confidence is low, risk is high, or required info is missing/ambiguous.",
      "Errors from tools/subagents must be surfaced with context, not swallowed.",
      "For large codebases, explore strategically (map, targeted search, summaries) not by dumping everything.",
    ],
    keyConcepts: [
      { term: "Context budgeting", detail: "Keep instructions, current task, key decisions, and evidence. Summarize/drop stale detail; use scratchpad/state files when appropriate.", how: ["Classify keep/summarize/drop.", "Summarize verbose history/logs.", "Keep evidence and constraints."] },
      { term: "Lost-in-the-middle", detail: "Important details can be missed in long contexts; place critical constraints prominently and restate key state when needed.", how: ["Put critical constraints up front.", "Restate before risky action.", "Use compact state summaries."] },
      { term: "Escalation design", detail: "Define triggers (low confidence, destructive action, policy ambiguity, repeated tool failure) and handoff payload (what/why/options).", how: ["Define triggers/thresholds.", "Create handoff template.", "Route to human owner."] },
      { term: "Error propagation", detail: "Subagent/tool failures return structured status to coordinator; coordinator decides retry, fallback, or escalate. Avoid silent partial success.", how: ["Standardize error schema.", "Return partial+error.", "Coordinator applies retry/escalate policy."] },
      { term: "Human review", detail: "Use for high-impact/irreversible actions, compliance, or uncertain outputs. Calibrate confidence; show evidence/provenance.", how: ["Define review gates.", "Show evidence/options.", "Record decision."] },
      { term: "Provenance", detail: "Track where claims came from (file, tool result, source doc). Mark unknowns explicitly.", how: ["Cite source IDs/paths.", "Label inferred vs observed.", "Mark unknowns, don't invent."] },
    ],
    pitfalls: [
      "Stuffing entire repos/logs into context instead of targeted retrieval.",
      "Auto-acting on ambiguous destructive requests.",
      "Hiding tool errors and producing a confident final answer.",
      "No audit trail for agent decisions/actions.",
    ],
    practice: [
      "Define escalation triggers for a refund-processing agent.",
      "A subagent fails after 2 retries: what does coordinator return/log/do next?",
      "How would you explore a 5M-line codebase for an auth bug with minimal context waste?",
    ],
  },
];
