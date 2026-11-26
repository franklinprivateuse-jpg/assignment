import { describe, it, expect } from 'vitest';
import { isBackendDown, BACKEND_DOWN_MSG, API_BASE } from './backend';

describe('isBackendDown', () => {
  it('returns true for TypeError (network failure)', () => {
    expect(isBackendDown(new TypeError('Failed to fetch'))).toBe(true);
  });

  it('returns true for HTTP 404 errors', () => {
    expect(isBackendDown(new Error('HTTP 404'))).toBe(true);
  });

  it('returns true for HTTP 502 errors', () => {
    expect(isBackendDown(new Error('HTTP 502'))).toBe(true);
  });

  it('returns false for other HTTP errors (e.g. 500)', () => {
    expect(isBackendDown(new Error('HTTP 500'))).toBe(false);
  });

  it('returns false for generic errors', () => {
    expect(isBackendDown(new Error('Something else'))).toBe(false);
  });

  it('returns false for non-Error values', () => {
    expect(isBackendDown('string')).toBe(false);
  });
});

describe('constants', () => {
  it('API_BASE is a valid http(s) URL', () => {
    expect(API_BASE).toMatch(/^https?:\/\//);
  });

  it('BACKEND_DOWN_MSG mentions the backend', () => {
    expect(BACKEND_DOWN_MSG.toLowerCase()).toContain('backend');
  });
});