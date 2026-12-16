import type { Scenario } from "./exam";

export const scenarios: Scenario[] = [
  {
    id: 1,
    title: "Customer Support Resolution Agent",
    summary: "Agent SDK support agent with MCP tools (get_customer, lookup_order, process_refund, escalate_to_human) targeting high first-contact resolution with safe escalation.",
    domains: ["D1", "D2", "D5"],
    keyTech: ["Agent SDK agentic loop", "MCP tool schemas", "structured errors / isError", "escalation rules", "session state"],
    decisions: [
      {
        prompt: "A customer asks for a refund but order data is incomplete. What should the agent do first?",
        options: [
          { text: "Call process_refund immediately with best-guess values.", correct: false, why: "Mutating action with missing required data is unsafe and likely to fail." },
          { text: "Fetch missing context (get_customer/lookup_order), then decide; escalate if policy/identity is ambiguous.", correct: true, why: "Gather context before action; escalate on ambiguity/high-risk uncertainty (D1/D5)." },
          { text: "Ask the model to invent missing fields to keep flow moving.", correct: false, why: "Hallucinated inputs break provenance and can cause wrong refunds." },
        ],
      },
      {
        prompt: "process_refund returns a tool error result (isError) with code 'not_refundable' and retryable=false. Best next step?",
        options: [
          { text: "Retry the same refund call 5 times.", correct: false, why: "Non-retryable business-rule error; retries waste cost/time." },
          { text: "Surface reason to user and offer allowed alternatives or escalate_to_human when needed.", correct: true, why: "Structured error content should drive a safe branch; escalate when policy/exception needs human judgment." },
          { text: "Hide the error and say refund completed.", correct: false, why: "Silent failure is a reliability/safety violation." },
        ],
      },
    ],
  },
  {
    id: 2,
    title: "Code Generation with Claude Code",
    summary: "Use Claude Code in a real repo with CLAUDE.md, rules/skills, and plan mode to implement changes safely.",
    domains: ["D3", "D5"],
    keyTech: ["CLAUDE.md hierarchy", ".claude/rules path scoping", "skills/slash commands", "plan mode", "verification commands"],
    decisions: [
      {
        prompt: "You need a cross-file refactor touching auth and API contracts. Which mode?",
        options: [
          { text: "Direct execution with no plan.", correct: false, why: "High blast radius/ambiguity needs exploration and an approved plan." },
          { text: "Plan mode: inspect, propose smallest safe plan/edge cases, then implement after approval.", correct: true, why: "Matches CCAR-F guidance: plan before code for risky/ambiguous work." },
          { text: "Ask for full repo dump into prompt before doing anything.", correct: false, why: "Context bloat; use targeted exploration." },
        ],
      },
      {
        prompt: "Where should frontend-only conventions (e.g., Vue component rules) live?",
        options: [
          { text: "One giant CLAUDE.md with every rule for every area.", correct: false, why: "Hard to maintain and loads irrelevant context." },
          { text: "Path-scoped rule in .claude/rules/ with frontmatter matching frontend paths.", correct: true, why: "Conditional loading keeps guidance relevant (D3 task 3.3)." },
          { text: "In a random code comment in one component.", correct: false, why: "Not discoverable/systematic." },
        ],
      },
    ],
  },
  {
    id: 3,
    title: "Multi-Agent Research System",
    summary: "Coordinator delegates to search/analysis/synthesis/report subagents to produce cited reports with controlled context and error handling.",
    domains: ["D1", "D2", "D5"],
    keyTech: ["coordinator-subagent pattern", "Task tool spawning", "context passing schemas", "error propagation", "provenance/citations"],
    decisions: [
      {
        prompt: "How should the coordinator pass work to a search subagent?",
        options: [
          { text: "Pass full conversation history and all documents.", correct: false, why: "Overloads context and leaks irrelevant info." },
          { text: "Pass a focused task, constraints, sources/tools allowed, and required output schema.", correct: true, why: "Minimal relevant context + explicit deliverable improves reliability/cost." },
          { text: "Let the subagent guess the goal from repository name.", correct: false, why: "Ambiguous delegation causes drift." },
        ],
      },
      {
        prompt: "The analysis subagent fails due to a tool timeout. What should happen?",
        options: [
          { text: "Coordinator receives structured failure, decides retry/fallback/escalate, and records it.", correct: true, why: "Error propagation must be explicit; coordinator owns recovery policy." },
          { text: "Ignore failure and produce final report anyway.", correct: false, why: "Creates unsupported conclusions." },
          { text: "Kill the whole system with no status.", correct: false, why: "No observability/recovery." },
        ],
      },
    ],
  },
  {
    id: 4,
    title: "Developer Productivity with Claude",
    summary: "Use built-in tools and MCP servers for codebase exploration and automation with least-privilege tool access.",
    domains: ["D2", "D3", "D1"],
    keyTech: ["Read/Grep/Glob/Edit/Bash selection", "MCP server integration", "allowedTools scoping", "subagents for exploration"],
    decisions: [
      {
        prompt: "You need to find where `process_refund` is defined in a large repo. Best first tool?",
        options: [
          { text: "Bash with grep/cat through everything.", correct: false, why: "Less structured; prefer dedicated search tools." },
          { text: "Grep for the symbol (or Glob then Read) with targeted paths.", correct: true, why: "Fast, minimal context, uses purpose-built tools." },
          { text: "Read every file from top to bottom.", correct: false, why: "Context blowup." },
        ],
      },
      {
        prompt: "A codebase-exploration subagent only needs to inspect files. Tool access?",
        options: [
          { text: "Read/Grep/Glob only (no Write/Edit/Bash) unless needed.", correct: true, why: "Least privilege reduces risk and accidental mutation." },
          { text: "All tools including destructive shell commands.", correct: false, why: "Unnecessary risk." },
          { text: "No tools, just guess from filenames.", correct: false, why: "Can't verify." },
        ],
      },
    ],
  },
  {
    id: 5,
    title: "Claude Code for CI/CD (Continuous Integration)",
    summary: "Automated PR review/test generation with non-interactive Claude Code, structured output, and low false-positive prompting.",
    domains: ["D3", "D4"],
    keyTech: ["claude -p/--print", "--output-format json", "--json-schema", "prompt criteria", "multi-pass review"],
    decisions: [
      {
        prompt: "CI needs machine-readable review results. What is the safest output strategy?",
        options: [
          { text: "Ask for prose and regex-parse it.", correct: false, why: "Fragile parsing." },
          { text: "Use structured JSON output (e.g., --output-format/--json-schema) and validate before acting.", correct: true, why: "Deterministic downstream handling (D3/D4)." },
          { text: "Let the agent post directly to prod if it finds no issues.", correct: false, why: "Unsafe side effect without gates." },
        ],
      },
      {
        prompt: "Review bot flags too many false positives. Which fix is best?",
        options: [
          { text: "Add explicit review criteria, severity definitions, and a verification/pass-2 filter step.", correct: true, why: "Clear criteria + multi-pass review reduces noise (D4.1/D4.6)." },
          { text: "Remove all rules and tell it to 'be smart'.", correct: false, why: "Vague prompts increase inconsistency." },
          { text: "Raise model randomness.", correct: false, why: "Harms consistency." },
        ],
      },
    ],
  },
  {
    id: 6,
    title: "Structured Data Extraction",
    summary: "Extract structured data from unstructured docs using schema-constrained outputs, validation-retry, and provenance/uncertainty handling.",
    domains: ["D4", "D5"],
    keyTech: ["JSON schema / tool_use", "required/optional/nullable/enums", "Pydantic/validation retry loop", "batch processing tradeoff", "confidence/provenance"],
    decisions: [
      {
        prompt: "A field is sometimes missing in source documents. Schema design?",
        options: [
          { text: "Make it required and let model guess.", correct: false, why: "Forces hallucination." },
          { text: "Make it optional/nullable (or explicit unknown pattern) and require evidence/provenance.", correct: true, why: "Preserves uncertainty and prevents invented data (D4/D5)." },
          { text: "Drop the field entirely from schema.", correct: false, why: "Loses useful signal when present." },
        ],
      },
      {
        prompt: "10k invoices must be processed overnight, no human interaction. Best approach?",
        options: [
          { text: "Synchronous interactive chat per invoice.", correct: false, why: "Slow/expensive/operationally poor." },
          { text: "Batch processing with schema validation, error handling, and spot human review for low confidence.", correct: true, why: "Batch fits async high-volume; validation+review handle reliability." },
          { text: "Skip validation to maximize speed.", correct: false, why: "Bad data downstream." },
        ],
      },
    ],
  },
];
