import '@testing-library/jest-dom/vitest';

// jsdom does not implement window.matchMedia — provide a minimal mock
// so hooks that read the system color scheme (useTheme) work in tests.
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});