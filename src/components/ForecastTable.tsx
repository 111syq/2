import { ForecastSummary, ForecastYearResult } from "../types";

interface ForecastTableProps {
  summary: ForecastSummary;
}

type RowConfig = {
  key: keyof ForecastYearResult;
  label: string;
  kind: "input" | "auto" | "warning";
  format?: "number" | "percent";
};

const rows: RowConfig[] = [
  { key: "totalAssets", label: "总资产", kind: "input" },
  { key: "totalAssetIncrease", label: "总资产增幅", kind: "auto" },
  { key: "assetGrowthRate", label: "资产增速", kind: "auto", format: "percent" },
  { key: "averageAssets", label: "日均资产规模", kind: "auto" },
  { key: "totalLoans", label: "贷款总额", kind: "input" },
  { key: "loanIncrease", label: "贷款增额", kind: "auto" },
  { key: "loanGrowthRate", label: "贷款增速", kind: "auto", format: "percent" },
  { key: "totalDeposits", label: "存款总额", kind: "input" },
  { key: "depositGrowthRate", label: "存款增速", kind: "auto", format: "percent" },
  { key: "totalLiabilities", label: "总负债", kind: "auto" },
  { key: "equity", label: "所有者权益", kind: "auto" },
  { key: "totalIncome", label: "总收入", kind: "auto" },
  { key: "operatingNetIncome", label: "营业净收入", kind: "auto" },
  { key: "preTaxProfit", label: "税前利润", kind: "auto" },
  { key: "netProfit", label: "净利润", kind: "auto" },
  { key: "dividendRate", label: "股东现金分红率", kind: "input", format: "percent" },
  { key: "dividends", label: "股东分红", kind: "input" },
  { key: "govBondSupplement", label: "政府专项债补充", kind: "input" },
  { key: "coreCapital", label: "核心一级资本净额", kind: "warning" },
  { key: "tier1Capital", label: "一级资本净额", kind: "warning" },
  { key: "totalCapital", label: "资本净额", kind: "warning" },
  { key: "rwa", label: "风险加权资产", kind: "warning" },
  { key: "coreTier1Ratio", label: "核心一级资本充足率", kind: "warning", format: "percent" },
  { key: "tier1Ratio", label: "一级资本充足率", kind: "warning", format: "percent" },
  { key: "capitalAdequacyRatio", label: "资本充足率", kind: "warning", format: "percent" },
  { key: "roa", label: "ROA", kind: "warning", format: "percent" },
  { key: "roe", label: "ROE", kind: "warning", format: "percent" },
  { key: "nonInterestIncomeRatio", label: "非息收入占比", kind: "auto", format: "percent" },
  { key: "costIncomeRatio", label: "成本收入比", kind: "warning", format: "percent" },
  { key: "loanDepositRatio", label: "存贷比", kind: "warning", format: "percent" },
  { key: "nplRate", label: "不良贷款率", kind: "warning", format: "percent" },
  { key: "nplBalance", label: "不良贷款余额", kind: "warning" },
  { key: "provisionBalance", label: "拨备余额", kind: "warning" },
  { key: "provisionCoverage", label: "拨备覆盖率", kind: "warning", format: "percent" }
];

const formatValue = (value: number, format: RowConfig["format"]) => {
  if (format === "percent") {
    return `${(value * 100).toFixed(2)}%`;
  }
  return value.toFixed(2);
};

const cellWarningClass = (rowKey: keyof ForecastYearResult, year: ForecastYearResult) => {
  const hasRed =
    (rowKey === "capitalAdequacyRatio" &&
      year.capitalAdequacyRatio < 0.105) ||
    (rowKey === "provisionCoverage" && year.provisionCoverage < 1.5);
  const hasYellow =
    (rowKey === "coreTier1Ratio" && year.coreTier1Ratio < 0.085) ||
    (rowKey === "loanDepositRatio" && year.loanDepositRatio > 0.9) ||
    (rowKey === "roe" && year.warnings.some((item) => item.code === "roeDrop"));

  if (hasRed) return "cell-red";
  if (hasYellow) return "cell-yellow";
  return "";
};

export function ForecastTable({ summary }: ForecastTableProps) {
  return (
    <section className="panel forecast-panel">
      <div className="panel-header">
        <div>
          <h3>财务预测模型大表</h3>
          <p className="muted compact">简化测算口径，所有结果随假设即时联动</p>
        </div>
        <div className="legend">
          <span className="badge badge-amber">输入驱动</span>
          <span className="badge badge-blue">自动计算</span>
          <span className="badge badge-red">预警关注</span>
        </div>
      </div>

      <div className="table-wrap">
        <table className="forecast-table">
          <thead>
            <tr>
              <th>指标</th>
              <th>属性</th>
              {summary.years.map((year) => (
                <th key={year.year}>{year.year}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key}>
                <td>{row.label}</td>
                <td>
                  <span className={`row-tag row-tag-${row.kind}`}>
                    {row.kind === "input"
                      ? "输入"
                      : row.kind === "auto"
                      ? "计算"
                      : "预警"}
                  </span>
                </td>
                {summary.years.map((year) => (
                  <td
                    key={`${row.key}-${year.year}`}
                    className={cellWarningClass(row.key, year)}
                  >
                    {formatValue(Number(year[row.key]), row.format)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
