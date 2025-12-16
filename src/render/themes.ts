export interface Theme {
  name: string;
  background: string;
  grid: string;
  gridLine: string;
  border: string;
  text: string;
  textSecondary: string;
  panelBg: string;
  ghost: string;
}

export const THEMES: Record<string, Theme> = {
  classic: {
    name: 'Classic',
    background: '#1a1a2e',
    grid: '#16213e',
    gridLine: 'rgba(255, 255, 255, 0.05)',
    border: '#0f3460',
    text: '#ffffff',
    textSecondary: '#888888',
    panelBg: 'rgba(22, 33, 62, 0.9)',
    ghost: 'rgba(255, 255, 255, 0.2)',
  },
  neon: {
    name: 'Neon',
    background: '#0d0d0d',
    grid: '#1a1a1a',
    gridLine: 'rgba(255, 0, 255, 0.1)',
    border: '#ff00ff',
    text: '#00ffff',
    textSecondary: '#ff00ff',
    panelBg: 'rgba(20, 0, 40, 0.9)',
    ghost: 'rgba(255, 0, 255, 0.3)',
  },
  retro: {
    name: 'Retro',
    background: '#306230',
    grid: '#0f380f',
    gridLine: 'rgba(155, 188, 15, 0.2)',
    border: '#9bbc0f',
    text: '#9bbc0f',
    textSecondary: '#8bac0f',
    panelBg: 'rgba(15, 56, 15, 0.9)',
    ghost: 'rgba(155, 188, 15, 0.3)',
  },
  midnight: {
    name: 'Midnight',
    background: '#0f0f23',
    grid: '#1a1a3e',
    gridLine: 'rgba(100, 100, 255, 0.1)',
    border: '#4444aa',
    text: '#ccccff',
    textSecondary: '#6666aa',
    panelBg: 'rgba(15, 15, 35, 0.95)',
    ghost: 'rgba(100, 100, 255, 0.25)',
  },
};

export const DEFAULT_THEME = 'classic';
