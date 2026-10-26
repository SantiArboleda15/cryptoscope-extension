import { useEffect, useState, type FormEvent } from "react";
import type { ExtensionSettings } from "@cryptoscope/shared";

interface SettingsPanelProps {
  settings: ExtensionSettings;
  updateSettings: (patch: Partial<ExtensionSettings>) => Promise<void>;
}

interface SettingsForm {
  accountCapital: string;
  riskPercent: string;
  riskRewardRatio: string;
  atrStopMultiplier: string;
  autoRefreshSeconds: string;
}

function toForm(settings: ExtensionSettings): SettingsForm {
  return {
    accountCapital: String(settings.risk.accountCapital),
    riskPercent: String(settings.risk.riskPercent),
    riskRewardRatio: String(settings.risk.riskRewardRatio),
    atrStopMultiplier: String(settings.risk.atrStopMultiplier),
    autoRefreshSeconds: String(settings.autoRefreshSeconds),
  };
}

export function SettingsPanel({ settings, updateSettings }: SettingsPanelProps) {
  const [form, setForm] = useState<SettingsForm>(toForm(settings));
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm(toForm(settings));
  }, [settings]);

  const updateField = (field: keyof SettingsForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setSaved(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await updateSettings({
      autoRefreshSeconds: Number(form.autoRefreshSeconds),
      risk: {
        ...settings.risk,
        accountCapital: Number(form.accountCapital),
        riskPercent: Number(form.riskPercent),
        riskRewardRatio: Number(form.riskRewardRatio),
        atrStopMultiplier: Number(form.atrStopMultiplier),
      },
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <span className="eyebrow">Configuración</span>
          <h2>Riesgo y refresco</h2>
        </div>
        {saved ? <span className="pill pill--long">Guardado</span> : null}
      </div>

      <form className="settings-form" onSubmit={handleSubmit}>
        <label className="field">
          <span className="field__label">Capital de la cuenta (USDT)</span>
          <input
            className="field__control"
            type="number"
            min={10}
            step={10}
            value={form.accountCapital}
            onChange={(event) => updateField("accountCapital", event.target.value)}
          />
        </label>
        <label className="field">
          <span className="field__label">Riesgo por operación (%)</span>
          <input
            className="field__control"
            type="number"
            min={0.1}
            max={10}
            step={0.1}
            value={form.riskPercent}
            onChange={(event) => updateField("riskPercent", event.target.value)}
          />
        </label>
        <label className="field">
          <span className="field__label">Relación riesgo/beneficio</span>
          <input
            className="field__control"
            type="number"
            min={0.5}
            max={10}
            step={0.1}
            value={form.riskRewardRatio}
            onChange={(event) => updateField("riskRewardRatio", event.target.value)}
          />
        </label>
        <label className="field">
          <span className="field__label">Multiplicador ATR del stop</span>
          <input
            className="field__control"
            type="number"
            min={0.1}
            max={10}
            step={0.1}
            value={form.atrStopMultiplier}
            onChange={(event) => updateField("atrStopMultiplier", event.target.value)}
          />
        </label>
        <label className="field">
          <span className="field__label">Refresco automático (segundos)</span>
          <input
            className="field__control"
            type="number"
            min={5}
            max={300}
            step={5}
            value={form.autoRefreshSeconds}
            onChange={(event) => updateField("autoRefreshSeconds", event.target.value)}
          />
        </label>
        <button type="submit" className="button button--primary">
          Guardar configuración
        </button>
      </form>
      <p className="disclaimer">
        La configuración se sincroniza entre el popup, el dashboard y el service worker
        mediante chrome.storage.
      </p>
    </section>
  );
}
