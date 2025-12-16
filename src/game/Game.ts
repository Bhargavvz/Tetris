import { Board } from './Board';
import { Tetromino } from './Tetromino';
import { InputHandler } from './InputHandler';
import { ScoreManager } from './ScoreManager';
import { AudioManager } from './AudioManager';
import { 
  TetrominoType, 
  ALL_PIECES, 
  GRAVITY_TABLE, 
  LOCK_CONFIG,
  GameState,
  BOARD_CONFIG 
} from './constants';
import { Renderer } from '../render/Renderer';
import { ParticleSystem } from '../render/ParticleSystem';
import { saveHighScore, getHighScores, HighScore } from '../utils/storage';

export class Game {
  // Core components
  board: Board;
  renderer: Renderer;
  inputHandler: InputHandler;
  scoreManager: ScoreManager;
  audioManager: AudioManager;
  particleSystem: ParticleSystem;

  // Game state
  state: GameState = GameState.MENU;
  currentPiece: Tetromino | null = null;
  holdPiece: TetrominoType | null = null;
  canHold: boolean = true;
  nextPieces: TetrominoType[] = [];
  
  // Piece bag
  private bag: TetrominoType[] = [];
  
  // Timing
  private lastTime: number = 0;
  private dropTimer: number = 0;
  private lockTimer: number = 0;
  private lockMoves: number = 0;
  private isLocking: boolean = false;
  
  // Animation state
  private clearingLines: number[] = [];
  private clearAnimationTimer: number = 0;
  private readonly clearAnimationDuration: number = 300;
  
  // Settings
  private screenShakeEnabled: boolean = true;
  private ghostEnabled: boolean = true;
  
  // Callbacks
  onStateChange?: (state: GameState) => void;
  onScoreChange?: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.board = new Board();
    this.renderer = new Renderer(canvas, this.board);
    this.inputHandler = new InputHandler();
    this.scoreManager = new ScoreManager();
    this.audioManager = new AudioManager();
    this.particleSystem = new ParticleSystem();

    this.setupInput();
    this.fillNextPieces();
  }

  private setupInput(): void {
    this.inputHandler.onAction('moveLeft', () => this.movePiece(-1, 0));
    this.inputHandler.onAction('moveRight', () => this.movePiece(1, 0));
    this.inputHandler.onAction('softDrop', () => this.softDrop());
    this.inputHandler.onAction('hardDrop', () => this.hardDrop());
    this.inputHandler.onAction('rotateCW', () => this.rotatePiece(1));
    this.inputHandler.onAction('rotateCCW', () => this.rotatePiece(-1));
    this.inputHandler.onAction('hold', () => this.hold());
    this.inputHandler.onAction('pause', () => this.togglePause());
    this.inputHandler.onAction('restart', () => {
      if (this.state === GameState.GAME_OVER) {
        this.start();
      }
    });

    // Set up repeat actions
    this.inputHandler.onRepeat('moveLeft', () => this.movePiece(-1, 0));
    this.inputHandler.onRepeat('moveRight', () => this.movePiece(1, 0));
    this.inputHandler.onRepeat('softDrop', () => this.softDrop());
  }

  private fillNextPieces(): void {
    while (this.nextPieces.length < 6) {
      this.nextPieces.push(this.getNextFromBag());
    }
  }

  private getNextFromBag(): TetrominoType {
    if (this.bag.length === 0) {
      this.bag = this.shuffleArray([...ALL_PIECES]);
    }
    return this.bag.pop()!;
  }

  private shuffleArray<T>(array: T[]): T[] {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  start(startLevel: number = 1): void {
    this.board.reset();
    this.scoreManager.reset();
    this.scoreManager.setStartLevel(startLevel);
    
    this.holdPiece = null;
    this.canHold = true;
    this.bag = [];
    this.nextPieces = [];
    this.fillNextPieces();
    
    this.clearingLines = [];
    this.dropTimer = 0;
    this.lockTimer = 0;
    this.lockMoves = 0;
    this.isLocking = false;

    this.spawnPiece();
    this.state = GameState.PLAYING;
    this.onStateChange?.(this.state);
    
    this.audioManager.resume();
    this.lastTime = performance.now();
    requestAnimationFrame(this.gameLoop.bind(this));
  }

  private spawnPiece(): boolean {
    const type = this.nextPieces.shift()!;
    this.fillNextPieces();
    
    this.currentPiece = new Tetromino(type);
    this.canHold = true;
    this.lockTimer = 0;
    this.lockMoves = 0;
    this.isLocking = false;
    
    this.scoreManager.addPiece();
    
    // Check if spawn position is blocked
    if (this.board.checkCollision(this.currentPiece)) {
      this.gameOver();
      return false;
    }
    
    return true;
  }

  private movePiece(dx: number, dy: number): boolean {
    if (this.state !== GameState.PLAYING || !this.currentPiece) return false;
    if (this.clearingLines.length > 0) return false;

    const moved = this.currentPiece.move(dx, dy, this.board);
    
    if (moved) {
      this.audioManager.play('move');
      
      if (this.isLocking && this.lockMoves < LOCK_CONFIG.MOVE_RESET_LIMIT) {
        this.lockTimer = 0;
        this.lockMoves++;
      }
      
      // Check if piece is still on ground
      const testPiece = this.currentPiece.clone();
      testPiece.position.y++;
      this.isLocking = this.board.checkCollision(testPiece);
    }
    
    return moved;
  }

  private softDrop(): void {
    if (this.state !== GameState.PLAYING || !this.currentPiece) return;
    if (this.clearingLines.length > 0) return;

    if (this.movePiece(0, 1)) {
      this.scoreManager.addSoftDrop(1);
      this.dropTimer = 0;
    }
  }

  private hardDrop(): void {
    if (this.state !== GameState.PLAYING || !this.currentPiece) return;
    if (this.clearingLines.length > 0) return;

    let dropDistance = 0;
    while (this.currentPiece.move(0, 1, this.board)) {
      dropDistance++;
    }
    
    this.scoreManager.addHardDrop(dropDistance);
    this.audioManager.play('hardDrop');
    
    // Save piece info before locking (lockPiece sets currentPiece to null)
    const pos = { ...this.currentPiece.position };
    const pieceColor = this.currentPiece.getColor().fill;
    
    // Add particles at landing position (convert to visible coordinates)
    const visibleY = pos.y - BOARD_CONFIG.BUFFER_ROWS;
    this.particleSystem.emitHardDrop(
      (pos.x + 1) * this.renderer.getCellSize() + this.renderer.boardOffsetX,
      (visibleY + 2) * this.renderer.getCellSize() + this.renderer.boardOffsetY,
      pieceColor
    );
    
    // Trigger screen shake (if enabled)
    if (this.screenShakeEnabled) {
      this.renderer.screenShake(5, 100);
    }
    
    this.lockPiece();
  }

  private rotatePiece(direction: 1 | -1): void {
    if (this.state !== GameState.PLAYING || !this.currentPiece) return;
    if (this.clearingLines.length > 0) return;

    const rotated = this.currentPiece.rotate(direction, this.board);
    
    if (rotated) {
      this.audioManager.play('rotate');
      
      if (this.isLocking && this.lockMoves < LOCK_CONFIG.MOVE_RESET_LIMIT) {
        this.lockTimer = 0;
        this.lockMoves++;
      }
    }
  }

  private hold(): void {
    if (this.state !== GameState.PLAYING || !this.currentPiece || !this.canHold) return;
    if (this.clearingLines.length > 0) return;

    this.audioManager.play('hold');
    
    const currentType = this.currentPiece.type;
    
    if (this.holdPiece) {
      this.currentPiece = new Tetromino(this.holdPiece);
    } else {
      this.spawnPiece();
    }
    
    this.holdPiece = currentType;
    this.canHold = false;
    this.lockTimer = 0;
    this.lockMoves = 0;
    this.isLocking = false;
  }

  private lockPiece(): void {
    if (!this.currentPiece) return;

    this.board.lockPiece(this.currentPiece);
    
    // Clear current piece immediately to prevent further input
    const lockedPieceColor = this.currentPiece.getColor().fill;
    this.currentPiece = null;
    this.isLocking = false;
    
    // Check for line clears
    const clearedRows = this.board.clearLines();
    
    if (clearedRows.length > 0) {
      this.clearingLines = clearedRows;
      this.clearAnimationTimer = 0;
      
      // Play sound and add score
      this.audioManager.playLineClear(clearedRows.length);
      
      const isPerfectClear = this.board.isPerfectClear();
      const newLevel = this.scoreManager.addLineClear(clearedRows.length, false, isPerfectClear);
      
      if (newLevel > 0) {
        this.audioManager.playLevelUp();
        this.particleSystem.emitLevelUp(
          this.renderer.canvas.width / 2,
          this.renderer.canvas.height / 2
        );
      }
      
      // Emit particles for each cleared row (use visible coordinates)
      const cellSize = this.renderer.getCellSize();
      clearedRows.forEach(row => {
        const visibleRow = row - BOARD_CONFIG.BUFFER_ROWS;
        this.particleSystem.emitLineClear(
          this.renderer.boardOffsetX + BOARD_CONFIG.WIDTH * cellSize / 2,
          this.renderer.boardOffsetY + visibleRow * cellSize,
          clearedRows.length
        );
      });
      
      this.onScoreChange?.();
    } else {
      this.scoreManager.resetCombo();
      this.spawnNextPiece();
    }
    
    // Check for game over
    if (this.board.isGameOver()) {
      this.gameOver();
    }
  }

  private spawnNextPiece(): void {
    if (!this.spawnPiece()) {
      this.gameOver();
    }
  }

  private gameOver(): void {
    this.state = GameState.GAME_OVER;
    this.audioManager.playGameOver();
    
    // Save high score
    const stats = this.scoreManager.getStats();
    saveHighScore({
      score: stats.score,
      level: stats.level,
      lines: stats.lines,
      date: new Date().toISOString(),
      name: 'Player',
    });
    
    this.onStateChange?.(this.state);
  }

  togglePause(): void {
    if (this.state === GameState.PLAYING) {
      this.state = GameState.PAUSED;
      this.onStateChange?.(this.state);
    } else if (this.state === GameState.PAUSED) {
      this.state = GameState.PLAYING;
      this.lastTime = performance.now();
      this.onStateChange?.(this.state);
      requestAnimationFrame(this.gameLoop.bind(this));
    }
  }

  private getGravityInterval(): number {
    const level = Math.min(this.scoreManager.stats.level - 1, GRAVITY_TABLE.length - 1);
    return GRAVITY_TABLE[level] * (1000 / 60); // Convert frames to ms
  }

  private gameLoop(timestamp: number): void {
    if (this.state !== GameState.PLAYING) return;

    const deltaTime = timestamp - this.lastTime;
    this.lastTime = timestamp;

    this.update(deltaTime);
    this.render();

    requestAnimationFrame(this.gameLoop.bind(this));
  }

  private update(deltaTime: number): void {
    this.scoreManager.updateTime(deltaTime);
    this.inputHandler.update(deltaTime);
    this.particleSystem.update(deltaTime);

    // Handle line clear animation
    if (this.clearingLines.length > 0) {
      this.clearAnimationTimer += deltaTime;
      if (this.clearAnimationTimer >= this.clearAnimationDuration) {
        this.clearingLines = [];
        this.spawnNextPiece();
      }
      return;
    }

    if (!this.currentPiece) return;

    // Gravity
    this.dropTimer += deltaTime;
    const gravityInterval = this.getGravityInterval();

    if (this.dropTimer >= gravityInterval) {
      this.dropTimer -= gravityInterval;
      
      if (!this.currentPiece.move(0, 1, this.board)) {
        this.isLocking = true;
      }
    }

    // Lock delay
    if (this.isLocking) {
      this.lockTimer += deltaTime;
      
      if (this.lockTimer >= LOCK_CONFIG.DELAY_MS) {
        this.lockPiece();
      }
    }
  }

  private render(): void {
    this.renderer.clear();
    this.renderer.drawGrid();
    this.renderer.drawBoard(this.board);
    
    if (this.currentPiece && this.clearingLines.length === 0) {
      // Draw ghost piece (if enabled)
      if (this.ghostEnabled) {
        const ghostPos = this.currentPiece.getGhostPosition(this.board);
        this.renderer.drawGhostPiece(this.currentPiece, ghostPos);
      }
      
      // Draw current piece
      this.renderer.drawPiece(this.currentPiece);
    }
    
    // Draw line clear animation
    if (this.clearingLines.length > 0) {
      const progress = this.clearAnimationTimer / this.clearAnimationDuration;
      this.renderer.drawLineClearAnimation(this.clearingLines, progress);
    }
    
    // Draw particles
    this.particleSystem.render(this.renderer.ctx);
    
    // Draw side panels
    this.renderer.drawNextPieces(this.nextPieces.slice(0, 5));
    this.renderer.drawHoldPiece(this.holdPiece, this.canHold);
    this.renderer.drawStats(this.scoreManager.getStats());
  }

  getHighScores(): HighScore[] {
    return getHighScores();
  }

  setScreenShakeEnabled(enabled: boolean): void {
    this.screenShakeEnabled = enabled;
  }

  setGhostEnabled(enabled: boolean): void {
    this.ghostEnabled = enabled;
  }

  destroy(): void {
    this.inputHandler.destroy();
  }
}
