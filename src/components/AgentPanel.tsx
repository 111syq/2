import { ForecastSummary, ScenarioConfig } from "../types";

interface AgentPanelProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  onApplyPrompt: () => void;
  summary: ForecastSummary;
  scenario: ScenarioConfig;
}

export function AgentPanel({
  prompt,
  onPromptChange,
  onApplyPrompt,
  summary,
  scenario
}: AgentPanelProps) {
  return (
    <section className="panel agent-panel">
      <div className="panel-header">
        <div>
          <h3>财务预测智能体</h3>
          <p className="muted compact">
            前端规则驱动，支持自然语言解析与自动解读
          </p>
        </div>
        <span className="badge badge-blue">Agent</span>
      </div>

      <label className="field">
        <span>自然语言情景输入</span>
        <textarea
          value={prompt}
          onChange={(event) => onPromptChange(event.target.value)}
          rows={4}
          placeholder="例如：2030年总资产达到6500亿元，2027年补充专项债30亿，分红率6%"
        />
      </label>

      <button className="primary-button" type="button" onClick={onApplyPrompt}>
        识别参数并生成测算
      </button>

      <div className="agent-snapshot">
        <div>
          <span className="mini-label">当前情景</span>
          <strong>{scenario.name}</strong>
        </div>
        <div>
          <span className="mini-label">目标资产</span>
          <strong>{scenario.targetTotalAssets}亿元</strong>
        </div>
        <div>
          <span className="mini-label">资本动作</span>
          <strong>
            {scenario.enableGovBond
              ? `${scenario.govBondYear}年补充${scenario.govBondAmount}亿元`
              : "不补充"}
          </strong>
        </div>
        <div>
          <span className="mini-label">分红率</span>
          <strong>{(scenario.dividendRate * 100).toFixed(1)}%</strong>
        </div>
      </div>

      <div className="agent-sections">
        <article className="agent-section">
          <h4>测算结论</h4>
          <p>{summary.conclusion}</p>
        </article>
        <article className="agent-section">
          <h4>主要驱动因素</h4>
          <ul>
            {summary.drivers.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
        <article className="agent-section">
          <h4>风险提示</h4>
          <ul>
            {summary.risks.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
        <article className="agent-section">
          <h4>管理建议</h4>
          <ul>
            {summary.suggestions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
