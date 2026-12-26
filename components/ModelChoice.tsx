import React from "react";
import { AI_MODELS, modelInfo, type AIModelId } from "../services/aiModels";

export default function ModelChoice({ value, onChange, disabled = false, id }: {
  value: AIModelId; onChange: (value: AIModelId) => void; disabled?: boolean; id: string;
}) {
  const selected = modelInfo(value);
  return <div className="model-choice">
    <label htmlFor={id}>Modelo de Nova</label>
    <select id={id} value={value} disabled={disabled} onChange={event => onChange(event.target.value as AIModelId)}>
      {AI_MODELS.map(model => <option key={model.id} value={model.id}>{model.name} · {model.label}</option>)}
    </select>
    <details className="model-price"><summary>Sobre el modelo y su costo</summary>
      <p>{selected.description}<small>Por millón de tokens, US${selected.inputPrice} de entrada y US${selected.outputPrice} de salida. <a href={selected.url} target="_blank" rel="noreferrer">Ver tarifa actual ↗</a></small></p>
    </details>
  </div>;
}
