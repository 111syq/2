import { ScenarioConfig } from "../types";

export interface ParsedScenario {
  targetTotalAssets?: number;
  enableGovBond?: boolean;
  govBondAmount?: number;
  govBondYear?: number;
  dividendRate?: number;
  name?: string;
}

const percentToDecimal = (value: number) => value / 100;

export function parseScenarioPrompt(input: string): ParsedScenario {
  const normalized = input.replace(/\s+/g, "");
  const parsed: ParsedScenario = {};

  const assetMatch = normalized.match(/总资产(?:达到|到|为)?(\d{3,5}(?:\.\d+)?)亿?/);
  if (assetMatch) {
    parsed.targetTotalAssets = Number(assetMatch[1]);
  }

  const yearMatch = normalized.match(/(20\d{2})年.*?(?:专项债|增资|补充资本)/);
  if (yearMatch) {
    parsed.govBondYear = Number(yearMatch[1]);
  }

  const bondMatch = normalized.match(/(?:专项债|增资|补充资本)(\d{1,4}(?:\.\d+)?)亿?/);
  if (bondMatch) {
    parsed.enableGovBond = true;
    parsed.govBondAmount = Number(bondMatch[1]);
  }

  if (/不增资|不补充资本|不补专项债/.test(normalized)) {
    parsed.enableGovBond = false;
    parsed.govBondAmount = 0;
  }

  const dividendMatch = normalized.match(/分红率?(\d{1,2}(?:\.\d+)?)%/);
  if (dividendMatch) {
    parsed.dividendRate = percentToDecimal(Number(dividendMatch[1]));
  } else if (/不分红|分红0%/.test(normalized)) {
    parsed.dividendRate = 0;
  }

  const nameParts = [
    parsed.targetTotalAssets ? `${parsed.targetTotalAssets}亿` : "",
    parsed.enableGovBond
      ? `${parsed.govBondYear ?? ""}年增资${parsed.govBondAmount ?? 0}亿`
      : "不增资",
    parsed.dividendRate !== undefined
      ? `分红${Math.round((parsed.dividendRate ?? 0) * 100)}%`
      : ""
  ].filter(Boolean);

  if (nameParts.length > 0) {
    parsed.name = nameParts.join("，");
  }

  return parsed;
}

export function applyParsedScenario(
  scenario: ScenarioConfig,
  parsed: ParsedScenario
): ScenarioConfig {
  return {
    ...scenario,
    ...parsed,
    name: parsed.name ?? scenario.name,
    govBondAmount:
      parsed.enableGovBond === false
        ? 0
        : parsed.govBondAmount ?? scenario.govBondAmount
  };
}
