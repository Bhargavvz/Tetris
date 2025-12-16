import { LINE_CLEAR_SCORES } from './constants';

export interface GameStats {
  score: number;
  level: number;
  lines: number;
  time: number;
  pieces: number;
  singles: number;
  doubles: number;
  triples: number;
  tetrises: number;
  tSpins: number;
  perfectClears: number;
  maxCombo: number;
  combo: number;
  backToBack: boolean;
}

export class ScoreManager {
  stats: GameStats;
  private startLevel: number = 1;

  constructor() {
    this.stats = this.createInitialStats();
  }

  private createInitialStats(): GameStats {
    return {
      score: 0,
      level: 1,
      lines: 0,
      time: 0,
      pieces: 0,
      singles: 0,
      doubles: 0,
      triples: 0,
      tetrises: 0,
      tSpins: 0,
      perfectClears: 0,
      maxCombo: 0,
      combo: 0,
      backToBack: false,
    };
  }

  reset(): void {
    this.stats = this.createInitialStats();
    this.startLevel = 1;
  }

  setStartLevel(level: number): void {
    this.startLevel = level;
    this.stats.level = level;
  }

  addPiece(): void {
    this.stats.pieces++;
  }

  updateTime(deltaTime: number): void {
    this.stats.time += deltaTime;
  }

  addSoftDrop(cells: number): void {
    this.stats.score += cells;
  }

  addHardDrop(cells: number): void {
    this.stats.score += cells * 2;
  }

  addLineClear(lines: number, isTSpin: boolean = false, isPerfectClear: boolean = false): number {
    const baseScore = LINE_CLEAR_SCORES[lines] ?? 0;
    let multiplier = this.stats.level;
    let totalScore = baseScore * multiplier;

    // Track line clears
    switch (lines) {
      case 1:
        this.stats.singles++;
        break;
      case 2:
        this.stats.doubles++;
        break;
      case 3:
        this.stats.triples++;
        break;
      case 4:
        this.stats.tetrises++;
        break;
    }

    // T-Spin bonus
    if (isTSpin) {
      this.stats.tSpins++;
      totalScore *= 1.5;
    }

    // Back-to-back bonus (Tetris or T-Spin)
    const isDifficultClear = lines === 4 || isTSpin;
    if (isDifficultClear && this.stats.backToBack) {
      totalScore *= 1.5;
    }
    this.stats.backToBack = isDifficultClear;

    // Combo bonus
    if (lines > 0) {
      this.stats.combo++;
      totalScore += 50 * this.stats.combo * this.stats.level;
      this.stats.maxCombo = Math.max(this.stats.maxCombo, this.stats.combo);
    }

    // Perfect clear bonus
    if (isPerfectClear) {
      this.stats.perfectClears++;
      totalScore += 3500 * this.stats.level;
    }

    // Update stats
    this.stats.score += Math.floor(totalScore);
    this.stats.lines += lines;

    // Level up every 10 lines, starting from the initial level
    const levelsFromLines = Math.floor(this.stats.lines / 10);
    const newLevel = this.startLevel + levelsFromLines;
    const leveledUp = newLevel > this.stats.level;
    this.stats.level = Math.min(newLevel, 30);

    return leveledUp ? this.stats.level : 0;
  }

  resetCombo(): void {
    this.stats.combo = 0;
  }

  getStats(): GameStats {
    return { ...this.stats };
  }

  getPiecesPerMinute(): number {
    if (this.stats.time === 0) return 0;
    return (this.stats.pieces / this.stats.time) * 60000;
  }

  getLinesPerMinute(): number {
    if (this.stats.time === 0) return 0;
    return (this.stats.lines / this.stats.time) * 60000;
  }

  getTetrisRate(): number {
    if (this.stats.lines === 0) return 0;
    return (this.stats.tetrises * 4 / this.stats.lines) * 100;
  }

  formatTime(): string {
    const totalSeconds = Math.floor(this.stats.time / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  formatScore(): string {
    return this.stats.score.toLocaleString();
  }
}
