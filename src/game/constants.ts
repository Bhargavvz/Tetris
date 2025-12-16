// Board Configuration
export const BOARD_CONFIG = {
  WIDTH: 10,
  HEIGHT: 20,
  BUFFER_ROWS: 4,
  CELL_SIZE: 30,
  SPAWN_POSITION: { x: 3, y: 2 },  // Spawn in buffer zone (y includes buffer)
};

// Tetromino Types
export enum TetrominoType {
  I = 'I',
  O = 'O',
  T = 'T',
  S = 'S',
  Z = 'Z',
  J = 'J',
  L = 'L',
}

// Rotation States
export enum RotationState {
  SPAWN = 0,
  RIGHT = 1,
  TWO = 2,
  LEFT = 3,
}

// Piece Colors
export const PIECE_COLORS: Record<TetrominoType, { fill: string; light: string; dark: string; glow: string }> = {
  [TetrominoType.I]: { fill: '#00F5FF', light: '#66FFFF', dark: '#00B8B8', glow: 'rgba(0, 245, 255, 0.5)' },
  [TetrominoType.O]: { fill: '#FFE135', light: '#FFF066', dark: '#CCB300', glow: 'rgba(255, 225, 53, 0.5)' },
  [TetrominoType.T]: { fill: '#BF40BF', light: '#D966D9', dark: '#8C2E8C', glow: 'rgba(191, 64, 191, 0.5)' },
  [TetrominoType.S]: { fill: '#32CD32', light: '#66E066', dark: '#269926', glow: 'rgba(50, 205, 50, 0.5)' },
  [TetrominoType.Z]: { fill: '#FF4444', light: '#FF7777', dark: '#CC3333', glow: 'rgba(255, 68, 68, 0.5)' },
  [TetrominoType.J]: { fill: '#4169E1', light: '#7799FF', dark: '#3050B0', glow: 'rgba(65, 105, 225, 0.5)' },
  [TetrominoType.L]: { fill: '#FF8C00', light: '#FFB347', dark: '#CC7000', glow: 'rgba(255, 140, 0, 0.5)' },
};

// Tetromino Shapes (4 rotation states each)
export const TETROMINO_SHAPES: Record<TetrominoType, number[][][]> = {
  [TetrominoType.I]: [
    [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0]],
    [[0, 0, 0, 0], [0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0]],
    [[0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0]],
  ],
  [TetrominoType.O]: [
    [[1, 1], [1, 1]],
    [[1, 1], [1, 1]],
    [[1, 1], [1, 1]],
    [[1, 1], [1, 1]],
  ],
  [TetrominoType.T]: [
    [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
    [[0, 1, 0], [0, 1, 1], [0, 1, 0]],
    [[0, 0, 0], [1, 1, 1], [0, 1, 0]],
    [[0, 1, 0], [1, 1, 0], [0, 1, 0]],
  ],
  [TetrominoType.S]: [
    [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
    [[0, 1, 0], [0, 1, 1], [0, 0, 1]],
    [[0, 0, 0], [0, 1, 1], [1, 1, 0]],
    [[1, 0, 0], [1, 1, 0], [0, 1, 0]],
  ],
  [TetrominoType.Z]: [
    [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
    [[0, 0, 1], [0, 1, 1], [0, 1, 0]],
    [[0, 0, 0], [1, 1, 0], [0, 1, 1]],
    [[0, 1, 0], [1, 1, 0], [1, 0, 0]],
  ],
  [TetrominoType.J]: [
    [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
    [[0, 1, 1], [0, 1, 0], [0, 1, 0]],
    [[0, 0, 0], [1, 1, 1], [0, 0, 1]],
    [[0, 1, 0], [0, 1, 0], [1, 1, 0]],
  ],
  [TetrominoType.L]: [
    [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
    [[0, 1, 0], [0, 1, 0], [0, 1, 1]],
    [[0, 0, 0], [1, 1, 1], [1, 0, 0]],
    [[1, 1, 0], [0, 1, 0], [0, 1, 0]],
  ],
};

// Wall Kick Data for J, L, S, T, Z pieces
export const JLSTZ_KICKS: Record<string, [number, number][]> = {
  '0->1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '1->0': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '1->2': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '2->1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '2->3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
  '3->2': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '3->0': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '0->3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
};

// Wall Kick Data for I piece
export const I_KICKS: Record<string, [number, number][]> = {
  '0->1': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '1->0': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  '1->2': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
  '2->1': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  '2->3': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  '3->2': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '3->0': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  '0->3': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
};

// Gravity Table (frames per cell drop)
export const GRAVITY_TABLE = [
  48, 43, 38, 33, 28, 23, 18, 13, 8, 6,  // Levels 0-9
  5, 5, 5, 4, 4, 4, 3, 3, 3, 2,          // Levels 10-19
  2, 2, 2, 2, 2, 2, 2, 2, 2, 1           // Levels 20-29
];

// Lock Delay Configuration
export const LOCK_CONFIG = {
  DELAY_MS: 500,
  MOVE_RESET_LIMIT: 15,
};

// DAS Configuration
export const DAS_CONFIG = {
  DELAY_MS: 170,
  ARR_MS: 50,
  SOFT_DROP_FACTOR: 20,
};

// Scoring
export const LINE_CLEAR_SCORES: Record<number, number> = {
  1: 100,
  2: 300,
  3: 500,
  4: 800,
};

// Key Bindings
export const DEFAULT_KEY_BINDINGS = {
  moveLeft: ['ArrowLeft', 'KeyA'],
  moveRight: ['ArrowRight', 'KeyD'],
  softDrop: ['ArrowDown', 'KeyS'],
  hardDrop: ['Space'],
  rotateCW: ['ArrowUp', 'KeyW', 'KeyX'],
  rotateCCW: ['KeyZ', 'ControlLeft'],
  hold: ['KeyC', 'ShiftLeft'],
  pause: ['Escape', 'KeyP'],
  restart: ['KeyR'],
};

// Game States
export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAME_OVER = 'GAME_OVER',
}

// All piece types
export const ALL_PIECES = Object.values(TetrominoType);
