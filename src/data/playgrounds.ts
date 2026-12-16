export type PlaygroundGuide = {
  id: "loop" | "mcp" | "schema" | "context";
  title: string;
  goal: string;
  prerequisites: string[];
  howToStart: string[];
  whatToDo: string[];
  whatToObserve: string[];
  mistakes: string[];
};

export const playgroundGuides: PlaygroundGuide[] = [
  {
    id: "loop",
    title: "Agent Loop",
    goal: "Understand the real agentic loop: model requests tool use, your harness executes tools, returns tool_result, and the model continues until a safe stop condition.",
    prerequisites: ["Know D1 terms: stop_reason, tool_use, end_turn, coordinator/harness."],
    howToStart: [
      "Leave defaults (tool_use + Success) and click Next step until the end.",
      "Read the trace as an API/message sequence, not as 'the model ran the tool'.",
      "Reset, then switch to 'non-retryable error' and step through again.",
    ],
    whatToDo: [
      "Map each step to a system responsibility: gather context, model decision, tool execution, verification, final response.",
      "Identify the stop condition in each run (end_turn) and the branch condition (tool_use).",
      "Practice the safe path for a non-retryable business error: no blind retry; explain/escalate.",
    ],
    whatToObserve: [
      "tool_use means execute the requested tool and continue the loop with a tool_result.",
      "The harness verifies outcomes and applies policy/budget/permissions; the model proposes actions.",
      "Error handling is a design choice: retryable vs non-retryable changes the next action.",
    ],
    mistakes: [
      "Assuming the model executed the tool itself.",
      "Retrying non-retryable business-rule failures.",
      "Ending without verification after a mutating action (refund).",
    ],
  },
  {
    id: "mcp",
    title: "MCP Tool Designer",
    goal: "Design a tool contract the model can use safely: clear name/description, strict input schema, and structured errors.",
    prerequisites: ["Know D2: tool schema quality, least privilege, structured errors, MCP primitives."],
    howToStart: [
      "Read the default lookup_order tool and its checks.",
      "Make one change at a time (name, description, schema, error contract) and watch the quality check.",
      "Try making the tool mutating in description and ensure side effects are explicit.",
    ],
    whatToDo: [
      "Write a description that says what it does, when to use it, and side effects/read-only status.",
      "Tighten schema: required fields, types, enums, additionalProperties false where appropriate.",
      "Define an error contract: isError=true plus machine-readable code/retryable/safe_next_action (no secrets).",
    ],
    whatToObserve: [
      "Tool descriptions are prompt surface area; ambiguity causes bad tool calls.",
      "Schema quality reduces bad args and downstream validation failures.",
      "Structured errors let the agent recover or escalate safely.",
    ],
    mistakes: [
      "Vague names like doThing or handle.",
      "Returning raw stack traces or secrets.",
      "Marking everything retryable (or retrying business-rule failures).",
    ],
  },
  {
    id: "schema",
    title: "Structured Output",
    goal: "Practice schema-first extraction: validate output, feed specific errors back, retry bounded times, and never invent missing values.",
    prerequisites: ["Know D4: JSON schema/tool_use, validation-retry, nullable/optional fields, provenance."],
    howToStart: [
      "Click a preset (valid/invalid/missing-field) and read the validation result.",
      "Fix one error at a time and confirm the result turns green.",
      "Use 'missing due_date' to practice nullable fields + lower confidence instead of guessing.",
    ],
    whatToDo: [
      "Break the JSON (wrong type, bad enum, extra property) and inspect the exact error list.",
      "Use the generated retry prompt mentally: it should contain only specific validation feedback.",
      "Decide when to stop: after bounded retries, escalate/fallback rather than looping forever.",
    ],
    whatToObserve: [
      "Schemas make downstream automation reliable; prose-only JSON is fragile.",
      "Validation feedback should be specific and actionable.",
      "Unknown values should be represented safely (null/unknown pattern) with provenance/confidence.",
    ],
    mistakes: [
      "Inventing missing required values.",
      "Infinite retry loops with no new information.",
      "Accepting extra fields when schema expects strict shape.",
    ],
  },
  {
    id: "context",
    title: "Context Budget",
    goal: "Learn to manage finite context by keeping constraints/evidence and dropping/summarizing noise.",
    prerequisites: ["Know D5: context budgeting, lost-in-the-middle, provenance, escalation."],
    howToStart: [
      "Start over budget and remove low-value items first (raw logs, irrelevant repo dump).",
      "Keep task, constraints, tool schemas, and latest evidence; then re-add docs only if needed.",
      "Try to fit under 8000 tokens without losing safety-critical information.",
    ],
    whatToDo: [
      "Classify each item as keep/summarize/drop.",
      "Write a 3-line handoff summary for dropped history/logs (what happened, evidence, open risk).",
      "Identify escalation trigger: what missing info would block a safe action?",
    ],
    whatToObserve: [
      "More context is not always better; relevant context is.",
      "Critical constraints should be prominent (top/system/restated before action).",
      "Provenance (source IDs/file paths/tool results) matters more than raw bulk.",
    ],
    mistakes: [
      "Dropping constraints/safety rules to make room for logs.",
      "Keeping raw noisy traces instead of structured findings.",
      "Acting when required evidence is missing.",
    ],
  },
];
