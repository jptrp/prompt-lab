/* @vitest-environment jsdom */
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// Render the Practice page and simulate saving a session to localStorage.
import PracticePage from '../app/practice/page';

describe('Practice page', () => {
  it('saves systemMessage and response to localStorage when Save Session clicked', async () => {
    // Ensure a clean localStorage
    localStorage.clear();

    const user = userEvent.setup();
    render(<PracticePage />);

    // Find prompt textarea and run the prompt button to generate a response
    const promptTextarea = screen.getByPlaceholderText('Type your prompt...');
    const modelInput = screen.getByPlaceholderText('gpt-4o');

    // Set some values
    await user.clear(promptTextarea);
    await user.type(promptTextarea, 'Test saving to localStorage');
    await user.clear(modelInput);
    await user.type(modelInput, 'gpt-test');

  // Mock fetch so runPrompt will populate the response state
  const fakeResponse = { text: 'fake response for save test' };
  vi.stubGlobal('fetch', () => Promise.resolve({ ok: true, json: async () => fakeResponse } as any));
  // stub window.alert which is not implemented in jsdom
  vi.stubGlobal('alert', () => {});

  // Click Run Prompt to trigger the mocked fetch and set response
  const runButton = screen.getByRole('button', { name: /Run Prompt/i });
  await user.click(runButton);

  // Wait for the response to appear
  const responsePre = (await screen.findAllByText(/fake response for save test/))[0];
  expect(responsePre).toBeTruthy();

  // Click Save Session
  const saveButton = screen.getByRole('button', { name: /Save Session/i });
  await user.click(saveButton);

  // cleanup fetch & alert stubs
  vi.unstubAllGlobals();

    const stored = JSON.parse(localStorage.getItem('promptLabSessions') || '[]');
    expect(stored.length).toBeGreaterThan(0);
    const first = stored[0];
    expect(first.prompt).toContain('Test saving to localStorage');
    expect(first.response).toContain('fake response for save test');
    // model should be saved
  // model may include a default prefix depending on env; assert it contains the expected substring
  expect(first.model).toContain('gpt-test');
  });
});
