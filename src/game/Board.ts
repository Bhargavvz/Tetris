import { BOARD_CONFIG, TetrominoType, PIECE_COLORS } from './constants';
import { Tetromino } from './Tetromino';

export type CellType = TetrominoType | null;

export class Board {
  width: number;
  height: number;
  bufferRows: number;
  grid: CellType[][];

  constructor() {
    this.width = BOARD_CONFIG.WIDTH;
    this.height = BOARD_CONFIG.HEIGHT;
    this.bufferRows = BOARD_CONFIG.BUFFER_ROWS;
    this.grid = this.createEmptyGrid();
  }

  private createEmptyGrid(): CellType[][] {
    const totalHeight = this.height + this.bufferRows;
    return Array.from({ length: totalHeight }, () =>
      Array.from({ length: this.width }, () => null)
    );
  }

  reset(): void {
    this.grid = this.createEmptyGrid();
  }

  isInBounds(x: number, y: number): boolean {
    return x >= 0 && x < this.width && y < this.height + this.bufferRows;
  }

  isCellEmpty(x: number, y: number): boolean {
    if (!this.isInBounds(x, y)) return false;
    if (y < 0) return true; // Above board is considered empty
    return this.grid[y][x] === null;
  }

  checkCollision(piece: Tetromino): boolean {
    const cells = piece.getCells();
    const totalHeight = this.height + this.bufferRows;
    
    for (const cell of cells) {
      // Check horizontal bounds
      if (cell.x < 0 || cell.x >= this.width) return true;
      
      // Check bottom bound (pieces can't go below the playfield)
      if (cell.y >= totalHeight) return true;
      
      // Check collision with existing blocks (only if within grid)
      if (cell.y >= 0 && cell.y < totalHeight && this.grid[cell.y][cell.x] !== null) {
        return true;
      }
    }
    return false;
  }

  lockPiece(piece: Tetromino): void {
    const cells = piece.getCells();
    for (const cell of cells) {
      if (cell.y >= 0 && cell.y < this.height + this.bufferRows) {
        this.grid[cell.y][cell.x] = piece.type;
      }
    }
  }

  clearLines(): number[] {
    const clearedRows: number[] = [];
    
    for (let row = this.height + this.bufferRows - 1; row >= 0; row--) {
      if (this.isRowFull(row)) {
        clearedRows.push(row);
      }
    }

    // Remove cleared rows and add empty rows at top
    for (const row of clearedRows.sort((a, b) => a - b)) {
      this.grid.splice(row, 1);
      this.grid.unshift(Array.from({ length: this.width }, () => null));
    }

    return clearedRows;
  }

  private isRowFull(row: number): boolean {
    return this.grid[row].every(cell => cell !== null);
  }

  isGameOver(): boolean {
    // Check if any cells in the buffer zone have blocks
    for (let row = 0; row < this.bufferRows; row++) {
      if (this.grid[row].some(cell => cell !== null)) {
        return true;
      }
    }
    return false;
  }

  isPerfectClear(): boolean {
    return this.grid.every(row => row.every(cell => cell === null));
  }

  getVisibleGrid(): CellType[][] {
    return this.grid.slice(this.bufferRows);
  }

  getCellColor(x: number, y: number): { fill: string; light: string; dark: string; glow: string } | null {
    // y is in visible coordinates (0-19), convert to grid coordinates
    const gridY = y + this.bufferRows;
    const cell = this.grid[gridY]?.[x];
    if (cell) {
      return PIECE_COLORS[cell];
    }
    return null;
  }

  getHighestBlock(): number {
    for (let row = 0; row < this.height + this.bufferRows; row++) {
      if (this.grid[row].some(cell => cell !== null)) {
        return row - this.bufferRows;
      }
    }
    return this.height;
  }
}
