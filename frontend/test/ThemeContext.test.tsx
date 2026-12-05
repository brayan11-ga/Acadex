// Ruta: frontend/test/ThemeContext.test.tsx
import { afterEach, describe, expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '../src/contexts/ThemeContext';
import { useTheme } from '../src/contexts/useTheme';

const STORAGE_KEY = 'acadex_dark_mode';

function ThemeProbe() {
  const { isDarkMode, toggleTheme } = useTheme();
  return (
    <button type="button" onClick={toggleTheme}>
      {isDarkMode ? 'oscuro' : 'claro'}
    </button>
  );
}

function mountTheme() {
  return render(
    <ThemeProvider>
      <ThemeProbe />
    </ThemeProvider>,
  );
}

afterEach(() => {
  localStorage.removeItem(STORAGE_KEY);
  document.documentElement.classList.remove('light-mode');
});

describe('ThemeProvider', () => {
  test('sin valor guardado arranca en oscuro y no aplica light-mode', () => {
    mountTheme();

    expect(screen.getByRole('button', { name: 'oscuro' })).toBeInTheDocument();
    expect(document.documentElement).not.toHaveClass('light-mode');
  });

  test('con un valor inválido guardado arranca en oscuro', () => {
    localStorage.setItem(STORAGE_KEY, 'valor-invalido');

    mountTheme();

    expect(screen.getByRole('button', { name: 'oscuro' })).toBeInTheDocument();
    expect(document.documentElement).not.toHaveClass('light-mode');
  });

  test('alternar agrega y quita la clase y guarda el valor en localStorage', async () => {
    const user = userEvent.setup();
    mountTheme();

    await user.click(screen.getByRole('button', { name: 'oscuro' }));
    expect(screen.getByRole('button', { name: 'claro' })).toBeInTheDocument();
    expect(document.documentElement).toHaveClass('light-mode');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('false');

    await user.click(screen.getByRole('button', { name: 'claro' }));
    expect(screen.getByRole('button', { name: 'oscuro' })).toBeInTheDocument();
    expect(document.documentElement).not.toHaveClass('light-mode');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('true');
  });

  test('con un valor claro guardado arranca en claro', () => {
    localStorage.setItem(STORAGE_KEY, 'false');

    mountTheme();

    expect(screen.getByRole('button', { name: 'claro' })).toBeInTheDocument();
    expect(document.documentElement).toHaveClass('light-mode');
  });
});
