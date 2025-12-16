import { Board } from '../game/Board';
import { Tetromino, Position } from '../game/Tetromino';
import { GameStats } from '../game/ScoreManager';
import { TetrominoType, BOARD_CONFIG, PIECE_COLORS, TETROMINO_SHAPES } from '../game/constants';
import { THEMES, Theme, DEFAULT_THEME } from './themes';

export class Renderer {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  
  private _board: Board;
  private cellSize: number = 30;
  private theme: Theme;
  
  // Layout (public for particle effects positioning)
  boardOffsetX: number = 0;
  boardOffsetY: number = 0;
  private previewOffsetX: number = 0;
  private holdOffsetX: number = 0;
  private statsOffsetX: number = 0;
  
  // Screen shake
  private shakeIntensity: number = 0;
  private shakeDuration: number = 0;
  private shakeTimer: number = 0;

  constructor(canvas: HTMLCanvasElement, board: Board) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this._board = board;
    this.theme = THEMES[DEFAULT_THEME];
    
    this.calculateLayout();
    this.setupCanvas();
    
    window.addEventListener('resize', () => {
      this.calculateLayout();
      this.setupCanvas();
    });
  }

  private calculateLayout(): void {
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    
    // Calculate optimal cell size
    const maxBoardWidth = viewportWidth * 0.35;
    const maxBoardHeight = viewportHeight * 0.9;
    
    const cellFromWidth = maxBoardWidth / BOARD_CONFIG.WIDTH;
    const cellFromHeight = maxBoardHeight / BOARD_CONFIG.HEIGHT;
    
    this.cellSize = Math.floor(Math.min(cellFromWidth, cellFromHeight, 35));
    
    // Calculate board dimensions
    const boardWidth = BOARD_CONFIG.WIDTH * this.cellSize;
    const boardHeight = BOARD_CONFIG.HEIGHT * this.cellSize;
    
    // Center board horizontally
    this.boardOffsetX = (viewportWidth - boardWidth) / 2;
    this.boardOffsetY = (viewportHeight - boardHeight) / 2;
    
    // Side panel positions
    const panelWidth = this.cellSize * 5;
    this.holdOffsetX = this.boardOffsetX - panelWidth - 30;
    this.statsOffsetX = this.holdOffsetX;
    this.previewOffsetX = this.boardOffsetX + boardWidth + 30;
  }

  private setupCanvas(): void {
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;
    this.canvas.style.width = `${window.innerWidth}px`;
    this.canvas.style.height = `${window.innerHeight}px`;
    this.ctx.scale(dpr, dpr);
  }

  setTheme(themeName: string): void {
    if (THEMES[themeName]) {
      this.theme = THEMES[themeName];
    }
  }

  getCellSize(): number {
    return this.cellSize;
  }

  clear(): void {
    this.ctx.fillStyle = this.theme.background;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawGrid(): void {
    const ctx = this.ctx;
    const offsetX = this.boardOffsetX + this.getShakeOffset();
    const offsetY = this.boardOffsetY;
    
    // Draw background
    ctx.fillStyle = this.theme.grid;
    ctx.fillRect(offsetX, offsetY, BOARD_CONFIG.WIDTH * this.cellSize, BOARD_CONFIG.HEIGHT * this.cellSize);
    
    // Draw grid lines
    ctx.strokeStyle = this.theme.gridLine;
    ctx.lineWidth = 1;
    
    for (let x = 0; x <= BOARD_CONFIG.WIDTH; x++) {
      ctx.beginPath();
      ctx.moveTo(offsetX + x * this.cellSize, offsetY);
      ctx.lineTo(offsetX + x * this.cellSize, offsetY + BOARD_CONFIG.HEIGHT * this.cellSize);
      ctx.stroke();
    }
    
    for (let y = 0; y <= BOARD_CONFIG.HEIGHT; y++) {
      ctx.beginPath();
      ctx.moveTo(offsetX, offsetY + y * this.cellSize);
      ctx.lineTo(offsetX + BOARD_CONFIG.WIDTH * this.cellSize, offsetY + y * this.cellSize);
      ctx.stroke();
    }
    
    // Draw border
    ctx.strokeStyle = this.theme.border;
    ctx.lineWidth = 3;
    ctx.strokeRect(offsetX - 2, offsetY - 2, BOARD_CONFIG.WIDTH * this.cellSize + 4, BOARD_CONFIG.HEIGHT * this.cellSize + 4);
  }

  drawBoard(board: Board): void {
    const offsetX = this.boardOffsetX + this.getShakeOffset();
    const offsetY = this.boardOffsetY;
    
    for (let y = 0; y < BOARD_CONFIG.HEIGHT; y++) {
      for (let x = 0; x < BOARD_CONFIG.WIDTH; x++) {
        const color = board.getCellColor(x, y);
        if (color) {
          this.drawBlock(
            offsetX + x * this.cellSize,
            offsetY + y * this.cellSize,
            this.cellSize,
            color
          );
        }
      }
    }
  }

  drawPiece(piece: Tetromino): void {
    const offsetX = this.boardOffsetX + this.getShakeOffset();
    const offsetY = this.boardOffsetY;
    const color = piece.getColor();
    const bufferRows = BOARD_CONFIG.BUFFER_ROWS;
    
    for (const cell of piece.getCells()) {
      // Convert grid Y to visible Y (subtract buffer rows)
      const visibleY = cell.y - bufferRows;
      if (visibleY >= 0 && visibleY < BOARD_CONFIG.HEIGHT) {
        this.drawBlock(
          offsetX + cell.x * this.cellSize,
          offsetY + visibleY * this.cellSize,
          this.cellSize,
          color
        );
      }
    }
  }

  drawGhostPiece(piece: Tetromino, ghostPos: Position): void {
    const offsetX = this.boardOffsetX + this.getShakeOffset();
    const offsetY = this.boardOffsetY;
    const color = piece.getColor();
    const shape = piece.getShape();
    const bufferRows = BOARD_CONFIG.BUFFER_ROWS;
    
    this.ctx.globalAlpha = 0.3;
    
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          const gridY = ghostPos.y + row;
          const visibleY = gridY - bufferRows;
          if (visibleY >= 0 && visibleY < BOARD_CONFIG.HEIGHT) {
            this.drawBlock(
              offsetX + (ghostPos.x + col) * this.cellSize,
              offsetY + visibleY * this.cellSize,
              this.cellSize,
              { ...color, fill: this.theme.ghost }
            );
          }
        }
      }
    }
    
    this.ctx.globalAlpha = 1;
  }

  private drawBlock(
    x: number,
    y: number,
    size: number,
    color: { fill: string; light: string; dark: string; glow: string }
  ): void {
    const ctx = this.ctx;
    const padding = 1;
    const innerSize = size - padding * 2;
    
    // Glow effect
    ctx.shadowColor = color.glow;
    ctx.shadowBlur = 8;
    
    // Main fill
    ctx.fillStyle = color.fill;
    ctx.fillRect(x + padding, y + padding, innerSize, innerSize);
    
    ctx.shadowBlur = 0;
    
    // 3D effect - light edge (top and left)
    ctx.fillStyle = color.light;
    ctx.fillRect(x + padding, y + padding, innerSize, 3);
    ctx.fillRect(x + padding, y + padding, 3, innerSize);
    
    // 3D effect - dark edge (bottom and right)
    ctx.fillStyle = color.dark;
    ctx.fillRect(x + padding, y + size - padding - 3, innerSize, 3);
    ctx.fillRect(x + size - padding - 3, y + padding, 3, innerSize);
    
    // Inner highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(x + padding + 4, y + padding + 4, innerSize - 12, innerSize - 12);
  }

  drawLineClearAnimation(rows: number[], progress: number): void {
    const offsetX = this.boardOffsetX + this.getShakeOffset();
    const offsetY = this.boardOffsetY;
    
    const alpha = 1 - progress;
    const flash = Math.sin(progress * Math.PI * 4) * 0.5 + 0.5;
    
    this.ctx.globalAlpha = alpha;
    
    for (const row of rows) {
      const visibleRow = row - BOARD_CONFIG.BUFFER_ROWS;
      
      // Only draw animation for visible rows
      if (visibleRow >= 0 && visibleRow < BOARD_CONFIG.HEIGHT) {
        // Flash effect
        this.ctx.fillStyle = `rgba(255, 255, 255, ${flash})`;
        this.ctx.fillRect(
          offsetX,
          offsetY + visibleRow * this.cellSize,
          BOARD_CONFIG.WIDTH * this.cellSize,
          this.cellSize
        );
      }
    }
    
    this.ctx.globalAlpha = 1;
  }

  drawNextPieces(pieces: TetrominoType[]): void {
    const ctx = this.ctx;
    const offsetX = this.previewOffsetX;
    const startY = this.boardOffsetY;
    const previewSize = this.cellSize * 0.7;
    
    // Panel background
    ctx.fillStyle = this.theme.panelBg;
    ctx.fillRect(offsetX - 10, startY - 10, previewSize * 5 + 20, pieces.length * previewSize * 3 + 50);
    
    // Title
    ctx.fillStyle = this.theme.text;
    ctx.font = `bold ${Math.max(12, this.cellSize * 0.4)}px "Press Start 2P", monospace`;
    ctx.fillText('NEXT', offsetX, startY + 15);
    
    // Draw each preview piece
    pieces.forEach((type, index) => {
      const y = startY + 40 + index * previewSize * 3;
      this.drawPreviewPiece(type, offsetX, y, previewSize);
    });
  }

  drawHoldPiece(type: TetrominoType | null, canHold: boolean): void {
    const ctx = this.ctx;
    const offsetX = this.holdOffsetX;
    const startY = this.boardOffsetY;
    const previewSize = this.cellSize * 0.7;
    
    // Panel background
    ctx.fillStyle = this.theme.panelBg;
    ctx.fillRect(offsetX - 10, startY - 10, previewSize * 5 + 20, previewSize * 4 + 30);
    
    // Title
    ctx.fillStyle = canHold ? this.theme.text : this.theme.textSecondary;
    ctx.font = `bold ${Math.max(12, this.cellSize * 0.4)}px "Press Start 2P", monospace`;
    ctx.fillText('HOLD', offsetX, startY + 15);
    
    if (type) {
      ctx.globalAlpha = canHold ? 1 : 0.4;
      this.drawPreviewPiece(type, offsetX, startY + 40, previewSize);
      ctx.globalAlpha = 1;
    }
  }

  private drawPreviewPiece(type: TetrominoType, x: number, y: number, size: number): void {
    const shape = TETROMINO_SHAPES[type][0];
    const color = PIECE_COLORS[type];
    
    // Center the piece in the preview area
    const pieceWidth = shape[0].length;
    const pieceHeight = shape.length;
    const centerOffsetX = (4 - pieceWidth) * size / 2;
    const centerOffsetY = (4 - pieceHeight) * size / 2;
    
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          this.drawBlock(
            x + centerOffsetX + col * size,
            y + centerOffsetY + row * size,
            size,
            color
          );
        }
      }
    }
  }

  drawStats(stats: GameStats): void {
    const ctx = this.ctx;
    const offsetX = this.statsOffsetX;
    const startY = this.boardOffsetY + this.cellSize * 6;
    const lineHeight = Math.max(24, this.cellSize * 0.9);
    
    // Panel background
    ctx.fillStyle = this.theme.panelBg;
    ctx.fillRect(offsetX - 10, startY - 10, this.cellSize * 4.5, lineHeight * 8 + 20);
    
    ctx.font = `bold ${Math.max(10, this.cellSize * 0.35)}px "Press Start 2P", monospace`;
    
    const drawStat = (label: string, value: string, yOffset: number) => {
      ctx.fillStyle = this.theme.textSecondary;
      ctx.fillText(label, offsetX, startY + yOffset);
      ctx.fillStyle = this.theme.text;
      ctx.fillText(value, offsetX, startY + yOffset + lineHeight * 0.6);
    };
    
    drawStat('SCORE', stats.score.toLocaleString(), 0);
    drawStat('LEVEL', stats.level.toString(), lineHeight * 2);
    drawStat('LINES', stats.lines.toString(), lineHeight * 4);
    
    // Time
    const minutes = Math.floor(stats.time / 60000);
    const seconds = Math.floor((stats.time % 60000) / 1000);
    const timeStr = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    drawStat('TIME', timeStr, lineHeight * 6);
  }

  screenShake(intensity: number, duration: number): void {
    this.shakeIntensity = intensity;
    this.shakeDuration = duration;
    this.shakeTimer = 0;
    
    const animate = (_timestamp: number) => {
      this.shakeTimer += 16;
      if (this.shakeTimer < this.shakeDuration) {
        requestAnimationFrame(animate);
      } else {
        this.shakeIntensity = 0;
      }
    };
    
    requestAnimationFrame(animate);
  }

  private getShakeOffset(): number {
    if (this.shakeIntensity === 0) return 0;
    
    const progress = this.shakeTimer / this.shakeDuration;
    const decay = 1 - progress;
    
    return (Math.random() - 0.5) * this.shakeIntensity * decay * 2;
  }
}
