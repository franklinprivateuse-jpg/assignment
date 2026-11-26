import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { usePosts } from './usePosts';
import { BACKEND_DOWN_MSG } from '../utils/backend';

describe('usePosts', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches and returns the post list', async () => {
    const posts = [
      { id: 1, date: '2026-01-01', title: 'First', excerpt: 'Excerpt 1' },
      { id: 2, date: '2026-02-01', title: 'Second', excerpt: 'Excerpt 2' },
    ];
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(posts),
    }));

    const { result } = renderHook(() => usePosts());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.posts).toHaveLength(2);
    expect(result.current.posts[0].title).toBe('First');
    expect(result.current.error).toBeNull();
  });

  it('shows the backend-down message on network failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    const { result } = renderHook(() => usePosts());
    await waitFor(() => expect(result.current.error).toBe(BACKEND_DOWN_MSG));
    expect(result.current.posts).toHaveLength(0);
  });

  it('shows a generic error on non-down HTTP failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));

    const { result } = renderHook(() => usePosts());
    await waitFor(() => expect(result.current.error).toBe('Could not load blog posts.'));
  });
});