// Groq chat client, used by the AI health summary. Groq has a free plan and speaks the same
// format as OpenAI, so this is a plain fetch with no extra package.
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
export const GROQ_MODEL = 'openai/gpt-oss-120b';

// Sends the messages and returns the reply as JSON. Throws an AppError the client can show
// when Groq isn't set up, is over its free limit, or fails.
export async function groqJson(messages, { maxTokens = 1500 } = {}) {
  if (!env.groqApiKey) {
    throw new AppError(503, 'AI_NOT_CONFIGURED', 'AI summaries are not set up on this server');
  }

  const res = await fetch(GROQ_URL, {
    method: 'POST',
    signal: AbortSignal.timeout(45_000), // nobody waits longer than this for a summary
    headers: { Authorization: `Bearer ${env.groqApiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages,
      response_format: { type: 'json_object' },
      temperature: 0.3,
      max_completion_tokens: maxTokens,
    }),
  });
  const body = await res.json().catch(() => ({}));

  if (res.status === 429) {
    throw new AppError(503, 'AI_LIMIT_REACHED', 'The AI is busy or over its limit. Try later');
  }
  if (!res.ok) {
    // Logged for us, never sent to the client
    console.error(`Groq failed (${res.status}): ${body.error?.message ?? 'no message'}`);
    throw new AppError(503, 'AI_UNAVAILABLE', "The AI couldn't answer right now. Try again soon");
  }

  try {
    return JSON.parse(body.choices?.[0]?.message?.content ?? '');
  } catch {
    throw new AppError(503, 'AI_UNAVAILABLE', "The AI couldn't answer right now. Try again soon");
  }
}
