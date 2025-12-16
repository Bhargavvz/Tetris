const STORAGE_KEY = 'tetris-web-save';
const STORAGE_VERSION = 1;

export interface HighScore {
  score: number;
  level: number;
  lines: number;
  date: string;
  name: string;
}

export interface GameSettings {
  das: number;
  arr: number;
  softDropSpeed: number;
  musicVolume: number;
  sfxVolume: number;
  theme: string;
  ghostOpacity: number;
  showGrid: boolean;
  particleEffects: boolean;
  screenShake: boolean;
  startLevel: number;
  nextPieceCount: number;
}

export interface SaveData {
  version: number;
  settings: GameSettings;
  highScores: HighScore[];
}

const DEFAULT_SETTINGS: GameSettings = {
  das: 170,
  arr: 50,
  softDropSpeed: 20,
  musicVolume: 0.3,
  sfxVolume: 0.5,
  theme: 'classic',
  ghostOpacity: 0.3,
  showGrid: true,
  particleEffects: true,
  screenShake: true,
  startLevel: 1,
  nextPieceCount: 5,
};

function getDefaultSaveData(): SaveData {
  return {
    version: STORAGE_VERSION,
    settings: { ...DEFAULT_SETTINGS },
    highScores: [],
  };
}

export function loadSaveData(): SaveData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return getDefaultSaveData();

    const data = JSON.parse(saved) as SaveData;
    
    // Version migration if needed
    if (data.version !== STORAGE_VERSION) {
      return getDefaultSaveData();
    }

    return {
      ...getDefaultSaveData(),
      ...data,
      settings: { ...DEFAULT_SETTINGS, ...data.settings },
    };
  } catch (e) {
    console.warn('Failed to load save data:', e);
    return getDefaultSaveData();
  }
}

export function saveSaveData(data: SaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('Failed to save data:', e);
  }
}

export function getHighScores(): HighScore[] {
  return loadSaveData().highScores;
}

export function saveHighScore(score: HighScore): void {
  const data = loadSaveData();
  data.highScores.push(score);
  data.highScores.sort((a, b) => b.score - a.score);
  data.highScores = data.highScores.slice(0, 10); // Keep top 10
  saveSaveData(data);
}

export function getSettings(): GameSettings {
  return loadSaveData().settings;
}

export function saveSettings(settings: Partial<GameSettings>): void {
  const data = loadSaveData();
  data.settings = { ...data.settings, ...settings };
  saveSaveData(data);
}

export function clearAllData(): void {
  localStorage.removeItem(STORAGE_KEY);
}
