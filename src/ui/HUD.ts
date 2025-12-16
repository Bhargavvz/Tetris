// HUD component for in-game UI elements

export class HUD {
  private container: HTMLElement;
  private pauseOverlay: HTMLElement | null = null;

  constructor(container: HTMLElement) {
    this.container = container;
    this.createPauseOverlay();
  }

  private createPauseOverlay(): void {
    this.pauseOverlay = document.createElement('div');
    this.pauseOverlay.className = 'pause-overlay hidden';
    this.pauseOverlay.innerHTML = `
      <div class="pause-content">
        <h2>PAUSED</h2>
        <p>Press ESC or P to resume</p>
        <div class="pause-stats">
          <p id="pauseScore">Score: 0</p>
          <p id="pauseLevel">Level: 1</p>
          <p id="pauseLines">Lines: 0</p>
        </div>
      </div>
    `;
    this.container.appendChild(this.pauseOverlay);
  }

  showPause(score: number, level: number, lines: number): void {
    if (this.pauseOverlay) {
      this.pauseOverlay.classList.remove('hidden');
      const pauseScore = this.pauseOverlay.querySelector('#pauseScore');
      const pauseLevel = this.pauseOverlay.querySelector('#pauseLevel');
      const pauseLines = this.pauseOverlay.querySelector('#pauseLines');
      
      if (pauseScore) pauseScore.textContent = `Score: ${score.toLocaleString()}`;
      if (pauseLevel) pauseLevel.textContent = `Level: ${level}`;
      if (pauseLines) pauseLines.textContent = `Lines: ${lines}`;
    }
  }

  hidePause(): void {
    this.pauseOverlay?.classList.add('hidden');
  }

  showCombo(combo: number, x: number, y: number): void {
    if (combo <= 1) return;

    const popup = document.createElement('div');
    popup.className = 'combo-popup';
    popup.textContent = `${combo} COMBO!`;
    popup.style.left = `${x}px`;
    popup.style.top = `${y}px`;
    
    this.container.appendChild(popup);
    
    setTimeout(() => {
      popup.remove();
    }, 1000);
  }

  showLineClear(lines: number, x: number, y: number): void {
    const messages: Record<number, string> = {
      1: 'SINGLE',
      2: 'DOUBLE',
      3: 'TRIPLE',
      4: 'TETRIS!',
    };

    const message = messages[lines];
    if (!message) return;

    const popup = document.createElement('div');
    popup.className = `line-clear-popup ${lines === 4 ? 'tetris' : ''}`;
    popup.textContent = message;
    popup.style.left = `${x}px`;
    popup.style.top = `${y}px`;
    
    this.container.appendChild(popup);
    
    setTimeout(() => {
      popup.remove();
    }, 800);
  }

  showLevelUp(level: number): void {
    const popup = document.createElement('div');
    popup.className = 'level-up-popup';
    popup.innerHTML = `<span>LEVEL UP!</span><span class="level-number">${level}</span>`;
    
    this.container.appendChild(popup);
    
    setTimeout(() => {
      popup.remove();
    }, 1500);
  }
}
