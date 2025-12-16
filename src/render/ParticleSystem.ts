interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  alpha: number;
  type: 'spark' | 'confetti' | 'trail';
}

export class ParticleSystem {
  private particles: Particle[] = [];
  private maxParticles: number = 200;

  update(deltaTime: number): void {
    const dt = deltaTime / 1000;

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 200 * dt; // Gravity
      p.life -= dt;
      p.alpha = Math.max(0, p.life / p.maxLife);

      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();

    for (const p of this.particles) {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;

      if (p.type === 'confetti') {
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  emit(x: number, y: number, count: number, config: Partial<Particle>): void {
    if (this.particles.length >= this.maxParticles) return;

    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) break;

      const angle = Math.random() * Math.PI * 2;
      const speed = 50 + Math.random() * 150;
      const life = 0.5 + Math.random() * 0.5;

      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 100,
        life,
        maxLife: life,
        size: 2 + Math.random() * 4,
        color: config.color ?? '#ffffff',
        alpha: 1,
        type: config.type ?? 'spark',
      });
    }
  }

  emitLineClear(x: number, y: number, lines: number): void {
    const colors = ['#FFE135', '#00F5FF', '#BF40BF', '#32CD32'];
    const count = lines * 15;

    for (let i = 0; i < count; i++) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      const offsetX = (Math.random() - 0.5) * 300;
      this.emit(x + offsetX, y, 1, { color, type: 'spark' });
    }
  }

  emitHardDrop(x: number, y: number, color: string): void {
    for (let i = 0; i < 12; i++) {
      const offsetX = (Math.random() - 0.5) * 60;
      this.emit(x + offsetX, y, 1, { color, type: 'spark' });
    }
  }

  emitLevelUp(x: number, y: number): void {
    const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];
    
    for (let i = 0; i < 50; i++) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      const offsetX = (Math.random() - 0.5) * 200;
      const offsetY = (Math.random() - 0.5) * 200;
      this.emit(x + offsetX, y + offsetY, 1, { color, type: 'confetti' });
    }
  }

  clear(): void {
    this.particles = [];
  }
}
