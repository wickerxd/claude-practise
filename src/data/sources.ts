export const sources = [
  { label: "CCAR-F Exam Guide (official PDF)", url: "https://anthropic-partners.skilljar.com/claude-certified-architect-foundations-certification", note: "Authoritative exam scope/domains/scenarios. Download latest official PDF from Skilljar (this app aligned to v1.2 public update; verify before scheduling)." },
  { label: "Partner Certifications (official)", url: "https://anthropic-partners.skilljar.com/page/partner-certifications", note: "Current cert list, pricing, codes/levels." },
  { label: "CCAR-F Registration/Overview (Skilljar)", url: "https://anthropic-partners.skilljar.com/claude-certified-architect-foundations-certification", note: "Exam overview and official docs links (partner eligibility required)." },
  { label: "Claude Academy (free courses)", url: "https://academy.claude.com/", note: "Free Claude courses/badges (AI Fluency, Claude Code, MCP, API). Badges are not proctored certifications." },
  { label: "Claude Code Docs (features overview)", url: "https://code.claude.com/docs/en/features-overview", note: "CLAUDE.md, skills, hooks, MCP, subagents, plugins." },
  { label: "Claude Code Skills", url: "https://code.claude.com/docs/en/skills", note: "SKILL.md structure, invocation, frontmatter behavior." },
  { label: "Claude Code Subagents", url: "https://code.claude.com/docs/en/sub-agents", note: "Built-in/custom subagents, tool isolation, hooks." },
  { label: "Claude Code Hooks", url: "https://code.claude.com/docs/en/hooks-guide", note: "Lifecycle hooks and automation." },
  { label: "Claude Code MCP", url: "https://code.claude.com/docs/en/mcp", note: "MCP server configuration and scopes." },
  { label: "Model Context Protocol (spec/docs)", url: "https://modelcontextprotocol.io/docs/getting-started/intro", note: "MCP architecture, tools/resources/prompts, transports." },
  { label: "A2A Protocol", url: "https://a2a-protocol.org/latest/topics/a2a-and-mcp/", note: "How A2A differs from MCP." },
  { label: "Anthropic API Tool Use", url: "https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview", note: "Tool use, stop_reason, tool_result loop, schemas." },
  { label: "Anthropic Message Batches", url: "https://platform.claude.com/docs/en/build-with-claude/batch-processing", note: "Batch tradeoffs/constraints." },
  { label: "Building Effective Agents (Anthropic)", url: "https://www.anthropic.com/research/building-effective-agents", note: "Workflows vs agents, simple composable patterns." },
];

export const updateNotes = [
  "Exam format (v1.2-aligned): 60 scenario-based MCQ (1 correct answer each), 120 min, 4 of 6 published scenarios per sitting, scaled 720/1000 pass. Always verify against the latest official exam guide/PDF before scheduling.",
  "Model names/IDs change; the exam and this app focus on behavior (aliases, capability tiers, tool loop) rather than hardcoded version numbers. Verify current model IDs in Anthropic docs before production decisions.",
  "Claude Code features evolve quickly (skills, subagents, hooks, MCP config, CLI flags). Check code.claude.com docs/changelog for latest syntax/fields.",
  "MCP is for context/tools; A2A is for agent-to-agent interoperability. They are complementary, not interchangeable.",
  "Free certificates/badges are useful proof of learning, but they are not the same as a proctored certification exam (CCAR-F is proctored/partner-eligible).",
];
