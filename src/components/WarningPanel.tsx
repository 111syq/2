import { ForecastWarning } from "../types";

interface WarningPanelProps {
  warnings: ForecastWarning[];
}

const severityLabel = {
  red: "红色",
  yellow: "黄色",
  green: "绿色"
};

export function WarningPanel({ warnings }: WarningPanelProps) {
  if (warnings.length === 0) {
    return (
      <section className="panel">
        <div className="panel-header">
          <h3>预警总览</h3>
          <span className="badge badge-green">正常</span>
        </div>
        <p className="muted compact">
          当前未触发动态预警，关键校验已通过。继续调整假设时，预警会同步刷新。
        </p>
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <h3>预警总览</h3>
        <span className="badge badge-red">{warnings.length}项</span>
      </div>
      <div className="warning-list">
        {warnings.map((warning) => (
          <button
            key={`${warning.code}-${warning.title}`}
            className={`warning-card warning-${warning.severity}`}
            type="button"
          >
            <div className="warning-title-row">
              <strong>{warning.title}</strong>
              <span>{severityLabel[warning.severity]}</span>
            </div>
            <p>{warning.message}</p>
            {warning.years && warning.years.length > 0 ? (
              <small>涉及年份：{warning.years.join("、")}</small>
            ) : null}
          </button>
        ))}
      </div>
    </section>
  );
}
