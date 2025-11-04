import { vi, describe, it, expect } from 'vitest';

// Mock the OpenAI client to throw for a specific model
vi.mock('openai', () => {
  return {
    default: class OpenAIMock {
      constructor() {}
      chat = {
        completions: {
          create: async ({ model }: any) => {
            if (model === 'boom-model') throw new Error('simulated OpenAI failure');
            return {
              choices: [
                { message: { content: `mocked response for model:${model}` } }
              ]
            };
          }
        }
      };
    }
  };
});

import { POST } from '../app/api/chat/route';

describe('POST /api/chat error handling', () => {
  it('returns an error when OpenAI client throws', async () => {
    process.env.OPENAI_API_KEY = 'test-key';

    const body = { prompt: 'will fail', model: 'boom-model' };
    const req = { json: async () => body } as any;

    const res: any = await POST(req);

    // try to read JSON
    let jsonBody: any;
    if (res && typeof res.json === 'function') jsonBody = await res.json();
    else jsonBody = res;

    expect(jsonBody).toBeDefined();
    expect(jsonBody.error).toBeDefined();
    expect(jsonBody.error).toContain('simulated OpenAI failure');

    delete process.env.OPENAI_API_KEY;
  });
});
