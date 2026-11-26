import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { usePost } from './usePost';

describe('usePost', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches a single post by id', async () => {
    const post = {
      id: 1, date: '2026-01-01', title: 'First', excerpt: 'Ex', content: 'Full body',
    };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(post),
    }));

    const { result } = renderHook(() => usePost('1'));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.post?.title).toBe('First');
    expect(result.current.post?.content).toBe('Full body');
    expect(result.current.error).toBeNull();
  });

  it('does not fetch when id is undefined', () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const { result } = renderHook(() => usePost(undefined));
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(result.current.post).toBeNull();
    expect(result.current.loading).toBe(false);
  });

  it('sets a generic error on HTTP failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));

    const { result } = renderHook(() => usePost('1'));
    await waitFor(() => expect(result.current.error).toBe('Could not load this post.'));
    expect(result.current.post).toBeNull();
  });
});