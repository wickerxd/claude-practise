export type QuizQ = {
  id: string;
  domain: string;
  scenario?: string;
  type: "single" | "multi";
  prompt: string;
  options: string[];
  answer: number[]; // indexes
  explanation: string;
  source: string;
};

export const quiz: QuizQ[] = [
  {
    id: "q1", domain: "D1", scenario: "S3 Multi-Agent Research",
    type: "single",
    prompt: "A coordinator agent delegates research to search/analysis subagents. What context should it pass?",
    options: [
      "The full conversation, all tool logs, and every document found so far",
      "Only the focused task, constraints, relevant inputs, and required output schema",
      "No context; subagents should infer from the model name",
      "Only the final answer format, but no task goal"
    ],
    answer: [1],
    explanation: "Subagents work best with minimal relevant context plus a clear deliverable/schema. Full-history passing wastes tokens and can leak irrelevant/confusing state.",
    source: "CCAR-F D1.2/D1.3; Claude Code subagent/context guidance."
  },
  {
    id: "q2", domain: "D2", scenario: "S1 Customer Support",
    type: "single",
    prompt: "An MCP refund tool fails because the order is outside the refund window. What should the tool return?",
    options: [
      "A stack trace including internal DB credentials",
      "A tool error result (isError=true) with structured content: reason code/message, retryable flag, and safe next action",
      "HTTP 200 with plain text 'ok' so the agent continues",
      "No response; let the agent timeout"
    ],
    answer: [1],
    explanation: "Tool failures should be marked as errors and include structured, actionable, safe content. The agent needs to know why it failed and what to do next (retry, explain, escalate) without leaking secrets.",
    source: "CCAR-F D2.2; MCP tool-result error guidance (verify current spec)."
  },
  {
    id: "q3", domain: "D3", scenario: "S2 Code Generation",
    type: "single",
    prompt: "Your team wants API-specific coding conventions to apply only when editing files under src/api/. Where should they go?",
    options: [
      "In .claude/rules/ with path-scoping frontmatter for src/api/**",
      "In a global personal note outside the repo",
      "Only in the README with no Claude-readable config",
      "Hardcoded into every source file as comments"
    ],
    answer: [0],
    explanation: "Path-specific rules in .claude/rules/ load conditionally for matching files, keeping context relevant and maintainable.",
    source: "CCAR-F D3.3; Claude Code memory/rules docs."
  },
  {
    id: "q4", domain: "D4", scenario: "S6 Structured Extraction",
    type: "single",
    prompt: "You are extracting invoice data for downstream automation. Which approach is most reliable?",
    options: [
      "Ask for 'JSON please' in prose and parse whatever comes back",
      "Define a JSON schema/tool schema, validate outputs, and run a bounded retry loop with validation errors",
      "Disable validation so malformed records pass through",
      "Use few-shot examples but accept any field names the model chooses"
    ],
    answer: [1],
    explanation: "Structured output + validation + bounded retry gives deterministic handling. Prose-only JSON is fragile; validation prevents bad downstream data.",
    source: "CCAR-F D4.3/D4.4; Anthropic structured outputs/tool use guidance."
  },
  {
    id: "q5", domain: "D5", scenario: "S1 Customer Support",
    type: "single",
    prompt: "A support agent is 40% confident that a refund request is fraudulent. What is the best design?",
    options: [
      "Auto-approve refund to minimize handle time",
      "Auto-deny and close ticket with no record",
      "Escalate to human review with evidence, confidence/risk signal, and recommended next actions",
      "Delete the customer record"
    ],
    answer: [2],
    explanation: "Low-confidence/high-risk decisions need escalation with provenance and clear handoff. This preserves safety and auditability.",
    source: "CCAR-F D5.2/D5.5; agent safety/guardrails guidance."
  },
  {
    id: "q6", domain: "D1", type: "multi",
    prompt: "Which are valid reasons to split work into coordinator + subagents? (Select all that apply)",
    options: [
      "Specialist tasks need different tool permissions/context",
      "You want to isolate noisy exploration from main context",
      "You want every subagent to share and mutate one giant prompt with no boundaries",
      "Parallel independent workstreams can complete faster"
    ],
    answer: [0,1,3],
    explanation: "Subagents are useful for isolation, specialization, and parallelism. Shared uncontrolled mutable context is the opposite of good orchestration.",
    source: "CCAR-F D1.2/D1.3; Claude Code subagents docs."
  },
  {
    id: "q7", domain: "D2", type: "single",
    prompt: "For Claude Code, which tool choice is best to find all files named *.test.ts?",
    options: ["Bash cat on guessed paths", "Glob", "Edit", "Read every file"],
    answer: [1],
    explanation: "Glob is the purpose-built file pattern matching tool. Grep searches content; Read reads files; Edit modifies.",
    source: "CCAR-F D2.5; Claude Code tool selection."
  },
  {
    id: "q8", domain: "D3", scenario: "S5 CI/CD",
    type: "single",
    prompt: "You run Claude Code in CI for PR review. Which setup is most appropriate?",
    options: [
      "Interactive mode, all tools enabled, free-form prose output",
      "Non-interactive mode (-p), constrained tools/permissions, JSON/schema output validated by CI",
      "Allow it to mutate production secrets for convenience",
      "Skip exit codes and trust the model's summary"
    ],
    answer: [1],
    explanation: "CI needs non-interactive execution, bounded permissions, and machine-validated structured outputs to be safe and automatable.",
    source: "CCAR-F D3.6; Claude Code headless/CLI docs."
  },
  {
    id: "q9", domain: "D4", type: "single",
    prompt: "When is the Message Batches API the better fit?",
    options: [
      "You need an immediate interactive chat response with tool calls in a live UI",
      "You have a large volume of non-urgent extraction jobs where latency is acceptable",
      "You need sub-second autocomplete",
      "You need to stream partial tokens to a user"
    ],
    answer: [1],
    explanation: "Batch is optimized for high-volume asynchronous work with cost advantages; it is not for low-latency interactive tool loops.",
    source: "CCAR-F tech appendix (Message Batches API); Anthropic API docs."
  },
  {
    id: "q10", domain: "D5", scenario: "S3 Multi-Agent Research",
    type: "single",
    prompt: "A final report claims a statistic but no source/tool record exists. What should the system do?",
    options: [
      "Publish it anyway; confidence sounds high",
      "Mark as unverified/remove claim, or attach provenance from retrieved source before publishing",
      "Hide the citation requirement from users",
      "Ask a subagent to fabricate a citation"
    ],
    answer: [1],
    explanation: "Provenance matters. Claims should be grounded in retrieved/tool evidence; uncertainty must be explicit.",
    source: "CCAR-F D5.6; RAG/evaluation grounding practices."
  },
  {
    id: "q11", domain: "D1", type: "single",
    prompt: "In an Agent SDK/tool-use loop, what does stop_reason 'tool_use' usually mean?",
    options: [
      "The task is fully complete and no tools ran",
      "The model requested a tool call; your harness executes it, returns tool_result, and continues the loop",
      "The API key is invalid",
      "The context window is empty"
    ],
    answer: [1],
    explanation: "tool_use indicates the model wants a tool executed by your application/harness. end_turn indicates the model finished its turn; also handle other stop reasons defensively (e.g., max_tokens).",
    source: "CCAR-F D1.1; Anthropic tool-use/agentic loop docs (verify current API)."
  },
  {
    id: "q12", domain: "D2", type: "multi",
    prompt: "Good MCP tool interface design includes: (Select all that apply)",
    options: [
      "Clear names/descriptions and typed input schemas",
      "Structured, safe error responses",
      "Least-privilege tool distribution per agent",
      "Returning secrets in error text to help debugging"
    ],
    answer: [0,1,2],
    explanation: "Good tools are discoverable, typed, safe, and scoped. Never expose secrets in tool outputs/errors.",
    source: "CCAR-F D2.1-D2.3; MCP security/best practices."
  },
  {
    id: "q13", domain: "D3", type: "single",
    prompt: "When is plan mode the better choice in Claude Code?",
    options: [
      "Fixing a one-character typo with obvious scope",
      "A risky migration across multiple services with unclear edge cases",
      "Renaming a variable in one file with tests already identified",
      "Generating a commit message after changes are done"
    ],
    answer: [1],
    explanation: "Plan mode is for ambiguous/high-blast-radius work where exploration and sequencing reduce risk.",
    source: "CCAR-F D3.4; Claude Code common workflows."
  },
  {
    id: "q14", domain: "D4", scenario: "S5 CI/CD",
    type: "single",
    prompt: "A CI review agent produces noisy false positives. Best improvement?",
    options: [
      "Add explicit review criteria/rubric, severity definitions, and a second verification pass",
      "Tell it to be stricter without defining criteria",
      "Remove structured output",
      "Increase max tokens only"
    ],
    answer: [0],
    explanation: "Explicit criteria and multi-pass verification improve precision and consistency. Vague strictness usually increases noise.",
    source: "CCAR-F D4.1/D4.6."
  },
  {
    id: "q15", domain: "D5", type: "single",
    prompt: "A subagent hit a tool error and returned partial data. What should the coordinator do?",
    options: [
      "Treat as success and hide the missing part",
      "Record the partial result with error status, then retry/fallback/escalate per policy",
      "Delete all logs to save context",
      "Continue and fabricate the missing fields"
    ],
    answer: [1],
    explanation: "Error propagation requires explicit status and recovery decisions. Partial failures must not become silent success.",
    source: "CCAR-F D5.3."
  }
];
