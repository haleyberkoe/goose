import {
  acpCreateCustomProviderFromRequest,
  acpListProviderDetails,
} from '../../src/acp/providers';

/**
 * Mesh LLM (https://github.com/Mesh-LLM/mesh-llm) serves models from a public
 * community network through a local OpenAI-compatible API. goose talks to it
 * at MESH_API_URL; the browser checks on it through the playground's /__mesh
 * proxy (the mesh API doesn't allow direct calls from web pages).
 */
const MESH_API_URL = 'http://127.0.0.1:9337/v1';
const MESH_STATUS_URL = '/__mesh/v1/models';
export const MESH_PROVIDER_NAME = 'Mesh LLM';

// Community nodes run models with small context windows (about 16k tokens for
// the models seen so far). Telling goose a slightly lower limit makes it
// summarize older parts of a chat before a request gets too big to serve.
export const MESH_CONTEXT_LIMIT = 14000;

// Below this, a model can't hold goose's instructions plus a conversation.
const MIN_CONTEXT = 8192;

interface MeshModel {
  id: string;
  metadata?: { context_length?: number; parameter_count_b?: number };
  virtual_model?: unknown;
}

export interface MeshStatus {
  online: boolean;
  models: string[];
  bestModel: string | null;
}

function modelSize(model: MeshModel): number {
  if (model.metadata?.parameter_count_b) return model.metadata.parameter_count_b;
  const match = model.id.match(/(\d+(?:\.\d+)?)B\b/i);
  return match ? Number(match[1]) : 0;
}

function isUsable(model: MeshModel): boolean {
  // Virtual models (e.g. "mesh" mixture-of-agents) require payment, and
  // unnamed local-gguf entries give people nothing recognizable to pick.
  if (model.virtual_model || model.id.startsWith('local-gguf/')) return false;
  return (model.metadata?.context_length ?? MIN_CONTEXT) >= MIN_CONTEXT;
}

/** "unsloth/Qwen3.8-27B-GGUF:UD-Q4_K_M" -> "Qwen3.8 27B" */
export function friendlyModelName(id: string): string {
  const name = id.split('/').pop() ?? id;
  return name
    .split(/[:@]/)[0]
    .replace(/-GGUF$/i, '')
    .replace(/-(\d+(?:\.\d+)?B)\b/i, ' $1');
}

export async function checkMesh(): Promise<MeshStatus> {
  try {
    const response = await fetch(MESH_STATUS_URL, { signal: AbortSignal.timeout(3000) });
    if (!response.ok) return { online: false, models: [], bestModel: null };
    const { data = [] } = (await response.json()) as { data?: MeshModel[] };
    const usable = data.filter(isUsable).sort((a, b) => modelSize(b) - modelSize(a));
    return {
      online: usable.length > 0,
      models: usable.map((m) => m.id),
      bestModel: usable[0]?.id ?? null,
    };
  } catch {
    return { online: false, models: [], bestModel: null };
  }
}

/** Registers Mesh LLM as a goose provider (or reuses it) and returns its id. */
export async function connectMesh(models: string[]): Promise<string> {
  const existing = (await acpListProviderDetails()).find(
    (p) => p.metadata.display_name === MESH_PROVIDER_NAME
  );
  if (existing) return existing.name;

  const { provider_name } = await acpCreateCustomProviderFromRequest({
    display_name: MESH_PROVIDER_NAME,
    engine: 'openai_compatible',
    api_url: MESH_API_URL,
    api_key: '',
    requires_auth: false,
    models,
    supports_streaming: true,
    toolshim: false,
  });
  return provider_name;
}
