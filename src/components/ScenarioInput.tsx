import { PresetScenario, ScenarioConfig } from "../types";

interface ScenarioInputProps {
  scenario: ScenarioConfig;
  presets: PresetScenario[];
  activePresetId: string | null;
  onPresetSelect: (presetId: string) => void;
  onChange: <K extends keyof ScenarioConfig>(
    key: K,
    value: ScenarioConfig[K]
  ) => void;
}

const percentageFields: Array<keyof ScenarioConfig> = [
  "dividendRate",
  "taxRate",
  "riskWeight",
  "corporateLoanYield",
  "consumerLoanYield",
  "interbankForfaitingYield",
  "investmentYield",
  "corporateDepositRate",
  "savingsDepositRate",
  "wholesaleFundingRate",
  "corporateFeeRate",
  "retailFeeRate",
  "marketFeeRate",
  "nonInterestIncomeRate",
  "nplRate",
  "creditCostRate",
  "managementFeeGrowth"
];

const basicPercentLabels: Record<string, string> = {
  dividendRate: "分红率",
  taxRate: "所得税率",
  riskWeight: "风险权重"
};

const advancedPercentLabels: Record<string, string> = {
  corporateLoanYield: "对公贷款收益率",
  consumerLoanYield: "消费贷款收益率",
  interbankForfaitingYield: "同业福费廷收益率",
  investmentYield: "资金业务收益率",
  corporateDepositRate: "对公存款付息率",
  savingsDepositRate: "储蓄存款付息率",
  wholesaleFundingRate: "其他负债付息率",
  corporateFeeRate: "公司非息费率",
  retailFeeRate: "零售非息费率",
  marketFeeRate: "市场业务费率",
  nonInterestIncomeRate: "其他非息收入费率",
  nplRate: "不良贷款率",
  creditCostRate: "拨备计提率",
  managementFeeGrowth: "管理费增速"
};

const renderNumber = (
  label: string,
  value: number | null | undefined,
  onChange: (next: number | null) => void,
  suffix = "亿元"
) => (
  <label className="field">
    <span>{label}</span>
    <div className="input-suffix">
      <input
        type="number"
        value={value ?? ""}
        onChange={(event) =>
          onChange(event.target.value === "" ? null : Number(event.target.value))
        }
      />
      <em>{suffix}</em>
    </div>
  </label>
);

export function ScenarioInput({
  scenario,
  presets,
  activePresetId,
  onPresetSelect,
  onChange
}: ScenarioInputProps) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h3>情景输入区</h3>
          <p className="muted compact">输入项集中维护，结果区域自动计算</p>
        </div>
        <span className="badge badge-amber">输入</span>
      </div>

      <div className="preset-grid">
        {presets.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={`preset-button ${
              activePresetId === preset.id ? "preset-active" : ""
            }`}
            onClick={() => onPresetSelect(preset.id)}
          >
            <strong>{preset.label}</strong>
            <span>{preset.shortConclusion}</span>
          </button>
        ))}
      </div>

      <div className="form-grid">
        <label className="field">
          <span>情景名称</span>
          <input
            type="text"
            value={scenario.name}
            onChange={(event) => onChange("name", event.target.value)}
          />
        </label>

        <label className="field">
          <span>起始年份</span>
          <input
            type="number"
            value={scenario.startYear}
            onChange={(event) => onChange("startYear", Number(event.target.value))}
          />
        </label>

        <label className="field">
          <span>结束年份</span>
          <input
            type="number"
            value={scenario.endYear}
            onChange={(event) => onChange("endYear", Number(event.target.value))}
          />
        </label>

        {renderNumber("目标总资产", scenario.targetTotalAssets, (value) =>
          onChange("targetTotalAssets", value ?? 0)
        )}

        <label className="field toggle-field">
          <span>是否补充政府专项债</span>
          <button
            type="button"
            className={`toggle-button ${scenario.enableGovBond ? "toggle-on" : ""}`}
            onClick={() => onChange("enableGovBond", !scenario.enableGovBond)}
          >
            {scenario.enableGovBond ? "已开启" : "未开启"}
          </button>
        </label>

        {renderNumber("补充金额", scenario.govBondAmount, (value) =>
          onChange("govBondAmount", value ?? 0)
        )}

        <label className="field">
          <span>补充年份</span>
          <input
            type="number"
            value={scenario.govBondYear}
            onChange={(event) => onChange("govBondYear", Number(event.target.value))}
          />
        </label>

        {percentageFields.slice(0, 3).map((key) => (
          <label className="field" key={key}>
            <span>{basicPercentLabels[key]}</span>
            <div className="input-suffix">
              <input
                type="number"
                step="0.1"
                value={(Number(scenario[key]) * 100).toFixed(2)}
                onChange={(event) =>
                  onChange(key, (Number(event.target.value) / 100) as ScenarioConfig[typeof key])
                }
              />
              <em>%</em>
            </div>
          </label>
        ))}
      </div>

      <div className="subsection">
        <div className="subsection-title">业务规模假设</div>
        <div className="form-grid">
          {renderNumber("对公贷款目标", scenario.targetCorporateLoans, (value) =>
            onChange("targetCorporateLoans", value ?? 0)
          )}
          {renderNumber("个人消费贷款目标", scenario.targetConsumerLoans, (value) =>
            onChange("targetConsumerLoans", value ?? 0)
          )}
          {renderNumber("同业福费廷目标", scenario.targetInterbankForfaiting, (value) =>
            onChange("targetInterbankForfaiting", value ?? 0)
          )}
          {renderNumber("投资业务目标", scenario.targetInvestments, (value) =>
            onChange("targetInvestments", value ?? 0)
          )}
          {renderNumber("对公存款目标", scenario.targetCorporateDeposits, (value) =>
            onChange("targetCorporateDeposits", value ?? 0)
          )}
          {renderNumber("储蓄存款目标", scenario.targetSavingsDeposits, (value) =>
            onChange("targetSavingsDeposits", value ?? 0)
          )}
          {renderNumber("其他资产目标", scenario.targetOtherAssets, (value) =>
            onChange("targetOtherAssets", value ?? 0)
          )}
          {renderNumber("贷款净增额（可选）", scenario.loanNetIncrease, (value) =>
            onChange("loanNetIncrease", value)
          )}
          {renderNumber("存款净增额（可选）", scenario.depositNetIncrease, (value) =>
            onChange("depositNetIncrease", value)
          )}
        </div>
      </div>

      <div className="subsection">
        <div className="subsection-title">收益率、成本与风险假设</div>
        <div className="form-grid">
          {percentageFields.slice(3).map((key) => (
            <label className="field" key={key}>
              <span>{advancedPercentLabels[key]}</span>
              <div className="input-suffix">
                <input
                  type="number"
                  step="0.1"
                  value={(Number(scenario[key]) * 100).toFixed(2)}
                  onChange={(event) =>
                    onChange(
                      key,
                      (Number(event.target.value) / 100) as ScenarioConfig[typeof key]
                    )
                  }
                />
                <em>%</em>
              </div>
            </label>
          ))}

          {renderNumber("核销金额", scenario.chargeOffAmount, (value) =>
            onChange("chargeOffAmount", value ?? 0)
          )}
          <label className="field">
            <span>拨备覆盖目标</span>
            <div className="input-suffix">
              <input
                type="number"
                step="0.1"
                value={(scenario.provisionCoverageTarget * 100).toFixed(0)}
                onChange={(event) =>
                  onChange("provisionCoverageTarget", Number(event.target.value) / 100)
                }
              />
              <em>%</em>
            </div>
          </label>
          {renderNumber("其他营业收入", scenario.otherOperatingIncome, (value) =>
            onChange("otherOperatingIncome", value ?? 0)
          )}
          {renderNumber("其他营业支出", scenario.otherOperatingExpense, (value) =>
            onChange("otherOperatingExpense", value ?? 0)
          )}
          {renderNumber("税金及附加", scenario.taxAndSurcharges, (value) =>
            onChange("taxAndSurcharges", value ?? 0)
          )}
          {renderNumber("其他调整项", scenario.otherAdjustment, (value) =>
            onChange("otherAdjustment", value ?? 0)
          )}
        </div>
      </div>
    </section>
  );
}
