import { ForecastSummary, PresetScenario } from "../types";

interface ScenarioComparisonProps {
  activeSummary: ForecastSummary;
  comparisonRows: Array<{
    preset: PresetScenario;
    summary: ForecastSummary;
  }>;
}

export function ScenarioComparison({
  activeSummary,
  comparisonRows
}: ScenarioComparisonProps) {
  const latest = activeSummary.years[activeSummary.years.length - 1];

  return (
    <section className="panel comparison-panel">
      <div className="panel-header">
        <div>
          <h3>核心指标总览 + 多情景对比</h3>
          <p className="muted compact">底部自动汇总 2030 年关键结果</p>
        </div>
        <span className="badge badge-blue">{activeSummary.scenarioName}</span>
      </div>

      <div className="overview-grid">
        <button className="overview-card" type="button">
          <span>2030总资产</span>
          <strong>{latest.totalAssets.toFixed(2)}亿元</strong>
        </button>
        <button className="overview-card" type="button">
          <span>2030净利润</span>
          <strong>{latest.netProfit.toFixed(2)}亿元</strong>
        </button>
        <button className="overview-card" type="button">
          <span>核心一级资本充足率</span>
          <strong>{(latest.coreTier1Ratio * 100).toFixed(2)}%</strong>
        </button>
        <button className="overview-card" type="button">
          <span>预警数量</span>
          <strong>{activeSummary.warnings.length}项</strong>
        </button>
      </div>

      <div className="table-wrap">
        <table className="comparison-table">
          <thead>
            <tr>
              <th>情景</th>
              <th>总资产</th>
              <th>净利润</th>
              <th>ROA</th>
              <th>ROE</th>
              <th>核心一级资本充足率</th>
              <th>资本充足率</th>
              <th>是否触发预警</th>
              <th>主要结论</th>
            </tr>
          </thead>
          <tbody>
            {comparisonRows.map(({ preset, summary }) => {
              const last = summary.years[summary.years.length - 1];
              return (
                <tr key={preset.id}>
                  <td>{preset.label}</td>
                  <td>{last.totalAssets.toFixed(2)}</td>
                  <td>{last.netProfit.toFixed(2)}</td>
                  <td>{(last.roa * 100).toFixed(2)}%</td>
                  <td>{(last.roe * 100).toFixed(2)}%</td>
                  <td>{(last.coreTier1Ratio * 100).toFixed(2)}%</td>
                  <td>{(last.capitalAdequacyRatio * 100).toFixed(2)}%</td>
                  <td>
                    <span
                      className={`badge ${
                        summary.warnings.some((item) => item.severity === "red")
                          ? "badge-red"
                          : summary.warnings.length > 0
                          ? "badge-amber"
                          : "badge-green"
                      }`}
                    >
                      {summary.warnings.length > 0 ? "已触发" : "未触发"}
                    </span>
                  </td>
                  <td>{preset.shortConclusion}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
