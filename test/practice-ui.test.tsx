/* @vitest-environment jsdom */
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PracticePage from '../app/practice/page';

describe('Practice UI interactions', () => {
  it('fills prompt when clicking a preset', async () => {
    render(<PracticePage />);
    const user = userEvent.setup();

    const presetButton = screen.getByRole('button', { name: /Improve clarity/i });
    await user.click(presetButton);

    const textarea = screen.getByPlaceholderText('Type your prompt...') as HTMLTextAreaElement;
    expect(textarea.value).toContain('Rewrite this prompt');
  });

  it('copies response to clipboard when clicking Copy Response', async () => {
    // stub clipboard
    const writeText = vi.fn();
    const originalWrite = (globalThis as any).navigator?.clipboard?.writeText;
    // @ts-ignore
    if ((globalThis as any).navigator?.clipboard) {
      (globalThis as any).navigator.clipboard.writeText = writeText;
    } else {
      // create navigator.clipboard if missing
      // @ts-ignore
      (globalThis as any).navigator = { clipboard: { writeText } };
    }
    vi.stubGlobal('alert', () => {});

    render(<PracticePage />);
    const user = userEvent.setup();

    // mock fetch so runPrompt will set response
    const fakeResponse = { text: 'copy-this-response' };
    // @ts-ignore
    vi.stubGlobal('fetch', () => Promise.resolve({ ok: true, json: async () => fakeResponse }));

  const runButtons = await screen.findAllByRole('button', { name: /Run Prompt/i });
  const runButton = runButtons[0];
  await user.click(runButton);

    // wait for the response text to appear
  const response = await screen.findByText(/copy-this-response/);
  expect(response).toBeTruthy();

  // Find the copy button within the same section as the response to avoid issues
  const section = response.closest('section');
  expect(section).toBeTruthy();
  const copyButton = within(section as HTMLElement).getByRole('button', { name: /Copy Response/i });
  await user.click(copyButton);

  expect(writeText).toHaveBeenCalledWith('copy-this-response');

    // restore original clipboard
    if ((globalThis as any).navigator?.clipboard && originalWrite) {
      (globalThis as any).navigator.clipboard.writeText = originalWrite;
    }
    vi.unstubAllGlobals();
  });
});
