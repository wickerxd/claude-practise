import { useEffect, useMemo, useState } from "react";
import { domains, examFacts } from "./data/exam";
import { scenarios } from "./data/scenarios";
import { quiz } from "./data/quiz";
import type { QuizQ } from "./data/quiz";
import { sources, updateNotes } from "./data/sources";
import { playgroundGuides } from "./data/playgrounds";
import { freeCerts } from "./data/freeCerts";

type View = "dashboard" | "domains" | "scenarios" | "playgrounds" | "quiz" | "freecerts" | "sources";
const VIEWS: { id: View; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "domains", label: "Domain Explorer" },
  { id: "scenarios", label: "Scenario Lab" },
  { id: "playgrounds", label: "Playgrounds" },
  { id: "quiz", label: "Practice Quiz" },
  { id: "freecerts", label: "Free Certificates" },
  { id: "sources", label: "Sources & Updates" },
];

function usePersist<T>(key: string, initial: T) {
  const [v, setV] = useState<T>(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : initial; } catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }, [key, v]);
  return [v, setV] as const;
}

export default function App() {
  const [view, setView] = useState<View>("dashboard");
  const [theme, setTheme] = usePersist<"light" | "dark">("ccarf-theme", "light");
  const [checks, setChecks] = usePersist<Record<string, boolean>>("ccarf-checks", {});
  const [quizState, setQuizState] = usePersist<{ answers: Record<string, number[]>; submitted: boolean; score?: number }>("ccarf-quiz", { answers: {}, submitted: false });
  useEffect(() => { document.documentElement.setAttribute("data-theme", theme); }, [theme]);

  const allTasks = domains.flatMap(d => d.tasks.map(t => ({ k: `task:${d.id}:${t.id}`, legacy: `${d.id}:${t.text}` })));
  const totalChecks = allTasks.length;
  const doneChecks = allTasks.filter(t => !!checks[t.k] || !!checks[t.legacy]).length;
  const pct = totalChecks ? Math.round((doneChecks / totalChecks) * 100) : 0;

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <h1>CCAR-F Prep Studio</h1>
          <p>Interactive study app for the <strong>Claude Certified Architect – Foundations</strong> exam. Grounded in the official exam guide + current Claude/MCP docs. Verify live docs before production use.</p>
        </div>
        <div className="top-actions">
          <span className="pill">CCAR-F</span>
          <span className="pill">60 Q / 120 min</span>
          <span className="pill">Pass 720/1000</span>
          <button className="btn small" onClick={() => setTheme(t => t === "light" ? "dark" : "light")}>{theme === "light" ? "Dark mode" : "Light mode"}</button>
        </div>
      </header>

      <div className="layout">
        <aside className="sidebar">
          <nav className="nav">
            {VIEWS.map(v => (
              <button key={v.id} className={view === v.id ? "active" : ""} onClick={() => setView(v.id)}>
                <span>{v.label}</span>
                <span className="count">{v.id === "domains" ? "5" : v.id === "scenarios" ? "6" : v.id === "quiz" ? `${quiz.length}` : v.id === "freecerts" ? `${freeCerts.length}` : ""}</span>
              </button>
            ))}
          </nav>
          <div className="side-meta">
            <div><strong>Study progress</strong> (task checklist)</div>
            <div className="progress-bar"><span style={{ width: `${pct}%` }} /></div>
            <div style={{ marginTop: 6 }}>{doneChecks}/{totalChecks} tasks checked ({pct}%)</div>
            <div style={{ marginTop: 12 }} className="muted">Scope: CCAR-F exam prep. No real exam questions; practice items are original.</div>
          </div>
        </aside>

        <main className="main">
          {view === "dashboard" && <Dashboard checks={checks} setChecks={setChecks} go={setView} />}
          {view === "domains" && <Domains checks={checks} setChecks={setChecks} />}
          {view === "scenarios" && <Scenarios />}
          {view === "playgrounds" && <Playgrounds />}
          {view === "quiz" && <Quiz state={quizState} setState={setQuizState} />}
          {view === "freecerts" && <FreeCerts />}
          {view === "sources" && <Sources />}
        </main>
      </div>
      <div className="footer-note">Built for learning. Exam content is based on public official exam-guide metadata; always confirm details in the official PDF/docs before scheduling.</div>
    </div>
  );
}

function Dashboard({ checks, setChecks, go }: { checks: Record<string, boolean>; setChecks: (v: any) => void; go: (v: View) => void }) {
  const toggle = (k: string) => setChecks((c: Record<string, boolean>) => ({ ...c, [k]: !c[k] }));
  const isDone = (k: string, legacy?: string) => !!checks[k] || !!(legacy && checks[legacy]);
  return (
    <div className="grid" style={{ gap: 14 }}>
      <div className="grid stats">
        <div className="card stat"><div className="label">Questions</div><div className="value">60</div><div className="sub">4 of 6 scenarios, scenario-based MCQ/multi-select</div></div>
        <div className="card stat"><div className="label">Time</div><div className="value">120 min</div><div className="sub">~135 min total seat time</div></div>
        <div className="card stat"><div className="label">Passing score</div><div className="value">720</div><div className="sub">Scaled 100–1000</div></div>
        <div className="card stat"><div className="label">Cost / validity</div><div className="value">$125</div><div className="sub">12 months; partner email required</div></div>
      </div>

      <div className="grid two">
        <div className="card">
          <div className="section-head"><div><h2>Domain weights</h2><p>Allocate study time by exam weight.</p></div></div>
          <div className="domain-list">
            {domains.map(d => (
              <div className="domain-row" key={d.id}>
                <div style={{ fontSize: 14 }}><strong style={{ color: d.color }}>{d.weight}%</strong> {d.name.replace(/&/g, "&")}</div>
                <div className="muted mini">{d.tasks.length} tasks</div>
                <div className="weight-track"><div className="weight-fill" style={{ width: `${(d.weight / 27) * 100}%`, background: d.color }} /></div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="section-head"><div><h2>Exam facts</h2><p>Public, verifiable metadata (see Sources).</p></div></div>
          <div className="kv mini">
            <div className="k">Code</div><div>{examFacts.code}</div>
            <div className="k">Format</div><div>{examFacts.scored}</div>
            <div className="k">Delivery</div><div>{examFacts.delivery}</div>
            <div className="k">Audience</div><div>{examFacts.audience}</div>
            <div className="k">Prereqs</div><div>{examFacts.prerequisites}</div>
            <div className="k">Languages</div><div>{examFacts.languages}</div>
            <div className="k">Registration</div><div>{examFacts.registration}</div>
            <div className="k">Guide</div><div>{examFacts.guideVersion}</div>
          </div>
        </div>
      </div>

      <div className="grid two">
        <div className="card">
          <div className="section-head"><div><h2>How to use this app</h2><p>A practical 4-week path.</p></div><button className="btn small" onClick={() => go("scenarios")}>Start with scenarios →</button></div>
          <ol className="clean mini">
            <li><strong>Week 1:</strong> D1 + D2. Run the Agent Loop + MCP playgrounds, then design one real tool with schema/errors.</li>
            <li><strong>Week 2:</strong> D3. Configure Claude Code in a repo (CLAUDE.md, rules, skills, plan mode, CI flags).</li>
            <li><strong>Week 3:</strong> D4 + D5. Do schema/validation-retry + context-budget playgrounds; practice escalation/provenance.</li>
            <li><strong>Week 4:</strong> Run Scenario Lab + Quiz, revisit weak domains, read the latest official exam guide PDF end-to-end.</li>
          </ol>
          <div className="callout" style={{ marginTop: 12 }}><strong>How to start (hands-on):</strong> open Playgrounds → do Loop, then MCP, then Structured Output, then Context Budget. For each: read goal, follow “How to start”, change one input, predict result, then verify.</div>
          <div className="callout mini" style={{ marginTop: 8 }}><strong>Exam lens:</strong> CCAR-F tests <em>tradeoff decisions</em>. Ask: safest? most observable? least privilege? recoverable? verifiable?</div>
        </div>
        <div className="card">
          <div className="section-head"><div><h2>Study checklist</h2><p>Track the official task statements.</p></div></div>
          <div style={{ maxHeight: 320, overflow: "auto", paddingRight: 4 }}>
            {domains.map(d => (
              <div key={d.id} style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: d.color, marginBottom: 4 }}>{d.name}</div>
                {d.tasks.map(t => {
                  const k = `task:${d.id}:${t.id}`;
                  const legacy = `${d.id}:${t.text}`;
                  return <label key={k} className={`check-item ${isDone(k, legacy) ? "done" : ""}`}><input type="checkbox" checked={isDone(k, legacy)} onChange={() => toggle(k)} /><span>{t.text}</span></label>;
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Domains({ checks, setChecks }: { checks: Record<string, boolean>; setChecks: (v: any) => void }) {
  const [sel, setSel] = useState(domains[0].id);
  const d = domains.find(x => x.id === sel)!;
  const toggle = (k: string) => setChecks((c: Record<string, boolean>) => ({ ...c, [k]: !c[k] }));
  const done = (k: string, legacy?: string) => !!checks[k] || !!(legacy && checks[legacy]);
  return (
    <div className="grid" style={{ gap: 14 }}>
      <div className="card">
        <div className="section-head"><div><h2>Domain Explorer</h2><p>Official CCAR-F domains. Each task/concept includes “how to do it” guidance.</p></div></div>
        <div className="tabs">
          {domains.map(x => <button key={x.id} className={sel === x.id ? "active" : ""} onClick={() => setSel(x.id)}>{x.weight}% {x.name.split(" & ")[0].split(" ")[0]}</button>)}
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 10, flexWrap: "wrap" }}>
          <span className="tag" style={{ borderColor: d.color, color: d.color }}>Domain {d.id.toUpperCase()}</span>
          <span className="tag">{d.weight}% weight</span>
          <h3 style={{ margin: 0 }}>{d.name}</h3>
        </div>
        <p className="muted" style={{ marginTop: 0 }}>{d.summary}</p>

        <div className="grid two">
          <div>
            <h4>Task statements (how to do each)</h4>
            {d.tasks.map(t => {
              const k = `task:${d.id}:${t.id}`;
              const legacy = `${d.id}:${t.text}`;
              return (
                <div key={k} className="check-item" style={{display:"block"}}>
                  <label style={{display:"flex", gap:10, alignItems:"flex-start"}} className={done(k, legacy) ? "done" : ""}>
                    <input type="checkbox" checked={done(k, legacy)} onChange={() => toggle(k)} />
                    <span><strong>{t.id}</strong> {t.text}</span>
                  </label>
                  <details className="mini" style={{marginTop:8}}>
                    <summary>How to do it</summary>
                    <ol className="clean" style={{marginTop:8}}>{t.how.map(s => <li key={s}>{s}</li>)}</ol>
                    <div className="callout mini" style={{marginTop:8}}><strong>Verify:</strong> {t.verify}</div>
                  </details>
                </div>
              );
            })}
            <h4 style={{ marginTop: 16 }}>Exam lens</h4>
            <ul className="clean mini">{d.examLens.map(x => <li key={x}>{x}</li>)}</ul>
          </div>
          <div>
            <h4>Common pitfalls</h4>
            <ul className="clean mini">{d.pitfalls.map(x => <li key={x}>{x}</li>)}</ul>
            <h4 style={{ marginTop: 16 }}>Practice prompts</h4>
            <ul className="clean mini">{d.practice.map(x => <li key={x}>{x}</li>)}</ul>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Key concepts (with how-to)</h3>
        <div className="grid two">
          {d.keyConcepts.map(c => (
            <div key={c.term} className="panel">
              <h4>{c.term}</h4>
              <div className="mini muted" style={{ whiteSpace: "pre-wrap" }}>{c.detail}</div>
              <details className="mini" style={{marginTop:8}}>
                <summary>How to do / apply it</summary>
                <ul className="clean" style={{marginTop:8}}>{c.how.map(s => <li key={s}>{s}</li>)}</ul>
              </details>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Scenarios() {
  const [sel, setSel] = useState(scenarios[0].id);
  const [picks, setPicks] = useState<Record<string, number>>({});
  const s = scenarios.find(x => x.id === sel)!;
  return (
    <div className="grid" style={{ gap: 14 }}>
      <div className="card">
        <div className="section-head"><div><h2>Scenario Lab</h2><p>The real exam draws 4 of these 6 published scenarios. Practice the tradeoffs.</p></div></div>
        <div className="tabs">{scenarios.map(x => <button key={x.id} className={sel === x.id ? "active" : ""} onClick={() => setSel(x.id)}>S{x.id}</button>)}</div>
        <div className="scenario-card">
          <div className="row" style={{ marginBottom: 8 }}>{s.domains.map(d => <span key={d} className="tag">{d}</span>)}</div>
          <h3 style={{ margin: "0 0 6px 0" }}>Scenario {s.id}: {s.title}</h3>
          <p className="muted mini" style={{ marginTop: 0 }}>{s.summary}</p>
          <div><strong className="mini">Likely tech/signals:</strong> <span className="muted mini">{s.keyTech.join(" · ")}</span></div>
          {s.decisions.map((dec, i) => {
            const k = `${s.id}:${i}`;
            const picked = picks[k];
            return (
              <div className="decision" key={k}>
                <div className="prompt">Decision {i + 1}: {dec.prompt}</div>
                {dec.options.map((o, oi) => {
                  let cls = "choice";
                  if (picked !== undefined) {
                    if (oi === picked) cls += " picked " + (o.correct ? "correct" : "wrong");
                    else if (o.correct) cls += " reveal";
                  }
                  return <button key={oi} className={cls} onClick={() => setPicks(p => ({ ...p, [k]: oi }))}>{o.text}</button>;
                })}
                {picked !== undefined && <div className="feedback"><strong>{dec.options[picked].correct ? "Correct." : "Not the best choice."}</strong> {dec.options[picked].why}</div>}
              </div>
            );
          })}
        </div>
      </div>
      <div className="card">
        <h3>All scenarios at a glance</h3>
        <div className="grid two">
          {scenarios.map(x => (
            <button key={x.id} className="panel" style={{ textAlign: "left", cursor: "pointer", borderColor: sel === x.id ? "var(--accent)" : undefined }} onClick={() => setSel(x.id)}>
              <div className="row" style={{ marginBottom: 6 }}><span className="tag">S{x.id}</span>{x.domains.map(d => <span key={d} className="tag">{d}</span>)}</div>
              <h4 style={{ marginBottom: 4 }}>{x.title}</h4>
              <div className="mini muted">{x.summary}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Playgrounds() {
  const [tab, setTab] = useState<"loop"|"mcp"|"schema"|"context">("loop");
  const guide = playgroundGuides.find(g => g.id === tab)!;
  return (
    <div className="grid" style={{ gap: 14 }}>
      <div className="card">
        <div className="section-head"><div><h2>Playgrounds</h2><p>Hands-on mini-labs for CCAR-F patterns. Not real Claude execution — use them to practice decisions, then verify with official docs.</p></div></div>
        <div className="callout mini" style={{marginBottom:12}}><strong>Recommended order:</strong> 1) Agent Loop (D1) → 2) MCP Tool Designer (D2) → 3) Structured Output (D4) → 4) Context Budget (D5). For each lab: read goal, follow steps, change one input, predict outcome, verify.</div>
        <div className="tabs">
          <button className={tab==="loop"?"active":""} onClick={()=>setTab("loop")}>Agent Loop</button>
          <button className={tab==="mcp"?"active":""} onClick={()=>setTab("mcp")}>MCP Tool Designer</button>
          <button className={tab==="schema"?"active":""} onClick={()=>setTab("schema")}>Structured Output</button>
          <button className={tab==="context"?"active":""} onClick={()=>setTab("context")}>Context Budget</button>
        </div>
        <div className="panel" style={{marginBottom:14}}>
          <h4 style={{marginBottom:6}}>{guide.title}: how to start</h4>
          <p className="mini muted" style={{marginTop:0}}><strong>Goal:</strong> {guide.goal}</p>
          <div className="grid two">
            <div>
              <div className="mini"><strong>Prereqs</strong></div>
              <ul className="clean mini">{guide.prerequisites.map(x=><li key={x}>{x}</li>)}</ul>
              <div className="mini" style={{marginTop:8}}><strong>How to start</strong></div>
              <ol className="clean mini">{guide.howToStart.map(x=><li key={x}>{x}</li>)}</ol>
            </div>
            <div>
              <div className="mini"><strong>What to do</strong></div>
              <ol className="clean mini">{guide.whatToDo.map(x=><li key={x}>{x}</li>)}</ol>
              <div className="mini" style={{marginTop:8}}><strong>What to observe</strong></div>
              <ul className="clean mini">{guide.whatToObserve.map(x=><li key={x}>{x}</li>)}</ul>
            </div>
          </div>
          <div className="callout warn mini" style={{marginTop:10}}><strong>Common mistakes:</strong> {guide.mistakes.join(" ")}</div>
        </div>
        {tab==="loop" && <LoopSim/>}
        {tab==="mcp" && <McpDesigner/>}
        {tab==="schema" && <SchemaPlayground/>}
        {tab==="context" && <ContextBudget/>}
      </div>
    </div>
  );
}

function LoopSim() {
  const [step, setStep] = useState(0);
  const [toolUse, setToolUse] = useState(true);
  const [toolOk, setToolOk] = useState(true);
  const steps = ["Gather context", "Model response", "Harness executes tool", "tool_result returned", "Model next turn / verify"];
  const active = Math.min(step, 4);
  const log = useMemo(() => {
    const l: string[] = [];
    l.push("[user] Refund order #4812 for customer c_77.");
    if (active >= 0) l.push("[harness] Gather context: policy + get_customer(c_77) + lookup_order(4812) -> order is eligible? check policy.");
    if (active >= 1) l.push(toolUse
      ? "[assistant] stop_reason=tool_use\n  tool_use: {id:'toolu_1', name:'process_refund', input:{order_id:'4812', reason:'customer_request'}}"
      : "[assistant] stop_reason=end_turn\n  \"Order 4812 is eligible for refund under policy...\" (no tool needed)");
    if (active >= 2 && toolUse) l.push("[harness] Execute tool locally/MCP with validated args + permissions/budget checks.");
    if (active >= 3 && toolUse) l.push(toolOk
      ? "[tool_result tool_use_id='toolu_1'] {isError:false, refund_id:'rf_9', status:'processed'}"
      : "[tool_result tool_use_id='toolu_1'] {isError:true, code:'NOT_REFUNDABLE', retryable:false, safe_next_action:'explain_policy_or_escalate', message:'Order outside 30-day window'}");
    if (active >= 4) l.push(toolUse
      ? (toolOk
        ? "[assistant] stop_reason=end_turn\n  \"Refund rf_9 processed for #4812.\" (verified: refund_id + policy + audit log)"
        : "[assistant] stop_reason=end_turn\n  \"I can't refund #4812 (outside 30-day window, not retryable). I can escalate for an exception review.\"")
      : "[done] No tool loop needed; response already complete.");
    return l.join("\n");
  }, [active, toolUse, toolOk]);
  return (
    <div className="play">
      <div className="panel">
        <h4>Configure</h4>
        <p className="mini muted">Practice the real API loop: model emits <code>tool_use</code>, your harness runs the tool, returns <code>tool_result</code>, model continues.</p>
        <label className="lbl">Model decision</label>
        <select value={toolUse ? "tool":"end"} onChange={e=>setToolUse(e.target.value==="tool")}><option value="tool">stop_reason = tool_use (needs tool)</option><option value="end">stop_reason = end_turn (direct answer)</option></select>
        <label className="lbl">Tool outcome</label>
        <select value={toolOk?"ok":"err"} onChange={e=>setToolOk(e.target.value==="ok")} disabled={!toolUse}><option value="ok">Success</option><option value="err">Error result (not retryable)</option></select>
        <div className="row" style={{marginTop:12}}>
          <button className="btn small" onClick={()=>setStep(s=>Math.max(0,s-1))}>Back</button>
          <button className="btn small primary" onClick={()=>setStep(s=>Math.min(4,s+1))}>Next step</button>
          <button className="btn small" onClick={()=>setStep(0)}>Reset</button>
        </div>
        <div className="stepper">{steps.map((s,i)=><div key={s} className={`step ${i===active?"active":i<active?"done":""}`}>{i+1}. {s}</div>)}</div>
        <div className="callout mini"><strong>Exam point:</strong> model requests tools; <strong>your harness executes them</strong>, enforces permissions/budgets, returns <code>tool_result</code> (with matching <code>tool_use_id</code>), then decides continue/escalate/stop. Handle other stop reasons too (e.g. <code>max_tokens</code>).</div>
      </div>
      <div className="panel">
        <h4>Trace</h4>
        <div className="output">{log}</div>
      </div>
    </div>
  );
}

function McpDesigner() {
  const [name, setName] = useState("lookup_order");
  const [desc, setDesc] = useState("Fetch order status and refundable amount by order_id. Read-only. Use before any refund decision.");
  const [schema, setSchema] = useState(`{
  "type":"object",
  "properties":{"order_id":{"type":"string","description":"Order ID"}},
  "required":["order_id"],
  "additionalProperties": false
}`);
  const [isError, setIsError] = useState(true);
  const schemaCheck = (()=>{try{const s=JSON.parse(schema); const req=Array.isArray(s.required)?s.required:[]; const props=s.properties&&typeof s.properties==="object"; return s.type==="object" && props && req.every((k:string)=>k in s.properties) && ("additionalProperties" in s);}catch{return false}})();
  const checks = [
    { ok: /^[a-z][a-z0-9_]*$/.test(name), text: "Clear, machine-friendly name" },
    { ok: desc.length >= 30 && /use|when|before|after|return/i.test(desc), text: "Description says what/when to use" },
    { ok: /read-only|mutat|side effect|irreversible|writes|updates|deletes/i.test(desc), text: "Side effects stated (read-only or mutating)" },
    { ok: schemaCheck, text: "JSON schema: object + typed properties + required keys + additionalProperties" },
    { ok: isError, text: "Error contract planned (isError + code/retryable/safe_next_action)" },
  ];
  const score = checks.filter(c=>c.ok).length;
  const sampleError = `// MCP tool result (conceptual)
{
  "isError": true,
  "content": [{
    "type":"text",
    "text": "{\\"code\\":\\"ORDER_NOT_FOUND\\",\\"message\\":\\"No order for order_id=4812\\",\\"retryable\\":false,\\"safe_next_action\\":\\"Ask user to confirm order ID or escalate_to_human\\"}"
  }]
}`;
  return (
    <div className="play">
      <div className="panel">
        <h4>Design an MCP tool</h4>
        <label className="lbl">Tool name</label>
        <input type="text" value={name} onChange={e=>setName(e.target.value)} />
        <label className="lbl">Description (model-facing)</label>
        <textarea value={desc} onChange={e=>setDesc(e.target.value)} />
        <label className="lbl">Input JSON schema</label>
        <textarea value={schema} onChange={e=>setSchema(e.target.value)} style={{minHeight:130}} />
        <label className="row mini" style={{marginTop:10}}><input type="checkbox" checked={isError} onChange={e=>setIsError(e.target.checked)} /> Include structured error contract</label>
        <div className="callout mini" style={{marginTop:10}}><strong>Try this:</strong> make this a mutating tool (e.g. <code>process_refund</code>) and update description/schema to include confirmation, idempotency key, and non-retryable cases.</div>
      </div>
      <div className="panel">
        <h4>Quality check ({score}/{checks.length})</h4>
        <ul className="clean mini">{checks.map(c=><li key={c.text} style={{color:c.ok?"var(--ok)":"var(--bad)"}}>{c.ok?"✓":"✗"} {c.text}</li>)}</ul>
        <h4 style={{marginTop:14}}>Example error result</h4>
        <div className="output" style={{minHeight:140}}>{sampleError}</div>
        <div className="callout mini" style={{marginTop:10}}><strong>Exam point:</strong> mark failures with <code>isError</code> and return structured, safe, actionable content (code/retryable/next action). Give each agent least-privilege tool access.</div>
      </div>
    </div>
  );
}

const INVOICE_SCHEMA = {
  type: "object",
  properties: {
    invoice_id: { type: "string" },
    vendor: { type: "string" },
    total_amount: { type: "number" },
    currency: { type: "string", enum: ["USD","EUR","GBP","OTHER"] },
    due_date: { type: ["string","null"], description: "ISO date or null if missing" },
    confidence: { type: "number", minimum: 0, maximum: 1 }
  },
  required: ["invoice_id","vendor","total_amount","currency","due_date","confidence"],
  additionalProperties: false
} as const;

function SchemaPlayground() {
  const schema = INVOICE_SCHEMA;
  const examples: Record<string,string> = {
    valid: `{
  "invoice_id": "INV-2041",
  "vendor": "Acme Supplies",
  "total_amount": 1832.5,
  "currency": "USD",
  "due_date": null,
  "confidence": 0.93
}`,
    invalid: `{
  "invoice_id": "INV-2041",
  "vendor": "Acme Supplies",
  "total_amount": "1832.5",
  "currency": "US",
  "due_date": "TBD",
  "confidence": 1.4,
  "extra_field": "oops"
}`,
    missing: `{
  "vendor": "Acme Supplies",
  "total_amount": 1832.5,
  "currency": "USD",
  "confidence": 0.42
}`
  };
  const [input, setInput] = useState(examples.valid);
  const result = useMemo(() => {
    try {
      const obj = JSON.parse(input);
      const errors: string[] = [];
      if (typeof obj !== "object" || obj === null || Array.isArray(obj)) return { ok:false, errors:["Top-level JSON must be an object"], obj:null };
      for (const k of INVOICE_SCHEMA.required) if (!(k in obj)) errors.push(`missing required field: ${k}`);
      if ("invoice_id" in obj && typeof obj.invoice_id !== "string") errors.push("invoice_id must be string");
      if ("vendor" in obj && typeof obj.vendor !== "string") errors.push("vendor must be string");
      if ("total_amount" in obj && typeof obj.total_amount !== "number") errors.push("total_amount must be number");
      if ("currency" in obj && !["USD","EUR","GBP","OTHER"].includes(obj.currency)) errors.push("currency must be enum USD|EUR|GBP|OTHER");
      if ("due_date" in obj && !(typeof obj.due_date === "string" || obj.due_date === null)) errors.push("due_date must be string or null");
      if ("confidence" in obj && (typeof obj.confidence !== "number" || obj.confidence < 0 || obj.confidence > 1)) errors.push("confidence must be number 0..1");
      for (const k of Object.keys(obj)) if (!(k in INVOICE_SCHEMA.properties)) errors.push(`unexpected property: ${k}`);
      return { ok: errors.length === 0, errors, obj };
    } catch (e: any) { return { ok: false, errors: ["JSON parse error: " + e.message], obj: null }; }
  }, [input]);
  const retryPrompt = `System: Extract invoice fields. Return ONLY JSON matching schema.
Validation error feedback (attempt 1/2):
${result.errors.map(e=>`- ${e}`).join("\n")}
Fix only these issues. If a value is unknown, use null when schema allows and lower confidence. Do not invent values.`;

  return (
    <div className="play">
      <div className="panel">
        <h4>Schema (target contract)</h4>
        <div className="output" style={{minHeight:170}}>{JSON.stringify(schema, null, 2)}</div>
        <div className="row" style={{marginTop:10}}>
          <button className="btn small" onClick={()=>setInput(examples.valid)}>Load valid</button>
          <button className="btn small" onClick={()=>setInput(examples.invalid)}>Load invalid</button>
          <button className="btn small" onClick={()=>setInput(examples.missing)}>Load missing field</button>
        </div>
        <h4 style={{marginTop:12}}>Model output (edit to test validation)</h4>
        <textarea value={input} onChange={e=>setInput(e.target.value)} style={{minHeight:160}} />
      </div>
      <div className="panel">
        <h4>Validation result</h4>
        <div className={`callout ${result.ok ? "" : "bad"}`} style={{marginBottom:10}}>
          {result.ok ? "✅ Valid. Safe to pass downstream (after business-rule checks)." : "❌ Invalid. Feed specific errors back for a bounded retry (e.g. max 2 attempts)."}
        </div>
        {!result.ok && <ul className="clean mini" style={{marginBottom:12}}>{result.errors.map(e=><li key={e} style={{color:"var(--bad)"}}>{e}</li>)}</ul>}
        <h4>Retry prompt (what harness sends)</h4>
        <div className="output" style={{minHeight:150}}>{result.ok ? "No retry needed. Next: business-rule checks (totals, dates, vendor match) then store with provenance/confidence." : retryPrompt}</div>
        <div className="callout mini" style={{marginTop:10}}><strong>Exam point:</strong> validate → specific feedback → bounded retry → fallback/escalate. Represent unknowns safely (null + low confidence), never invent.</div>
      </div>
    </div>
  );
}

function ContextBudget() {
  const [items, setItems] = useState([
    { id:"sys", label:"System + safety rules", tokens: 900, keep: true },
    { id:"task", label:"User task + acceptance criteria", tokens: 450, keep: true },
    { id:"claude", label:"CLAUDE.md / rules (relevant)", tokens: 700, keep: true },
    { id:"tool", label:"Tool schemas (relevant)", tokens: 1200, keep: true },
    { id:"history", label:"Conversation history", tokens: 2600, keep: true },
    { id:"logs", label:"Raw tool logs / stack traces", tokens: 3200, keep: false },
    { id:"docs", label:"Retrieved docs/chunks", tokens: 2400, keep: true },
    { id:"noise", label:"Irrelevant repo files dumped", tokens: 4000, keep: false },
  ]);
  const budget = 8000;
  const total = items.filter(i=>i.keep).reduce((a,b)=>a+b.tokens,0);
  const over = total - budget;
  const toggle = (id:string) => setItems(xs=>xs.map(x=>x.id===id?{...x,keep:!x.keep}:x));
  return (
    <div className="play">
      <div className="panel">
        <h4>Context budget simulator</h4>
        <p className="mini muted">Toggle what stays in context. Goal: keep critical evidence/constraints under budget.</p>
        {items.map(i => (
          <label key={i.id} className="check-item" style={{opacity:i.keep?1:.55}}>
            <input type="checkbox" checked={i.keep} onChange={()=>toggle(i.id)} />
            <span style={{flex:1}}>{i.label}</span>
            <span className="muted mini">{i.tokens} tok</span>
          </label>
        ))}
        <div style={{marginTop:12}} className={`callout ${over>0?"bad":""}`}>
          <strong>{total} / {budget} tokens</strong> {over>0 ? `— over budget by ${over}. Trim noise/logs or summarize history.` : "— within budget."}
        </div>
      </div>
      <div className="panel">
        <h4>Guidance</h4>
        <ul className="clean mini">
          <li><strong>Always keep:</strong> task goal, constraints, safety/policy, acceptance criteria, latest tool results.</li>
          <li><strong>Summarize:</strong> long history, verbose tool outputs, explored-but-irrelevant files.</li>
          <li><strong>Drop:</strong> stale logs, duplicate docs, irrelevant repo dumps, secrets.</li>
          <li><strong>Lost-in-the-middle:</strong> put critical constraints near top/system or restate before action.</li>
          <li><strong>Large codebase:</strong> map structure → targeted search → read relevant files → summarize findings.</li>
          <li><strong>Provenance:</strong> keep source IDs/file paths for claims; don't keep raw bulk if a citation/summary suffices.</li>
        </ul>
        <div className="callout warn mini" style={{marginTop:10}}><strong>Exam point (D5):</strong> context management is about selecting/summarizing state, not maximizing tokens. Escalate when missing info blocks a safe decision.</div>
      </div>
    </div>
  );
}

function Quiz({ state, setState }: { state: { answers: Record<string, number[]>; submitted: boolean; score?: number }; setState: (v: any) => void }) {
  const [filter, setFilter] = useState<string>("all");
  const qs = useMemo(() => filter === "all" ? quiz : quiz.filter(q => q.domain === filter), [filter]);
  const toggle = (q: QuizQ, idx: number) => {
    if (state.submitted) return;
    setState((s: any) => {
      const prev: number[] = s.answers[q.id] || [];
      let next = prev.includes(idx) ? prev.filter((x: number) => x !== idx) : [...prev, idx];
      if (q.type === "single") next = [idx];
      return { ...s, answers: { ...s.answers, [q.id]: next.sort() } };
    });
  };
  const submit = () => {
    let correct = 0;
    for (const q of quiz) {
      const a = (state.answers[q.id] || []).slice().sort().join(",");
      const b = q.answer.slice().sort().join(",");
      if (a === b) correct++;
    }
    setState((s: any) => ({ ...s, submitted: true, score: correct }));
  };
  const reset = () => setState({ answers: {}, submitted: false, score: undefined });
  const byDomain = useMemo(() => {
    const m: Record<string,{ok:number;total:number}> = {};
    for (const q of quiz) {
      m[q.domain] ||= {ok:0,total:0}; m[q.domain].total++;
      const a = (state.answers[q.id]||[]).slice().sort().join(","); const b = q.answer.slice().sort().join(",");
      if (state.submitted && a===b) m[q.domain].ok++;
    }
    return m;
  }, [state]);

  return (
    <div className="grid" style={{ gap: 14 }}>
      <div className="card">
        <div className="section-head">
          <div><h2>Practice Quiz</h2><p>Original scenario-style questions (not real exam items). Check reasoning, not memorization.</p></div>
          <div className="row">
            <select value={filter} onChange={e=>setFilter(e.target.value)} style={{width:"auto"}}>
              <option value="all">All domains</option>
              {domains.map(d=><option key={d.id} value={d.id.toUpperCase()}>{d.id.toUpperCase()} {d.name}</option>)}
            </select>
            {!state.submitted ? <button className="btn primary" onClick={submit}>Score quiz</button> : <button className="btn" onClick={reset}>Reset</button>}
          </div>
        </div>
        {state.submitted && (
          <div className="scorebox">
            <strong>Score: {state.score}/{quiz.length} ({Math.round(((state.score||0)/quiz.length)*100)}%)</strong>
            <div className="mini" style={{marginTop:8, display:"flex", gap:8, flexWrap:"wrap"}}>
              {Object.entries(byDomain).map(([k,v])=><span key={k} className="tag">{k}: {v.ok}/{v.total}</span>)}
            </div>
            <div className="mini muted" style={{marginTop:8}}>Real exam is scaled (720/1000 pass) with 60 scenario-based questions. Use this as domain feedback.</div>
          </div>
        )}
        {qs.map((q, qi) => {
          const picked = state.answers[q.id] || [];
          const graded = state.submitted;
          const correct = graded && picked.slice().sort().join(",") === q.answer.slice().sort().join(",");
          return (
            <div className="q" key={q.id}>
              <div className="q-head">
                <span className="tag">{q.domain}</span>
                {q.scenario && <span className="tag">{q.scenario}</span>}
                <span className="tag">{q.type==="multi"?"select all that apply":"single choice"}</span>
                {graded && <span className={`tag ${correct?"ok":"warn"}`}>{correct?"correct":"review"}</span>}
              </div>
              <div className="q-prompt">{qi+1}. {q.prompt}</div>
              <div className="opts">
                {q.options.map((o, oi) => {
                  const sel = picked.includes(oi);
                  const isAns = q.answer.includes(oi);
                  let cls = "opt";
                  if (sel) cls += " selected";
                  if (graded && isAns) cls += " correct";
                  if (graded && sel && !isAns) cls += " wrong";
                  return (
                    <label key={oi} className={cls}>
                      <input type={q.type==="multi"?"checkbox":"radio"} checked={sel} onChange={() => toggle(q, oi)} disabled={state.submitted} />
                      <span>{o}</span>
                    </label>
                  );
                })}
              </div>
              {graded && <div className="explain"><strong>Why:</strong> {q.explanation} <div style={{marginTop:6}}><strong>Source:</strong> {q.source}</div></div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FreeCerts() {
  const [provider, setProvider] = useState<string>("All");
  const [kind, setKind] = useState<string>("All");
  const providers = ["All", ...Array.from(new Set(freeCerts.map(c=>c.provider)))];
  const kinds = ["All", "proctored-cert", "lab-credential", "certificate", "badge", "course"];
  const rows = freeCerts.filter(c => (provider==="All" || c.provider===provider) && (kind==="All" || c.kind===kind));
  const kindLabel = (k:string) => ({ "proctored-cert":"Proctored cert", "lab-credential":"Lab credential", "certificate":"Certificate", "badge":"Badge", "course":"Course" } as any)[k] || k;
  return (
    <div className="grid" style={{ gap: 14 }}>
      <div className="card">
        <div className="section-head">
          <div><h2>Certificates & Learning Path (CCAR-F relevance order)</h2><p>Ordered by relevance to Claude Certified Architect – Foundations. All are free except CCAR-F (company-paid).</p></div>
          <div className="row">
            <select value={provider} onChange={e=>setProvider(e.target.value)} style={{width:"auto"}}>{providers.map(p=><option key={p} value={p}>{p}</option>)}</select>
            <select value={kind} onChange={e=>setKind(e.target.value)} style={{width:"auto"}}>{kinds.map(k=><option key={k} value={k}>{k==="All"?"All types":kindLabel(k)}</option>)}</select>
          </div>
        </div>
        <div className="callout warn mini"><strong>Order logic:</strong> Direct CCAR-F → Claude/MCP core (Anthropic Academy) → adjacent agent/MCP practice → general AI baseline. <strong>Badge/certificate ≠ proctored certification</strong>. Verify latest access/eligibility/pricing on provider pages.</div>
        <div className="grid two" style={{marginTop:14}}>
          {rows.map((c, i) => (
            <div key={c.provider+c.name} className="panel">
              <div className="row" style={{marginBottom:6}}>
                <span className="tag" style={{borderColor:"var(--accent)", color:"var(--accent)"}}>#{i+1}</span>
                <span className="tag">{c.provider}</span>
                <span className={`tag ${c.kind==="proctored-cert"?"ok":c.kind==="lab-credential"?"warn":""}`}>{kindLabel(c.kind)}</span>
                <span className="tag">{c.cost}</span>
              </div>
              <h4 style={{marginBottom:4}}>{c.name}</h4>
              <div className="mini muted" style={{marginBottom:8}}>{c.focus} · <strong>{c.relevanceLabel}</strong></div>
              <div className="mini" style={{marginBottom:6}}><strong>Why for CCAR-F:</strong> {c.why}</div>
              <div className="mini" style={{marginBottom:6}}><strong>Access:</strong> {c.access}</div>
              {c.examCost && <div className="mini" style={{marginBottom:6}}><strong>Note:</strong> {c.examCost}</div>}
              <div className="mini"><a href={c.url} target="_blank" rel="noreferrer">Provider page →</a> <span className="muted">· verified {c.verified}</span></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Sources() {
  return (
    <div className="grid" style={{ gap: 14 }}>
      <div className="card">
        <div className="section-head"><div><h2>Sources & "up-to-date" notes</h2><p>Use these to verify anything before relying on it in production or exam scheduling.</p></div></div>
        <div className="callout warn"><strong>Currency rule:</strong> Claude model IDs, Claude Code flags/frontmatter, MCP ecosystem details, and exam-guide versions change. This app teaches stable exam concepts and points to official docs; verify volatile specifics at the links below. <strong>Exam guide basis:</strong> v1.2 public update (Dec 2026) — confirm latest PDF.</div>
        <h3 style={{marginTop:14}}>Official / primary sources</h3>
        <ul className="clean source-list">
          {sources.map(s => <li key={s.url + s.label}><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a><div className="muted">{s.note}</div></li>)}
        </ul>
      </div>
      <div className="grid two">
        <div className="card">
          <h3>What's current (verified direction)</h3>
          <ul className="clean mini">{updateNotes.map(n=><li key={n}>{n}</li>)}</ul>
        </div>
        <div className="card">
          <h3>How to use hands-on material</h3>
          <ol className="clean mini">
            <li><strong>Pick one playground</strong> (Loop → MCP → Schema → Context).</li>
            <li><strong>Read the goal + start steps</strong>, then run the default scenario.</li>
            <li><strong>Change one variable</strong> (error type, schema field, context item, tool scope) and predict the outcome.</li>
            <li><strong>Map to exam domain</strong>: name the tradeoff (safety, observability, least privilege, recovery, verification).</li>
            <li><strong>Verify in docs</strong> for current syntax/flags/model names before production use.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
