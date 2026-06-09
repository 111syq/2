import { BaselineState, PresetScenario, ScenarioConfig } from "../types";

export const baseline2025: BaselineState = {
  year: 2025,
  totalAssets: 4061.95,
  loans: 2349.04,
  corporateLoans: 2008.18,
  consumerLoans: 340.86,
  interbankForfaiting: 0,
  investments: 1406.78,
  deposits: 3113.11,
  corporateDeposits: 1338.6,
  savingsDeposits: 1774.51,
  otherAssets: 306.13,
  equity: 285.38,
  provisions: 80.62,
  nplBalance: 37.58,
  coreCapital: 211.8,
  tier1Capital: 261.79,
  totalCapital: 320.63,
  rwa: 2508.02,
  netProfit: 17.78,
  roa: 0.0046,
  roe: 0.0629
};

export const defaultScenario: ScenarioConfig = {
  name: "6100亿，不增资，不分红",
  startYear: 2025,
  endYear: 2030,
  targetTotalAssets: 6100,
  targetCorporateLoans: 3010,
  targetConsumerLoans: 520,
  targetInterbankForfaiting: 45,
  targetInvestments: 2120,
  targetCorporateDeposits: 2180,
  targetSavingsDeposits: 2580,
  targetOtherAssets: 425,
  assetNetIncrease: null,
  loanNetIncrease: null,
  depositNetIncrease: null,
  enableGovBond: false,
  govBondAmount: 30,
  govBondYear: 2027,
  dividendRate: 0,
  taxRate: 0.25,
  riskWeight: 0.605,
  corporateLoanYield: 0.043,
  consumerLoanYield: 0.047,
  interbankForfaitingYield: 0.022,
  investmentYield: 0.025,
  corporateDepositRate: 0.017,
  savingsDepositRate: 0.023,
  wholesaleFundingRate: 0.028,
  corporateFeeRate: 0.0048,
  retailFeeRate: 0.0035,
  marketFeeRate: 0.0012,
  nonInterestIncomeRate: 0.008,
  nplRate: 0.0155,
  chargeOffAmount: 20.5,
  provisionCoverageTarget: 1.95,
  creditCostRate: 0.0115,
  managementFeeGrowth: 0.062,
  otherOperatingIncome: 3.6,
  otherOperatingExpense: 3.4,
  taxAndSurcharges: 1.85,
  otherAdjustment: 0.8,
  perpetualBondInterest: 1.3
};

export const presetScenarios: PresetScenario[] = [
  {
    id: "6100-base",
    label: "6100亿，不增资，不分红",
    shortConclusion: "资本最稳，利润释放更多，扩表节奏相对温和。",
    overrides: {
      name: "6100亿，不增资，不分红",
      targetTotalAssets: 6100,
      enableGovBond: false,
      dividendRate: 0
    }
  },
  {
    id: "6500-base",
    label: "6500亿，不增资，不分红",
    shortConclusion: "扩表更快，但资本约束和拨备消耗更明显。",
    overrides: {
      name: "6500亿，不增资，不分红",
      targetTotalAssets: 6500,
      enableGovBond: false,
      dividendRate: 0
    }
  },
  {
    id: "6100-bond-div4",
    label: "6100亿，2027年增资30亿，分红4%",
    shortConclusion: "资本补充可缓释分红影响，经营平衡度较好。",
    overrides: {
      name: "6100亿，2027年增资30亿，分红4%",
      targetTotalAssets: 6100,
      enableGovBond: true,
      govBondAmount: 30,
      govBondYear: 2027,
      dividendRate: 0.04
    }
  },
  {
    id: "6500-bond-div6",
    label: "6500亿，2027年增资30亿，分红6%",
    shortConclusion: "高增长叠加较高分红，对资本充足率要求最高。",
    overrides: {
      name: "6500亿，2027年增资30亿，分红6%",
      targetTotalAssets: 6500,
      enableGovBond: true,
      govBondAmount: 30,
      govBondYear: 2027,
      dividendRate: 0.06
    }
  }
];
