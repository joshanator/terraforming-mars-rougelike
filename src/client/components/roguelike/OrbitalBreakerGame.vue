<template>
  <div class="ob-backdrop" role="dialog" aria-modal="true" aria-label="Orbital Breaker Minigame">
    <div class="ob-modal">
      <div class="ob-header">
        <div class="ob-title-group">
          <span class="ob-badge">☄️ RANDOM EVENT · GEN {{ event.generation }}</span>
          <h2 class="ob-title">ORBITAL BREAKER</h2>
          <p class="ob-subtitle">
            Shatter the Kuiper Ice Belt to rain water &amp; minerals onto Mars! Catch power-up capsules &amp; chain combos.
            <span v-if="event.hasHiddenRelic" class="ob-relic-alert">
              ✨ A Relic Core is embedded in the belt — shatter &amp; catch it!
            </span>
          </p>
        </div>
        <div class="ob-hud">
          <div class="ob-stat">
            <span class="ob-stat-label">SCORE</span>
            <span class="ob-stat-value">{{ score }}</span>
          </div>
          <div class="ob-stat">
            <span class="ob-stat-label">WAVE</span>
            <span class="ob-stat-value">{{ wave }}</span>
          </div>
          <div class="ob-stat">
            <span class="ob-stat-label">COMBO</span>
            <span class="ob-stat-value" :class="{'ob-stat-value--combo': combo >= 3}">×{{ comboMultiplier }}</span>
          </div>
          <div class="ob-stat">
            <span class="ob-stat-label">SHIELDS</span>
            <span class="ob-stat-value">{{ '🛡️'.repeat(Math.max(0, lives)) || '💥' }}</span>
          </div>
        </div>
      </div>

      <div class="ob-stage-wrap">
        <canvas
          ref="canvas"
          class="ob-canvas"
          :width="canvasW"
          :height="canvasH"
          @mousemove="onPointerMove"
          @touchmove.prevent="onTouchMove"
          @click="onCanvasClick"
        ></canvas>

        <!-- Start overlay -->
        <div v-if="phase === 'ready'" class="ob-overlay">
          <div class="ob-overlay-card">
            <div class="ob-overlay-icon">☄️</div>
            <h3>SHATTER THE KUIPER BELT</h3>
            <p class="ob-controls-hint">
              Move with <strong>Mouse / Touch</strong> or <strong>← → / A D</strong>.<br>
              Click or press <strong>Space</strong> to launch. Catch <strong>WIDE</strong>, <strong>MULTI-BALL</strong>, and <strong>PLASMA</strong> capsules!
            </p>
            <div class="ob-tier-preview">
              <div v-for="t in tierRows" :key="t.tier" class="ob-tier-row">
                <span class="ob-tier-score">{{ t.minScore }}+</span>
                <span class="ob-tier-name">{{ t.label }}</span>
                <span class="ob-tier-reward">{{ t.rewardText }}</span>
              </div>
            </div>
            <div class="ob-overlay-actions">
              <button type="button" class="ob-btn ob-btn--primary" @click="startGame">
                ▶ LAUNCH BREAKER
              </button>
              <button type="button" class="ob-btn ob-btn--ghost" :disabled="submitting" @click="skipEvent">
                Skip (0 Salvage)
              </button>
            </div>
          </div>
        </div>

        <!-- Game over overlay -->
        <div v-if="phase === 'over'" class="ob-overlay">
          <div class="ob-overlay-card">
            <div class="ob-overlay-icon">{{ currentReward.tier >= 4 ? '🏆' : currentReward.tier >= 1 ? '☄️' : '💥' }}</div>
            <h3>{{ currentReward.tierLabel.toUpperCase() }}</h3>
            <div class="ob-final-score">FINAL SCORE: <strong>{{ score }}</strong> · WAVE {{ wave }}</div>
            <div v-if="relicCaught" class="ob-relic-found">
              🎁 RELIC CORE CAPTURED! Bonus Orbital Relic Draft unlocked!
            </div>
            <div class="ob-final-reward">
              <span>Salvage Reward:</span>
              <strong>{{ formattedReward }}</strong>
            </div>
            <div v-if="errorMsg" class="ob-error">{{ errorMsg }}</div>
            <div class="ob-overlay-actions">
              <button type="button" class="ob-btn ob-btn--primary" :disabled="submitting" @click="claimReward">
                {{ submitting ? 'CLAIMING...' : '✓ CLAIM SALVAGE' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="ob-footer">
        <span class="ob-footer-hint">
          {{ activeBuffLabel || 'Tip: Chain brick hits between paddle bounces to boost your Combo up to ×4!' }}
        </span>
        <span v-if="event.rewardMultiplier > 1" class="ob-mult-pill">
          Reward Boost: ×{{ event.rewardMultiplier.toFixed(2) }}
        </span>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import {defineComponent, PropType} from 'vue';
import {
  ORBITAL_BREAKER_TIERS,
  PendingRunEvent,
  RunEventType,
  computeRunEventReward,
  formatRunEventReward,
} from '@/common/roguelike/RunEvents';
import {paths} from '@/common/app/paths';

interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  points: number;
  color: string;
  stroke: string;
  isRelic?: boolean;
}

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  stuck: boolean;
}

type CapsuleKind = 'wide' | 'multi' | 'plasma' | 'relic';

interface Capsule {
  x: number;
  y: number;
  vy: number;
  kind: CapsuleKind;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

interface Star {
  x: number;
  y: number;
  r: number;
  a: number;
}

const CANVAS_W = 560;
const CANVAS_H = 380;
const BASE_PADDLE_W = 92;
const PADDLE_H = 12;
const PADDLE_Y = CANVAS_H - 26;
const BALL_R = 6;

export default defineComponent({
  name: 'OrbitalBreakerGame',
  props: {
    event: {
      type: Object as PropType<PendingRunEvent>,
      required: true,
    },
    playerId: {
      type: String,
      required: true,
    },
  },
  emits: ['resolved'],
  data() {
    return {
      canvasW: CANVAS_W,
      canvasH: CANVAS_H,
      phase: 'ready' as 'ready' | 'playing' | 'over',
      score: 0,
      wave: 1,
      lives: 3,
      combo: 0,
      relicCaught: false,
      submitting: false,
      errorMsg: '',
      paddleX: CANVAS_W / 2,
      wideTimer: 0,
      plasmaTimer: 0,
      keys: {left: false, right: false},
      bricks: [] as Brick[],
      balls: [] as Ball[],
      capsules: [] as Capsule[],
      particles: [] as Particle[],
      stars: [] as Star[],
      rafId: 0,
      lastFrameTs: 0,
    };
  },
  computed: {
    comboMultiplier(): number {
      if (this.combo >= 9) return 4;
      if (this.combo >= 5) return 3;
      if (this.combo >= 2) return 2;
      return 1;
    },
    paddleWidth(): number {
      return this.wideTimer > 0 ? Math.round(BASE_PADDLE_W * 1.48) : BASE_PADDLE_W;
    },
    activeBuffLabel(): string {
      const buffs: string[] = [];
      if (this.wideTimer > 0) buffs.push(`⚡ WIDE (${Math.ceil(this.wideTimer)}s)`);
      if (this.plasmaTimer > 0) buffs.push(`💎 PLASMA PIERCE (${Math.ceil(this.plasmaTimer)}s)`);
      if (this.balls.length > 1) buffs.push(`🔥 MULTI-BALL ×${this.balls.length}`);
      return buffs.join('  ·  ');
    },
    tierRows(): Array<{tier: number; minScore: number; label: string; rewardText: string}> {
      return ORBITAL_BREAKER_TIERS
        .filter((t) => t.tier > 0)
        .map((t) => ({
          tier: t.tier,
          minScore: t.minScore,
          label: t.label,
          rewardText: formatRunEventReward(
            computeRunEventReward(RunEventType.ORBITAL_BREAKER, t.minScore, this.event.rewardMultiplier),
          ),
        }));
    },
    currentReward() {
      return computeRunEventReward(RunEventType.ORBITAL_BREAKER, this.score, this.event.rewardMultiplier);
    },
    formattedReward(): string {
      return formatRunEventReward(this.currentReward);
    },
  },
  mounted() {
    this.initStars();
    this.buildWave(1);
    this.renderFrame();
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  },
  beforeUnmount() {
    this.stopLoop();
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
  },
  methods: {
    initStars(): void {
      const stars: Star[] = [];
      for (let i = 0; i < 65; i++) {
        stars.push({
          x: Math.random() * CANVAS_W,
          y: Math.random() * CANVAS_H,
          r: 0.6 + Math.random() * 1.4,
          a: 0.25 + Math.random() * 0.65,
        });
      }
      this.stars = stars;
    },
    buildWave(waveNum: number): void {
      const cols = 9;
      const rows = 5;
      const padX = 20;
      const topY = 42;
      const gap = 6;
      const brickW = Math.floor((CANVAS_W - padX * 2 - gap * (cols - 1)) / cols);
      const brickH = 18;
      const bricks: Brick[] = [];

      const rowStyles = [
        {color: '#a855f7', stroke: '#e9d5ff', baseHp: 2, pts: 90},
        {color: '#06b6d4', stroke: '#a5f3fc', baseHp: 2, pts: 70},
        {color: '#f97316', stroke: '#fed7aa', baseHp: 1, pts: 55},
        {color: '#22c55e', stroke: '#bbf7d0', baseHp: 1, pts: 45},
        {color: '#38bdf8', stroke: '#bae6fd', baseHp: 1, pts: 35},
      ];

      for (let r = 0; r < rows; r++) {
        const style = rowStyles[r];
        const hp = style.baseHp + (waveNum >= 3 && r <= 1 ? 1 : 0);
        for (let c = 0; c < cols; c++) {
          bricks.push({
            x: padX + c * (brickW + gap),
            y: topY + r * (brickH + gap),
            w: brickW,
            h: brickH,
            hp,
            maxHp: hp,
            points: Math.round(style.pts * (1 + (waveNum - 1) * 0.2)),
            color: style.color,
            stroke: style.stroke,
          });
        }
      }

      // Embed the server-seeded Hidden Relic inside a Wave 1 top/mid brick
      if (waveNum === 1 && this.event.hasHiddenRelic && !this.relicCaught && bricks.length > 0) {
        const idx = 9 + Math.floor(Math.random() * 18); // row 1 or 2
        const target = bricks[Math.min(bricks.length - 1, idx)];
        target.isRelic = true;
        target.color = '#e879f9';
        target.stroke = '#fef08a';
        target.hp = 2;
        target.maxHp = 2;
        target.points = 150;
      }

      this.bricks = bricks;
    },
    spawnStuckBall(): void {
      this.balls = [{
        x: this.paddleX,
        y: PADDLE_Y - BALL_R - 2,
        vx: 0,
        vy: 0,
        stuck: true,
      }];
    },
    launchStuckBalls(): void {
      const speed = 265 + (this.wave - 1) * 28;
      for (const b of this.balls) {
        if (b.stuck) {
          const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.65;
          b.vx = Math.cos(angle) * speed;
          b.vy = Math.sin(angle) * speed;
          b.stuck = false;
        }
      }
    },
    startGame(): void {
      this.score = 0;
      this.wave = 1;
      this.lives = 3;
      this.combo = 0;
      this.relicCaught = false;
      this.wideTimer = 0;
      this.plasmaTimer = 0;
      this.capsules = [];
      this.particles = [];
      this.paddleX = CANVAS_W / 2;
      this.buildWave(1);
      this.spawnStuckBall();
      this.launchStuckBalls();
      this.phase = 'playing';
      this.lastFrameTs = performance.now();
      this.stopLoop();
      this.rafId = requestAnimationFrame(this.tick);
    },
    stopLoop(): void {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
    },
    onKeyDown(e: KeyboardEvent): void {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.keys.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.keys.right = true;
      } else if (e.key === ' ' && this.phase === 'playing') {
        e.preventDefault();
        this.launchStuckBalls();
      }
    },
    onKeyUp(e: KeyboardEvent): void {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.keys.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.keys.right = false;
      }
    },
    updatePointerX(clientX: number): void {
      const canvas = this.$refs.canvas as HTMLCanvasElement | undefined;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0) return;
      const relX = ((clientX - rect.left) / rect.width) * CANVAS_W;
      const half = this.paddleWidth / 2;
      this.paddleX = Math.max(half + 4, Math.min(CANVAS_W - half - 4, relX));
    },
    onPointerMove(e: MouseEvent): void {
      if (this.phase === 'playing') {
        this.updatePointerX(e.clientX);
      }
    },
    onTouchMove(e: TouchEvent): void {
      if (this.phase === 'playing' && e.touches.length > 0) {
        this.updatePointerX(e.touches[0].clientX);
      }
    },
    onCanvasClick(): void {
      if (this.phase === 'playing') {
        this.launchStuckBalls();
      }
    },
    spawnBurst(x: number, y: number, color: string, count: number = 10): void {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 140;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0.35 + Math.random() * 0.25,
          color,
          size: 2 + Math.random() * 2.5,
        });
      }
    },
    tick(ts: number): void {
      const dt = Math.min(0.033, Math.max(0.001, (ts - this.lastFrameTs) / 1000));
      this.lastFrameTs = ts;
      this.update(dt);
      this.renderFrame();
      if (this.phase === 'playing') {
        this.rafId = requestAnimationFrame(this.tick);
      }
    },
    update(dt: number): void {
      // Keyboard paddle movement
      const paddleSpeed = 420;
      const half = this.paddleWidth / 2;
      if (this.keys.left) {
        this.paddleX = Math.max(half + 4, this.paddleX - paddleSpeed * dt);
      }
      if (this.keys.right) {
        this.paddleX = Math.min(CANVAS_W - half - 4, this.paddleX + paddleSpeed * dt);
      }

      if (this.wideTimer > 0) this.wideTimer = Math.max(0, this.wideTimer - dt);
      if (this.plasmaTimer > 0) this.plasmaTimer = Math.max(0, this.plasmaTimer - dt);

      // Update balls
      const survivingBalls: Ball[] = [];
      for (const b of this.balls) {
        if (b.stuck) {
          b.x = this.paddleX;
          b.y = PADDLE_Y - BALL_R - 2;
          survivingBalls.push(b);
          continue;
        }

        b.x += b.vx * dt;
        b.y += b.vy * dt;

        // Walls
        if (b.x - BALL_R <= 0) {
          b.x = BALL_R;
          b.vx = Math.abs(b.vx);
        } else if (b.x + BALL_R >= CANVAS_W) {
          b.x = CANVAS_W - BALL_R;
          b.vx = -Math.abs(b.vx);
        }
        if (b.y - BALL_R <= 0) {
          b.y = BALL_R;
          b.vy = Math.abs(b.vy);
        }

        // Paddle bounce
        if (
          b.vy > 0 &&
          b.y + BALL_R >= PADDLE_Y &&
          b.y - BALL_R <= PADDLE_Y + PADDLE_H &&
          b.x >= this.paddleX - half - BALL_R &&
          b.x <= this.paddleX + half + BALL_R
        ) {
          const offset = Math.max(-1, Math.min(1, (b.x - this.paddleX) / half));
          const speed = Math.min(430, Math.hypot(b.vx, b.vy) * 1.015);
          const bounceAngle = -Math.PI / 2 + offset * 1.05;
          b.vx = Math.cos(bounceAngle) * speed;
          b.vy = Math.sin(bounceAngle) * speed;
          b.y = PADDLE_Y - BALL_R - 1;
          this.combo = 0;
        }

        // Brick collisions
        for (let i = this.bricks.length - 1; i >= 0; i--) {
          const br = this.bricks[i];
          if (
            b.x + BALL_R >= br.x &&
            b.x - BALL_R <= br.x + br.w &&
            b.y + BALL_R >= br.y &&
            b.y - BALL_R <= br.y + br.h
          ) {
            if (this.plasmaTimer <= 0) {
              const overlapLeft = (b.x + BALL_R) - br.x;
              const overlapRight = (br.x + br.w) - (b.x - BALL_R);
              const overlapTop = (b.y + BALL_R) - br.y;
              const overlapBottom = (br.y + br.h) - (b.y - BALL_R);
              const minOverlapX = Math.min(overlapLeft, overlapRight);
              const minOverlapY = Math.min(overlapTop, overlapBottom);
              if (minOverlapX < minOverlapY) {
                b.vx = -b.vx;
              } else {
                b.vy = -b.vy;
              }
            }
            br.hp -= this.plasmaTimer > 0 ? 2 : 1;
            this.combo++;
            if (br.hp <= 0) {
              this.score += br.points * this.comboMultiplier;
              this.spawnBurst(br.x + br.w / 2, br.y + br.h / 2, br.color, br.isRelic ? 20 : 10);
              if (br.isRelic) {
                this.capsules.push({x: br.x + br.w / 2, y: br.y + br.h / 2, vy: 115, kind: 'relic'});
              } else if (Math.random() < 0.17) {
                const kinds: CapsuleKind[] = ['wide', 'multi', 'plasma'];
                const kind = kinds[Math.floor(Math.random() * kinds.length)];
                this.capsules.push({x: br.x + br.w / 2, y: br.y + br.h / 2, vy: 125, kind});
              }
              this.bricks.splice(i, 1);
            } else {
              this.score += 15;
              this.spawnBurst(b.x, b.y, br.stroke, 5);
            }
            if (this.plasmaTimer <= 0) {
              break;
            }
          }
        }

        if (b.y - BALL_R <= CANVAS_H + 10) {
          survivingBalls.push(b);
        }
      }
      this.balls = survivingBalls;

      // Update capsules
      for (let i = this.capsules.length - 1; i >= 0; i--) {
        const cap = this.capsules[i];
        cap.y += cap.vy * dt;
        if (
          cap.y + 10 >= PADDLE_Y &&
          cap.y - 10 <= PADDLE_Y + PADDLE_H &&
          cap.x >= this.paddleX - half - 10 &&
          cap.x <= this.paddleX + half + 10
        ) {
          this.applyCapsule(cap.kind);
          this.spawnBurst(cap.x, cap.y, cap.kind === 'relic' ? '#fef08a' : '#38bdf8', 14);
          this.capsules.splice(i, 1);
          continue;
        }
        if (cap.y > CANVAS_H + 16) {
          this.capsules.splice(i, 1);
        }
      }

      // Update particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        }
      }

      // Wave clear!
      if (this.bricks.length === 0) {
        this.score += 400;
        this.wave++;
        this.buildWave(this.wave);
        this.spawnStuckBall();
        this.launchStuckBalls();
        return;
      }

      // Lost all balls -> lose a shield
      if (this.balls.length === 0) {
        this.lives--;
        this.combo = 0;
        if (this.lives <= 0) {
          this.phase = 'over';
          this.stopLoop();
          return;
        }
        this.spawnStuckBall();
      }
    },
    applyCapsule(kind: CapsuleKind): void {
      if (kind === 'wide') {
        this.wideTimer = 10;
        this.score += 60;
      } else if (kind === 'plasma') {
        this.plasmaTimer = 6;
        this.score += 80;
      } else if (kind === 'multi') {
        this.score += 80;
        const added: Ball[] = [];
        for (const b of this.balls) {
          if (this.balls.length + added.length >= 4) break;
          if (b.stuck) continue;
          const speed = Math.hypot(b.vx, b.vy) || 280;
          const baseA = Math.atan2(b.vy, b.vx);
          added.push({
            x: b.x,
            y: b.y,
            vx: Math.cos(baseA + 0.35) * speed,
            vy: Math.sin(baseA + 0.35) * speed,
            stuck: false,
          });
        }
        this.balls.push(...added);
      } else if (kind === 'relic') {
        this.relicCaught = true;
        this.score += 250;
      }
    },
    renderFrame(): void {
      const canvas = this.$refs.canvas as HTMLCanvasElement | undefined;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Deep space background
      const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      bg.addColorStop(0, '#050816');
      bg.addColorStop(0.75, '#0b1026');
      bg.addColorStop(1, '#2a1215');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Stars
      for (const s of this.stars) {
        ctx.fillStyle = `rgba(226,232,240,${s.a})`;
        ctx.fillRect(s.x, s.y, s.r, s.r);
      }

      // Mars horizon glow
      ctx.fillStyle = 'rgba(234, 88, 12, 0.14)';
      ctx.beginPath();
      ctx.arc(CANVAS_W / 2, CANVAS_H + 170, 220, Math.PI, 0);
      ctx.fill();

      // Bricks
      for (const br of this.bricks) {
        ctx.fillStyle = br.color;
        ctx.globalAlpha = br.hp < br.maxHp ? 0.62 : 0.95;
        ctx.fillRect(br.x, br.y, br.w, br.h);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = br.stroke;
        ctx.lineWidth = br.isRelic ? 2 : 1.2;
        ctx.strokeRect(br.x + 0.5, br.y + 0.5, br.w - 1, br.h - 1);
        if (br.isRelic) {
          ctx.fillStyle = '#fef08a';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('★', br.x + br.w / 2, br.y + 13);
        } else if (br.hp > 1) {
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.fillRect(br.x + 4, br.y + 3, br.w - 8, 2);
        }
      }

      // Capsules
      for (const cap of this.capsules) {
        const meta: Record<CapsuleKind, {bg: string; text: string}> = {
          wide: {bg: '#0284c7', text: 'W'},
          multi: {bg: '#d97706', text: 'M'},
          plasma: {bg: '#a21caf', text: 'P'},
          relic: {bg: '#eab308', text: '🎁'},
        };
        const m = meta[cap.kind];
        ctx.fillStyle = m.bg;
        ctx.beginPath();
        ctx.roundRect(cap.x - 13, cap.y - 8, 26, 16, 6);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(m.text, cap.x, cap.y + 3.5);
      }

      // Paddle
      const pw = this.paddleWidth;
      const px = this.paddleX - pw / 2;
      const pGrad = ctx.createLinearGradient(px, PADDLE_Y, px + pw, PADDLE_Y);
      pGrad.addColorStop(0, this.wideTimer > 0 ? '#0ea5e9' : '#f97316');
      pGrad.addColorStop(0.5, this.wideTimer > 0 ? '#67e8f9' : '#fde047');
      pGrad.addColorStop(1, this.wideTimer > 0 ? '#0ea5e9' : '#f97316');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.roundRect(px, PADDLE_Y, pw, PADDLE_H, 6);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Balls
      for (const b of this.balls) {
        ctx.fillStyle = this.plasmaTimer > 0 ? '#f0abfc' : '#ffffff';
        ctx.beginPath();
        ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = this.plasmaTimer > 0 ? '#c026d3' : '#38bdf8';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Particles
      for (const p of this.particles) {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.life * 2);
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      ctx.globalAlpha = 1;
    },
    async submitScore(finalScore: number, relicFound: boolean): Promise<void> {
      if (this.submitting) return;
      this.submitting = true;
      this.errorMsg = '';
      try {
        const res = await fetch(`/${paths.API_ROGUELIKE_EVENT_RESULT}`, {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            playerId: this.playerId,
            eventId: this.event.id,
            score: finalScore,
            relicFound,
          }),
        });
        const data = await res.json() as {ok?: boolean; error?: string};
        if (!res.ok || !data.ok) {
          this.errorMsg = data.error ?? 'Failed to claim reward.';
          return;
        }
        this.$emit('resolved');
      } catch {
        this.errorMsg = 'Network error claiming salvage.';
      } finally {
        this.submitting = false;
      }
    },
    claimReward(): void {
      void this.submitScore(this.score, this.relicCaught);
    },
    skipEvent(): void {
      void this.submitScore(0, false);
    },
  },
});
</script>

<style scoped>
.ob-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9500;
  background: rgba(5, 8, 18, 0.92);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  overflow-y: auto;
}

.ob-modal {
  width: 100%;
  max-width: 640px;
  background: linear-gradient(165deg, #10182f 0%, #070b18 100%);
  border: 2px solid rgba(56, 189, 248, 0.6);
  border-radius: 14px;
  padding: 18px 20px;
  color: #f1f5f9;
  box-shadow: 0 22px 60px rgba(0, 0, 0, 0.78);
}

.ob-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 12px;
}

.ob-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.7px;
  color: #7dd3fc;
}

.ob-title {
  margin: 2px 0;
  font-size: 22px;
  font-weight: 900;
  letter-spacing: 1px;
  color: #f8fafc;
}

.ob-subtitle {
  margin: 0;
  font-size: 12px;
  color: #94a3b8;
  max-width: 360px;
}

.ob-relic-alert {
  display: block;
  margin-top: 3px;
  color: #fde047;
  font-weight: 700;
}

.ob-hud {
  display: flex;
  gap: 8px;
}

.ob-stat {
  background: rgba(15, 23, 42, 0.88);
  border: 1px solid rgba(148, 163, 184, 0.3);
  border-radius: 8px;
  padding: 5px 9px;
  text-align: center;
  min-width: 56px;
}

.ob-stat-label {
  display: block;
  font-size: 9px;
  font-weight: 700;
  color: #94a3b8;
  letter-spacing: 0.5px;
}

.ob-stat-value {
  font-size: 14px;
  font-weight: 800;
  color: #f8fafc;
}

.ob-stat-value--combo {
  color: #fde047;
}

.ob-stage-wrap {
  position: relative;
  width: 100%;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid rgba(56, 189, 248, 0.4);
  background: #050816;
}

.ob-canvas {
  display: block;
  width: 100%;
  height: auto;
  cursor: none;
  touch-action: none;
}

.ob-overlay {
  position: absolute;
  inset: 0;
  background: rgba(5, 8, 22, 0.88);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px;
}

.ob-overlay-card {
  width: 100%;
  max-width: 440px;
  background: rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(56, 189, 248, 0.55);
  border-radius: 12px;
  padding: 16px 18px;
  text-align: center;
}

.ob-overlay-icon {
  font-size: 30px;
  margin-bottom: 4px;
}

.ob-overlay-card h3 {
  margin: 0 0 6px;
  font-size: 18px;
  font-weight: 900;
  color: #f8fafc;
}

.ob-controls-hint {
  margin: 0 0 10px;
  font-size: 12px;
  color: #cbd5e1;
  line-height: 1.45;
}

.ob-tier-preview {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 12px;
  text-align: left;
  font-size: 11px;
  background: rgba(2, 6, 23, 0.6);
  border-radius: 8px;
  padding: 8px 10px;
}

.ob-tier-row {
  display: grid;
  grid-template-columns: 46px 108px 1fr;
  gap: 6px;
  align-items: center;
}

.ob-tier-score {
  color: #7dd3fc;
  font-weight: 800;
}

.ob-tier-name {
  color: #e2e8f0;
  font-weight: 700;
}

.ob-tier-reward {
  color: #fde047;
  text-align: right;
  font-weight: 600;
}

.ob-final-score {
  font-size: 14px;
  color: #cbd5e1;
  margin-bottom: 8px;
}

.ob-relic-found {
  margin-bottom: 8px;
  padding: 6px 10px;
  border-radius: 6px;
  background: rgba(234, 179, 8, 0.2);
  border: 1px solid #facc15;
  color: #fef08a;
  font-size: 12px;
  font-weight: 800;
}

.ob-final-reward {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border-radius: 8px;
  background: rgba(34, 197, 94, 0.16);
  border: 1px solid rgba(74, 222, 128, 0.45);
  margin-bottom: 12px;
  font-size: 13px;
  color: #bbf7d0;
}

.ob-overlay-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
}

.ob-btn {
  padding: 9px 18px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
}

.ob-btn--primary {
  border: 1px solid #7dd3fc;
  background: linear-gradient(90deg, #0284c7, #38bdf8);
  color: #ffffff;
}

.ob-btn--ghost {
  border: 1px solid rgba(148, 163, 184, 0.4);
  background: rgba(30, 41, 59, 0.8);
  color: #cbd5e1;
}

.ob-error {
  margin-bottom: 8px;
  font-size: 12px;
  color: #fca5a5;
}

.ob-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  font-size: 11px;
  color: #94a3b8;
}

.ob-mult-pill {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(56, 189, 248, 0.18);
  color: #7dd3fc;
  font-weight: 700;
}
</style>
