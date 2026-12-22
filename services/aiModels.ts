// Curated from DeepInfra's public catalog on 2026-12-22.
export const AI_MODELS = [
  {
    id: "moonshotai/Kimi-K3.1-Pro", name: "Kimi K3.1 Pro", label: "Lectura profunda",
    description: "La opción principal para conversar y desarrollar lecturas con contexto.",
    inputPrice: "1,90", outputPrice: "9,50", url: "https://deepinfra.com/moonshotai/Kimi-K3.1-Pro",
  },
  {
    id: "zai-org/GLM-5.3", name: "GLM 5.3", label: "Equilibrado",
    description: "Una alternativa para analizar tránsitos y seguir conversaciones extensas.",
    inputPrice: "0,563", outputPrice: "2,50", url: "https://deepinfra.com/zai-org/GLM-5.3",
  },
  {
    id: "deepseek-ai/DeepSeek-V4.1-Flash-1214", name: "DeepSeek V4.1 Flash", label: "Ágil y económico",
    description: "Para probar más preguntas y explorar el cielo con menor costo.",
    inputPrice: "0,098", outputPrice: "0,294", url: "https://deepinfra.com/deepseek-ai/DeepSeek-V4.1-Flash-1214",
  },
] as const;
export type AIModelId = typeof AI_MODELS[number]["id"];
export const DEFAULT_MODEL: AIModelId = AI_MODELS[0].id;
export const isAIModel = (value: unknown): value is AIModelId => AI_MODELS.some(model => model.id === value);
export const modelInfo = (value: string) => AI_MODELS.find(model => model.id === value) || AI_MODELS[0];
export const validDeepInfraKey = (value: string) => /^[A-Za-z0-9._-]{16,512}$/.test(value) && !value.startsWith("sk-ant-");
