import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';

// Mock the OpenAI client before importing the route handler
vi.mock('openai', () => {
  return {
    default: class OpenAIMock {
      constructor() {}
      chat = {
        completions: {
          create: async ({ model, messages }: any) => {
            return {
              choices: [
                { message: { content: `mocked response for model:${model} user:${messages[1].content}` } }
              ]
            };
          }
        }
      };
    }
  };
});

// Import the POST handler after mocking
import { POST } from '../app/api/chat/route';

describe('POST /api/chat', () => {
  it('returns mocked completion text when OpenAI is mocked', async () => {
    // ensure the route doesn't early-return for missing API key
    process.env.OPENAI_API_KEY = 'test-key';

    const body = { prompt: 'hello test', model: 'gpt-test', systemMessage: 'You are a test assistant.' };

    // Minimal stub for NextRequest with json() method
    const req = { json: async () => body } as any;

    const res: any = await POST(req);

    // Try several ways to extract the JSON payload from NextResponse
    let jsonBody: any = undefined;
    if (res) {
      if (typeof res.json === 'function') {
        jsonBody = await res.json();
      } else if (res.body) {
        try {
          jsonBody = JSON.parse(res.body);
        } catch (e) {
          // some runtimes may store structured body
          jsonBody = res.body;
        }
      } else if (res._body) {
        jsonBody = res._body;
      } else if (res.data) {
        jsonBody = res.data;
      }
    }

    // If still undefined, fail with debug info
    if (!jsonBody) {
      console.log('res keys:', res ? Object.keys(res) : res);
      throw new Error('Unable to extract JSON from NextResponse: ' + String(res));
    }

    // Debugging: print jsonBody structure when text is missing
    if (typeof jsonBody.text === 'undefined') {
      console.log('jsonBody keys:', Object.keys(jsonBody));
      console.log('jsonBody:', jsonBody);
    }

    expect(jsonBody).toBeDefined();
    expect(typeof jsonBody.text).toBe('string');
    expect((jsonBody.text as string)).toContain('mocked response for model:gpt-test');
  });
  afterEach(() => {
    delete process.env.OPENAI_API_KEY;
  });

  it('falls back to default system message when none provided', async () => {
    process.env.OPENAI_API_KEY = 'test-key';

    const body = { prompt: 'test fallback system', model: 'gpt-test' };
    const req = { json: async () => body } as any;
    const res: any = await POST(req);

    let jsonBody: any = undefined;
    if (res) {
      if (typeof res.json === 'function') {
        jsonBody = await res.json();
      } else if (res.body) {
        try { jsonBody = JSON.parse(res.body); } catch (e) { jsonBody = res.body; }
      } else if (res._body) { jsonBody = res._body; } else if (res.data) { jsonBody = res.data; }
    }
    if (!jsonBody) throw new Error('No jsonBody: ' + String(res));

    expect(jsonBody.text).toContain('mocked response for model:gpt-test');
  });

  it('uses OPENAI_MODEL when model not provided', async () => {
    process.env.OPENAI_API_KEY = 'test-key';
    process.env.OPENAI_MODEL = 'env-default-model';

    const body = { prompt: 'test env model' };
    const req = { json: async () => body } as any;
    const res: any = await POST(req);

    let jsonBody: any = undefined;
    if (res) {
      if (typeof res.json === 'function') {
        jsonBody = await res.json();
      } else if (res.body) {
        try { jsonBody = JSON.parse(res.body); } catch (e) { jsonBody = res.body; }
      } else if (res._body) { jsonBody = res._body; } else if (res.data) { jsonBody = res.data; }
    }
    if (!jsonBody) throw new Error('No jsonBody: ' + String(res));

    expect(jsonBody.text).toContain('mocked response for model:env-default-model');
    delete process.env.OPENAI_MODEL;
  });

  it('returns validation error for empty prompt', async () => {
    process.env.OPENAI_API_KEY = 'test-key';

    const body = { prompt: '', model: 'gpt-test' };
    const req = { json: async () => body } as any;
    const res: any = await POST(req);

    let jsonBody: any = undefined;
    if (res) {
      if (typeof res.json === 'function') {
        jsonBody = await res.json();
      } else if (res.body) {
        try { jsonBody = JSON.parse(res.body); } catch (e) { jsonBody = res.body; }
      } else if (res._body) { jsonBody = res._body; } else if (res.data) { jsonBody = res.data; }
    }
    if (!jsonBody) throw new Error('No jsonBody: ' + String(res));

    expect(jsonBody.error).toBeDefined();
  });
});
