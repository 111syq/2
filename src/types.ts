export type WarningSeverity = "red" | "yellow" | "green";

export type WarningCode =
  | "capitalAdequacyLow"
  | "coreTier1Downtrend"
  | "loanDepositHigh"
  | "roeDrop"
  | "provisionCoverageLow"
  | "inputConflict"
  | "missingInput";

export interface ForecastWarning {
  code: WarningCode;
  severity: WarningSeverity;
  title: string;
  message: string;
  years?: number[];
}

export interface BalanceTargets {
  targetTotalAssets: number;
  targetCorporateLoans: number;
  targetConsumerLoans: number;
  targetInterbankForfaiting: number;
  targetInvestments: number;
  targetCorporateDeposits: number;
  targetSavingsDeposits: number;
  targetOtherAssets: number;
}

export interface NetIncreaseInputs {
  assetNetIncrease?: number | null;
  loanNetIncrease?: number | null;
  depositNetIncrease?: number | null;
}

export interface ScenarioConfig extends BalanceTargets, NetIncreaseInputs {
  name: string;
  startYear: number;
  endYear: number;
  enableGovBond: boolean;
  govBondAmount: number;
  govBondYear: number;
  dividendRate: number;
  taxRate: number;
  riskWeight: number;
  corporateLoanYield: number;
  consumerLoanYield: number;
  interbankForfaitingYield: number;
  investmentYield: number;
  corporateDepositRate: number;
  savingsDepositRate: number;
  wholesaleFundingRate: number;
  corporateFeeRate: number;
  retailFeeRate: number;
  marketFeeRate: number;
  nonInterestIncomeRate: number;
  nplRate: number;
  chargeOffAmount: number;
  provisionCoverageTarget: number;
  creditCostRate: number;
  managementFeeGrowth: number;
  otherOperatingIncome: number;
  otherOperatingExpense: number;
  taxAndSurcharges: number;
  otherAdjustment: number;
  perpetualBondInterest: number;
}

export interface BaselineState {
  year: number;
  totalAssets: number;
  loans: number;
  corporateLoans: number;
  consumerLoans: number;
  interbankForfaiting: number;
  investments: number;
  deposits: number;
  corporateDeposits: number;
  savingsDeposits: number;
  otherAssets: number;
  equity: number;
  provisions: number;
  nplBalance: number;
  coreCapital: number;
  tier1Capital: number;
  totalCapital: number;
  rwa: number;
  netProfit: number;
  roa: number;
  roe: number;
}

export interface ForecastYearResult {
  year: number;
  totalAssets: number;
  totalAssetIncrease: number;
  assetGrowthRate: number;
  averageAssets: number;
  totalLoans: number;
  loanIncrease: number;
  loanGrowthRate: number;
  totalDeposits: number;
  depositGrowthRate: number;
  totalLiabilities: number;
  equity: number;
  totalIncome: number;
  operatingNetIncome: number;
  preTaxProfit: number;
  netProfit: number;
  dividendRate: number;
  dividends: number;
  govBondSupplement: number;
  coreCapital: number;
  tier1Capital: number;
  totalCapital: number;
  rwa: number;
  coreTier1Ratio: number;
  tier1Ratio: number;
  capitalAdequacyRatio: number;
  roa: number;
  roe: number;
  nonInterestIncomeRatio: number;
  costIncomeRatio: number;
  loanDepositRatio: number;
  nplRate: number;
  nplBalance: number;
  provisionBalance: number;
  provisionCoverage: number;
  corporateLoans: number;
  consumerLoans: number;
  interbankForfaiting: number;
  investments: number;
  corporateDeposits: number;
  savingsDeposits: number;
  interestIncome: number;
  interestExpense: number;
  managementFee: number;
  provisionExpense: number;
  warnings: ForecastWarning[];
}

export interface ForecastSummary {
  scenarioName: string;
  years: ForecastYearResult[];
  warnings: ForecastWarning[];
  conclusion: string;
  drivers: string[];
  risks: string[];
  suggestions: string[];
}

export interface PresetScenario {
  id: string;
  label: string;
  shortConclusion: string;
  overrides: Partial<ScenarioConfig>;
}
