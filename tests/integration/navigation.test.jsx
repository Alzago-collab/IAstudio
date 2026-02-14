import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../src/renderer/App';

describe('Navigation', () => {
  it('should render Dashboard on root path', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('should render Agents page on /agents', () => {
    render(
      <MemoryRouter initialEntries={['/agents']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByText('Mes Agents')).toBeInTheDocument();
  });

  it('should render Teams page on /teams', () => {
    render(
      <MemoryRouter initialEntries={['/teams']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByText('Mes Équipes')).toBeInTheDocument();
  });

  it('should render Models page on /models', () => {
    render(
      <MemoryRouter initialEntries={['/models']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByText('Gestionnaire de Modèles')).toBeInTheDocument();
  });

  it('should render NotFound on invalid path', () => {
    render(
      <MemoryRouter initialEntries={['/invalid-path']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByText('404')).toBeInTheDocument();
  });
});
