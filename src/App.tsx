import { useState } from "react";
import { AgentPanel } from "./components/AgentPanel";
import { ForecastTable } from "./components/ForecastTable";
import { ScenarioComparison } from "./components/ScenarioComparison";
import { ScenarioInput } from "./components/ScenarioInput";
import { WarningPanel } from "./components/WarningPanel";
import {
  baseline2025,
  defaultScenario,
  presetScenarios
} from "./data/defaultScenarios";
import { runForecast } from "./lib/forecastEngine";
import { applyParsedScenario, parseScenarioPrompt } from "./lib/scenarioParser";
import { PresetScenario, ScenarioConfig } from "./types";

const applyPreset = (
  baseScenario: ScenarioConfig,
  preset: PresetScenario
): ScenarioConfig => ({
  ...baseScenario,
  ...preset.overrides
});

function App() {
  const [scenario, setScenario] = useState<ScenarioConfig>(defaultScenario);
  const [prompt, setPrompt] = useState(
    "2030年总资产达到6500亿元，2027年补充专项债30亿，分红率6%"
  );
  const [activePresetId, setActivePresetId] = useState<string | null>(
    presetScenarios[0].id
  );

  const summary = runForecast(scenario, baseline2025);
  const comparisonRows = presetScenarios.map((preset) => ({
    preset,
    summary: runForecast(applyPreset(scenario, preset), baseline2025)
  }));

  const handleScenarioChange = <K extends keyof ScenarioConfig>(
    key: K,
    value: ScenarioConfig[K]
  ) => {
    setScenario((current) => ({
      ...current,
      [key]: value
    }));
    setActivePresetId(null);
  };

  const handlePresetSelect = (presetId: string) => {
    const preset = presetScenarios.find((item) => item.id === presetId);
    if (!preset) return;
    setScenario((current) => applyPreset(current, preset));
    setActivePresetId(presetId);
  };

  const handleApplyPrompt = () => {
    const parsed = parseScenarioPrompt(prompt);
    setScenario((current) => applyParsedScenario(current, parsed));
    setActivePresetId(null);
  };

  return (
    <main className="workspace">
      <header className="workspace-header">
        <div>
          <p className="eyebrow">Bank Forecast Agent MVP</p>
          <h1>银行财务预测智能体工作台</h1>
          <p className="muted">
            基于 Excel 情景模型抽象的单页预测引擎，支持输入、测算、预警、解释与多情景对比。
          </p>
        </div>
      </header>

      <section className="main-grid">
        <div className="left-column">
          <ScenarioInput
            scenario={scenario}
            presets={presetScenarios}
            activePresetId={activePresetId}
            onPresetSelect={handlePresetSelect}
            onChange={handleScenarioChange}
          />
        </div>

        <div className="center-column">
          <ForecastTable summary={summary} />
        </div>

        <div className="right-column">
          <AgentPanel
            prompt={prompt}
            onPromptChange={setPrompt}
            onApplyPrompt={handleApplyPrompt}
            summary={summary}
            scenario={scenario}
          />
          <WarningPanel warnings={summary.warnings} />
        </div>
      </section>

      <ScenarioComparison
        activeSummary={summary}
        comparisonRows={comparisonRows}
      />
    </main>
  );
}

export default App;
