import '@testing-library/jest-dom';

// Mock window.electron
global.window.electron = {
  getSystemInfo: vi.fn(),
  getAppPath: vi.fn(),
  onSystemUpdate: vi.fn(),
  onModelUpdate: vi.fn(),
};
