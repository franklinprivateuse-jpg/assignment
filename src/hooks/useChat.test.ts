import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useChat } from './useChat';
import { BACKEND_DOWN_MSG } from '../utils/backend';

describe('useChat', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('loads chat history from the backend on mount', async () => {
    const history = [{ id: 1, text: 'Hello!', sender: 'bot' }];
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(history),
    }));

    const { result } = renderHook(() => useChat());
    await waitFor(() => expect(result.current.messages).toHaveLength(1));
    expect(result.current.error).toBeNull();
  });

  it('shows the backend-down message on network failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    const { result } = renderHook(() => useChat());
    await waitFor(() => expect(result.current.error).toBe(BACKEND_DOWN_MSG));
  });

  it('sends a message and appends both user and bot messages', async () => {
    vi.stubGlobal('fetch', vi.fn()
      // 1st call: initial history load (empty)
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve([]) })
      // 2nd call: POST sendMessage response
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          userMessage: { id: 1, text: 'Hi', sender: 'user' },
          botMessage: { id: 2, text: 'Hello!', sender: 'bot' },
        }),
      }));

    const { result } = renderHook(() => useChat());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.sendMessage('Hi');
    });

    expect(result.current.messages).toHaveLength(2);
    expect(result.current.messages[0].sender).toBe('user');
    expect(result.current.messages[1].sender).toBe('bot');
    expect(result.current.error).toBeNull();
  });

  it('clears messages after clearMessages', async () => {
    vi.stubGlobal('fetch', vi.fn()
      // 1st call: initial history load (one message)
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve([{ id: 1, text: 'Hello!', sender: 'bot' }]),
      })
      // 2nd call: DELETE clearMessages
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(undefined) }));

    const { result } = renderHook(() => useChat());
    await waitFor(() => expect(result.current.messages).toHaveLength(1));

    await act(async () => {
      await result.current.clearMessages();
    });

    expect(result.current.messages).toHaveLength(0);
    expect(result.current.error).toBeNull();
  });
});