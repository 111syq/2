import {
  BaselineState,
  ForecastSummary,
  ForecastWarning,
  ForecastYearResult,
  ScenarioConfig
} from "../types";

const CORE_CAPITAL_THRESHOLD = 0.075;
const TOTAL_CAPITAL_THRESHOLD = 0.105;
const COVERAGE_THRESHOLD = 1.5;

const round = (value: number, digits = 2) => {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

const ratio = (numerator: number, denominator: number) =>
  denominator === 0 ? 0 : numerator / denominator;

const growToTarget = (
  startValue: number,
  targetValue: number,
  currentStep: number,
  totalSteps: number
) => {
  if (totalSteps <= 0) return startValue;
  if (startValue <= 0) {
    return targetValue * (currentStep / totalSteps);
  }
  const growthRate = (targetValue / startValue) ** (1 / totalSteps) - 1;
  return startValue * (1 + growthRate) ** currentStep;
};

const resolveTarget = (
  explicitTarget: number,
  netIncrease: number | null | undefined,
  baseValue: number
) => {
  if (explicitTarget > 0) return explicitTarget;
  if (netIncrease !== null && netIncrease !== undefined) {
    return baseValue + netIncrease;
  }
  return baseValue;
};

const buildInputWarnings = (scenario: ScenarioConfig): ForecastWarning[] => {
  const warnings: ForecastWarning[] = [];

  if (scenario.targetTotalAssets <= 0) {
    warnings.push({
      code: "missingInput",
      severity: "yellow",
      title: "缺少资产目标",
      message: "未设置目标总资产，系统将沿用基准年规模。"
    });
  }

  if (
    scenario.assetNetIncrease !== null &&
    scenario.assetNetIncrease !== undefined &&
    scenario.targetTotalAssets > 0
  ) {
    warnings.push({
      code: "inputConflict",
      severity: "yellow",
      title: "总资产输入冲突",
      message: "总资产同时填写了期末目标和净增额，系统已优先使用期末目标。"
    });
  }

  if (
    scenario.loanNetIncrease !== null &&
    scenario.loanNetIncrease !== undefined &&
    scenario.targetCorporateLoans + scenario.targetConsumerLoans > 0
  ) {
    warnings.push({
      code: "inputConflict",
      severity: "yellow",
      title: "贷款输入冲突",
      message: "贷款同时填写了期末余额和净增额，系统已优先使用期末余额。"
    });
  }

  if (
    scenario.depositNetIncrease !== null &&
    scenario.depositNetIncrease !== undefined &&
    scenario.targetCorporateDeposits + scenario.targetSavingsDeposits > 0
  ) {
    warnings.push({
      code: "inputConflict",
      severity: "yellow",
      title: "存款输入冲突",
      message: "存款同时填写了期末余额和净增额，系统已优先使用期末余额。"
    });
  }

  if (scenario.enableGovBond && !scenario.govBondYear) {
    warnings.push({
      code: "missingInput",
      severity: "yellow",
      title: "缺少补充年份",
      message: "已开启资本补充，但未指定年份，系统默认使用 2027 年。"
    });
  }

  return warnings;
};

const buildNarrative = (
  scenario: ScenarioConfig,
  years: ForecastYearResult[],
  warnings: ForecastWarning[]
) => {
  const last = years[years.length - 1];
  const first = years[0];
  const severeWarnings = warnings.filter((item) => item.severity === "red");
  const cautionWarnings = warnings.filter((item) => item.severity === "yellow");

  const conclusion = `在简化测算口径下，${last.year}年总资产预计达到${round(
    last.totalAssets
  )}亿元，净利润${round(last.netProfit)}亿元，核心一级资本充足率${round(
    last.coreTier1Ratio * 100,
    2
  )}%，资本充足率${round(last.capitalAdequacyRatio * 100, 2)}%。`;

  const drivers = [
    `资产由${first.year}年的${round(first.totalAssets)}亿元扩张至${round(
      last.totalAssets
    )}亿元，贷款与投资规模同步拉动利息收入。`,
    `分红率${round(scenario.dividendRate * 100, 2)}%与${
      scenario.enableGovBond
        ? `${scenario.govBondYear}年资本补充${round(scenario.govBondAmount)}亿元`
        : "不进行外部资本补充"
    }共同决定资本留存速度。`,
    `风险权重按${round(scenario.riskWeight * 100, 1)}%测算，直接影响风险加权资产与资本充足率表现。`
  ];

  const risks = [
    severeWarnings.length > 0
      ? `当前已触发${severeWarnings.length}项红色预警，重点集中在${severeWarnings
          .map((item) => item.title)
          .join("、")}。`
      : "当前未触发红色预警，但仍需持续跟踪资本与拨备余量。",
    cautionWarnings.length > 0
      ? `黄色提示主要包括${cautionWarnings
          .map((item) => item.title)
          .join("、")}，说明高增长路径下经营弹性有所收窄。`
      : "主要经营指标走势相对平稳，暂未出现明显的趋势性黄色预警。",
    `拨备覆盖率到${last.year}年约为${round(
      last.provisionCoverage * 100,
      1
    )}%，需结合不良生成和核销节奏动态校准。`
  ];

  const suggestions = [
    `若目标维持${round(
      scenario.targetTotalAssets
    )}亿元扩表路径，建议优先联动贷款结构、存款成本和风险权重优化。`,
    scenario.dividendRate > 0.04
      ? "分红政策偏积极，建议同步准备资本补充或适度放缓高风险资产投放。"
      : "当前分红政策相对稳健，可作为利润留存支持内生资本积累的基础方案。",
    severeWarnings.length > 0
      ? "建议将红色预警指标纳入管理层月度看板，提前设置资本与拨备缓释动作。"
      : "建议继续保留多情景对比，用于管理层滚动检视扩表与资本约束的平衡关系。"
  ];

  return { conclusion, drivers, risks, suggestions };
};

export function runForecast(
  scenario: ScenarioConfig,
  baseline: BaselineState
): ForecastSummary {
  const inputWarnings = buildInputWarnings(scenario);
  const totalSteps = Math.max(1, scenario.endYear - scenario.startYear);

  const targetAssets = resolveTarget(
    scenario.targetTotalAssets,
    scenario.assetNetIncrease,
    baseline.totalAssets
  );
  const baseLoanTarget =
    scenario.targetCorporateLoans +
    scenario.targetConsumerLoans +
    scenario.targetInterbankForfaiting;
  const baseDepositTarget =
    scenario.targetCorporateDeposits + scenario.targetSavingsDeposits;
  const targetLoans = resolveTarget(
    baseLoanTarget,
    scenario.loanNetIncrease,
    baseline.loans
  );
  const targetDeposits = resolveTarget(
    baseDepositTarget,
    scenario.depositNetIncrease,
    baseline.deposits
  );

  const corporateLoanShare =
    baseLoanTarget === 0 ? 0 : scenario.targetCorporateLoans / baseLoanTarget;
  const consumerLoanShare =
    baseLoanTarget === 0 ? 0 : scenario.targetConsumerLoans / baseLoanTarget;
  const forfaitingShare =
    baseLoanTarget === 0
      ? 0
      : scenario.targetInterbankForfaiting / baseLoanTarget;
  const corporateDepositShare =
    baseDepositTarget === 0
      ? 0
      : scenario.targetCorporateDeposits / baseDepositTarget;
  const savingsDepositShare =
    baseDepositTarget === 0
      ? 0
      : scenario.targetSavingsDeposits / baseDepositTarget;

  const years: ForecastYearResult[] = [];
  let previousAssets = baseline.totalAssets;
  let previousLoans = baseline.loans;
  let previousDeposits = baseline.deposits;
  let previousEquity = baseline.equity;
  let previousProvisions = baseline.provisions;
  let previousNpl = baseline.nplBalance;
  let previousManagementFee = 27.47;
  let previousRoe = baseline.roe;

  for (let step = 1; step <= totalSteps; step += 1) {
    const year = scenario.startYear + step;
    const totalAssets = growToTarget(
      baseline.totalAssets,
      targetAssets,
      step,
      totalSteps
    );
    const totalLoans = growToTarget(baseline.loans, targetLoans, step, totalSteps);
    const totalDeposits = growToTarget(
      baseline.deposits,
      targetDeposits,
      step,
      totalSteps
    );
    const investments = growToTarget(
      baseline.investments,
      scenario.targetInvestments,
      step,
      totalSteps
    );
    const otherAssets = growToTarget(
      baseline.otherAssets,
      scenario.targetOtherAssets,
      step,
      totalSteps
    );

    const corporateLoans = totalLoans * corporateLoanShare;
    const consumerLoans = totalLoans * consumerLoanShare;
    const interbankForfaiting = totalLoans * forfaitingShare;
    const corporateDeposits = totalDeposits * corporateDepositShare;
    const savingsDeposits = totalDeposits * savingsDepositShare;
    const averageAssets = (previousAssets + totalAssets) / 2;
    const averageEquity = (previousEquity + Math.max(previousEquity, 1)) / 2;

    const averageCorporateLoans = (corporateLoans + baseline.corporateLoans) / 2;
    const averageConsumerLoans = (consumerLoans + baseline.consumerLoans) / 2;
    const averageForfaiting =
      (interbankForfaiting + baseline.interbankForfaiting) / 2;
    const averageInvestments = (investments + baseline.investments) / 2;
    const averageCorporateDeposits =
      (corporateDeposits + baseline.corporateDeposits) / 2;
    const averageSavingsDeposits =
      (savingsDeposits + baseline.savingsDeposits) / 2;

    const wholesaleFunding = Math.max(
      0,
      totalAssets - totalDeposits - previousEquity
    );
    const averageWholesaleFunding =
      (wholesaleFunding + Math.max(0, previousAssets - previousDeposits - previousEquity)) /
      2;

    const interestIncome =
      averageCorporateLoans * scenario.corporateLoanYield +
      averageConsumerLoans * scenario.consumerLoanYield +
      averageForfaiting * scenario.interbankForfaitingYield +
      averageInvestments * scenario.investmentYield;
    const interestExpense =
      averageCorporateDeposits * scenario.corporateDepositRate +
      averageSavingsDeposits * scenario.savingsDepositRate +
      averageWholesaleFunding * scenario.wholesaleFundingRate;

    const corporateIncome =
      averageCorporateLoans * scenario.corporateLoanYield +
      totalLoans * scenario.corporateFeeRate;
    const marketIncome =
      averageInvestments * scenario.investmentYield +
      averageForfaiting * scenario.interbankForfaitingYield +
      investments * scenario.marketFeeRate;
    const retailIncome =
      averageConsumerLoans * scenario.consumerLoanYield +
      consumerLoans * scenario.retailFeeRate;
    const otherIncome =
      scenario.otherOperatingIncome +
      totalAssets * scenario.nonInterestIncomeRate * 0.1;
    const totalIncome =
      corporateIncome + marketIncome + retailIncome + otherIncome;

    const corporateFundingCost =
      averageCorporateDeposits * scenario.corporateDepositRate;
    const retailFundingCost =
      averageSavingsDeposits * scenario.savingsDepositRate;
    const marketFundingCost =
      averageWholesaleFunding * scenario.wholesaleFundingRate;
    const companyNetIncome = corporateIncome - corporateFundingCost;
    const marketNetIncome = marketIncome - marketFundingCost;
    const retailNetIncome = retailIncome - retailFundingCost;
    const operatingNetIncome =
      companyNetIncome +
      marketNetIncome +
      retailNetIncome +
      otherIncome -
      scenario.otherOperatingExpense;

    const managementFee = previousManagementFee * (1 + scenario.managementFeeGrowth);
    const operatingProfit =
      operatingNetIncome - managementFee - scenario.taxAndSurcharges;

    const nplBalance = totalLoans * scenario.nplRate;
    const provisionNeed =
      nplBalance * scenario.provisionCoverageTarget -
      previousProvisions +
      scenario.chargeOffAmount;
    const provisionExpense = Math.max(
      totalLoans * scenario.creditCostRate,
      provisionNeed
    );
    const preTaxProfit =
      operatingProfit - provisionExpense - scenario.otherAdjustment;
    const netProfit = preTaxProfit * (1 - scenario.taxRate);

    const govBondSupplement =
      scenario.enableGovBond && year === scenario.govBondYear
        ? scenario.govBondAmount
        : 0;
    const dividends = Math.max(netProfit, 0) * scenario.dividendRate;
    const equity =
      previousEquity +
      netProfit -
      dividends -
      scenario.perpetualBondInterest +
      govBondSupplement;
    const totalLiabilities = totalAssets - equity;
    const provisionBalance =
      previousProvisions + provisionExpense - scenario.chargeOffAmount;
    const rwa = totalAssets * scenario.riskWeight;
    const deduction = 73.58;
    const tier1Addon = 49.99;
    const tier2Addon = 58.84;
    const coreCapital = Math.max(equity - deduction, 0);
    const tier1Capital = coreCapital + tier1Addon;
    const totalCapital = tier1Capital + tier2Addon;

    const coreTier1Ratio = ratio(coreCapital, rwa);
    const tier1Ratio = ratio(tier1Capital, rwa);
    const capitalAdequacyRatio = ratio(totalCapital, rwa);
    const roa = ratio(netProfit, averageAssets);
    const roe = ratio(netProfit, averageEquity);
    const nonInterestIncomeRatio = ratio(
      totalIncome - interestIncome,
      totalIncome
    );
    const costIncomeRatio = ratio(managementFee, operatingNetIncome);
    const loanDepositRatio = ratio(totalLoans, totalDeposits);
    const provisionCoverage = ratio(provisionBalance, nplBalance);

    const yearWarnings: ForecastWarning[] = [];

    if (capitalAdequacyRatio < TOTAL_CAPITAL_THRESHOLD) {
      yearWarnings.push({
        code: "capitalAdequacyLow",
        severity: "red",
        title: "资本充足率偏低",
        message: `${year}年资本充足率低于${round(
          TOTAL_CAPITAL_THRESHOLD * 100,
          1
        )}%阈值。`,
        years: [year]
      });
    }

    if (loanDepositRatio > 1) {
      yearWarnings.push({
        code: "loanDepositHigh",
        severity: "red",
        title: "存贷比过高",
        message: `${year}年存贷比超过100%，流动性约束明显。`,
        years: [year]
      });
    } else if (loanDepositRatio > 0.9) {
      yearWarnings.push({
        code: "loanDepositHigh",
        severity: "yellow",
        title: "存贷比偏高",
        message: `${year}年存贷比超过90%，需关注存款承接能力。`,
        years: [year]
      });
    }

    if (provisionCoverage < COVERAGE_THRESHOLD) {
      yearWarnings.push({
        code: "provisionCoverageLow",
        severity: "red",
        title: "拨备覆盖率不足",
        message: `${year}年拨备覆盖率低于${round(
          COVERAGE_THRESHOLD * 100,
          0
        )}%监管底线。`,
        years: [year]
      });
    }

    if (roe < previousRoe * 0.9) {
      yearWarnings.push({
        code: "roeDrop",
        severity: "yellow",
        title: "ROE明显下降",
        message: `${year}年ROE较上年下降超过10%。`,
        years: [year]
      });
    }

    years.push({
      year,
      totalAssets: round(totalAssets),
      totalAssetIncrease: round(totalAssets - previousAssets),
      assetGrowthRate: ratio(totalAssets - previousAssets, previousAssets),
      averageAssets: round(averageAssets),
      totalLoans: round(totalLoans),
      loanIncrease: round(totalLoans - previousLoans),
      loanGrowthRate: ratio(totalLoans - previousLoans, previousLoans),
      totalDeposits: round(totalDeposits),
      depositGrowthRate: ratio(totalDeposits - previousDeposits, previousDeposits),
      totalLiabilities: round(totalLiabilities),
      equity: round(equity),
      totalIncome: round(totalIncome),
      operatingNetIncome: round(operatingNetIncome),
      preTaxProfit: round(preTaxProfit),
      netProfit: round(netProfit),
      dividendRate: scenario.dividendRate,
      dividends: round(dividends),
      govBondSupplement: round(govBondSupplement),
      coreCapital: round(coreCapital),
      tier1Capital: round(tier1Capital),
      totalCapital: round(totalCapital),
      rwa: round(rwa),
      coreTier1Ratio,
      tier1Ratio,
      capitalAdequacyRatio,
      roa,
      roe,
      nonInterestIncomeRatio,
      costIncomeRatio,
      loanDepositRatio,
      nplRate: scenario.nplRate,
      nplBalance: round(nplBalance),
      provisionBalance: round(provisionBalance),
      provisionCoverage,
      corporateLoans: round(corporateLoans),
      consumerLoans: round(consumerLoans),
      interbankForfaiting: round(interbankForfaiting),
      investments: round(investments),
      corporateDeposits: round(corporateDeposits),
      savingsDeposits: round(savingsDeposits),
      interestIncome: round(interestIncome),
      interestExpense: round(interestExpense),
      managementFee: round(managementFee),
      provisionExpense: round(provisionExpense),
      warnings: yearWarnings
    });

    previousAssets = totalAssets;
    previousLoans = totalLoans;
    previousDeposits = totalDeposits;
    previousEquity = equity;
    previousProvisions = provisionBalance;
    previousNpl = nplBalance;
    previousManagementFee = managementFee;
    previousRoe = roe;
  }

  const mergedWarnings = [...inputWarnings];
  const warningMap = new Map<string, ForecastWarning>();

  years.forEach((item) => {
    item.warnings.forEach((warning) => {
      const existing = warningMap.get(warning.code);
      if (!existing) {
        warningMap.set(warning.code, {
          ...warning,
          years: warning.years ? [...warning.years] : []
        });
      } else if (warning.years) {
        existing.years = [...new Set([...(existing.years ?? []), ...warning.years])];
        if (warning.severity === "red") {
          existing.severity = "red";
        }
      }
    });
  });

  const coreRatios = years.map((item) => item.coreTier1Ratio);
  const descending =
    coreRatios.length >= 3 &&
    coreRatios.slice(-3).every((value, index, array) =>
      index === 0 ? true : value < array[index - 1]
    );
  if (descending && coreRatios[coreRatios.length - 1] < CORE_CAPITAL_THRESHOLD + 0.01) {
    warningMap.set("coreTier1Downtrend", {
      code: "coreTier1Downtrend",
      severity: "yellow",
      title: "核心一级资本充足率连续下降",
      message: "最近三年核心一级资本充足率持续走低，需要关注扩表与资本留存节奏。",
      years: years.slice(-3).map((item) => item.year)
    });
  }

  const warnings = [...mergedWarnings, ...warningMap.values()];
  const narrative = buildNarrative(scenario, years, warnings);

  return {
    scenarioName: scenario.name,
    years,
    warnings,
    conclusion: narrative.conclusion,
    drivers: narrative.drivers,
    risks: narrative.risks,
    suggestions: narrative.suggestions
  };
}
