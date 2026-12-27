<template>
  <div class="rl-dilemma-backdrop" role="dialog" aria-modal="true" :aria-label="dilemma.title">
    <div class="rl-dilemma-modal">
      <div class="rl-dilemma-header">
        <div class="rl-dilemma-icon">{{ dilemma.icon }}</div>
        <div>
          <div class="rl-dilemma-eyebrow">GEN {{ dilemma.generation }} · {{ dilemma.eyebrow }}</div>
          <h2 class="rl-dilemma-title">{{ dilemma.title }}</h2>
        </div>
        <div class="rl-dilemma-treasury">
          <span class="rl-dilemma-treasury-label">TREASURY</span>
          <span class="rl-dilemma-treasury-val">{{ playerMc }} M€</span>
        </div>
      </div>

      <p class="rl-dilemma-narrative">{{ dilemma.narrative }}</p>

      <div v-if="outcomeMsg" class="rl-dilemma-outcome">
        <div class="rl-dilemma-outcome-text">✦ {{ outcomeMsg }}</div>
        <button type="button" class="rl-dilemma-continue-btn" @click="$emit('resolved')">
          Continue Run →
        </button>
      </div>

      <div v-else class="rl-dilemma-choices">
        <button
          v-for="choice in dilemma.choices"
          :key="choice.id"
          type="button"
          class="rl-dilemma-choice"
          :class="'rl-dilemma-choice--' + choice.risk"
          :disabled="submitting || (choice.mcCost !== undefined && playerMc < choice.mcCost)"
          @click="selectChoice(choice)"
        >
          <div class="rl-dilemma-choice-top">
            <span class="rl-dilemma-choice-label">{{ choice.icon }} {{ choice.label }}</span>
            <span class="rl-dilemma-risk-pill" :class="'rl-dilemma-risk-pill--' + choice.risk">
              {{ riskLabel(choice.risk) }}
            </span>
          </div>
          <div class="rl-dilemma-choice-desc">{{ choice.description }}</div>
          <div
            v-if="choice.mcCost !== undefined && playerMc < choice.mcCost"
            class="rl-dilemma-choice-lock"
          >
            Needs {{ choice.mcCost }} M€
          </div>
        </button>
      </div>

      <div v-if="errorMsg" class="rl-dilemma-error">{{ errorMsg }}</div>
    </div>
  </div>
</template>

<script lang="ts">
import {defineComponent, PropType} from 'vue';
import {DilemmaChoiceDef, DilemmaRiskTag, PendingDilemma} from '@/common/roguelike/RunDilemmas';
import {paths} from '@/common/app/paths';

export default defineComponent({
  name: 'DilemmaModal',
  props: {
    dilemma: {
      type: Object as PropType<PendingDilemma>,
      required: true,
    },
    playerId: {
      type: String,
      required: true,
    },
    playerMc: {
      type: Number,
      default: 0,
    },
  },
  emits: ['resolved'],
  data() {
    return {
      submitting: false,
      outcomeMsg: '',
      errorMsg: '',
    };
  },
  methods: {
    riskLabel(risk: DilemmaRiskTag): string {
      switch (risk) {
      case 'gamble':
        return '🎲 GAMBLE';
      case 'pact':
        return '⚖️ TRADE-OFF';
      case 'safe':
      default:
        return '🛡️ SAFE';
      }
    },
    async selectChoice(choice: DilemmaChoiceDef): Promise<void> {
      if (this.submitting) {
        return;
      }
      if (choice.mcCost !== undefined && this.playerMc < choice.mcCost) {
        return;
      }
      this.submitting = true;
      this.errorMsg = '';
      try {
        const res = await fetch(`/${paths.API_ROGUELIKE_DILEMMA_CHOICE}`, {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            playerId: this.playerId,
            dilemmaId: this.dilemma.id,
            choiceId: choice.id,
          }),
        });
        const data = await res.json() as {ok?: boolean; outcome?: string; error?: string};
        if (!res.ok || !data.ok) {
          this.errorMsg = data.error ?? 'Failed to resolve dilemma.';
          return;
        }
        this.outcomeMsg = data.outcome ?? 'Dilemma resolved.';
      } catch {
        this.errorMsg = 'Network error resolving dilemma.';
      } finally {
        this.submitting = false;
      }
    },
  },
});
</script>

<style scoped>
.rl-dilemma-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9450;
  background: radial-gradient(circle at center, rgba(16, 22, 42, 0.92) 0%, rgba(5, 7, 16, 0.97) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  overflow-y: auto;
}

.rl-dilemma-modal {
  width: 100%;
  max-width: 680px;
  background: linear-gradient(165deg, #131b31 0%, #0a0f1f 100%);
  border: 2px solid rgba(56, 189, 248, 0.55);
  border-radius: 14px;
  padding: 22px 24px;
  color: #f1f5f9;
  box-shadow: 0 22px 60px rgba(0, 0, 0, 0.72);
}

.rl-dilemma-header {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 12px;
}

.rl-dilemma-icon {
  font-size: 36px;
  line-height: 1;
}

.rl-dilemma-eyebrow {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.9px;
  color: #7dd3fc;
  text-transform: uppercase;
}

.rl-dilemma-title {
  margin: 2px 0 0;
  font-size: 22px;
  font-weight: 800;
  color: #f8fafc;
}

.rl-dilemma-treasury {
  margin-left: auto;
  padding: 6px 12px;
  border-radius: 8px;
  background: rgba(15, 23, 42, 0.85);
  border: 1px solid rgba(148, 163, 184, 0.3);
  text-align: right;
}

.rl-dilemma-treasury-label {
  display: block;
  font-size: 10px;
  font-weight: 700;
  color: #94a3b8;
  letter-spacing: 0.6px;
}

.rl-dilemma-treasury-val {
  font-size: 15px;
  font-weight: 800;
  color: #fde047;
}

.rl-dilemma-narrative {
  margin: 0 0 18px;
  font-size: 14px;
  line-height: 1.55;
  color: #cbd5e1;
  background: rgba(15, 23, 42, 0.55);
  border-left: 3px solid #38bdf8;
  padding: 10px 14px;
  border-radius: 6px;
}

.rl-dilemma-choices {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.rl-dilemma-choice {
  text-align: left;
  padding: 12px 14px;
  border-radius: 10px;
  background: rgba(30, 41, 59, 0.72);
  border: 1px solid rgba(148, 163, 184, 0.35);
  color: #f8fafc;
  cursor: pointer;
  transition: transform 0.12s ease, border-color 0.12s ease, background 0.12s ease;
}

.rl-dilemma-choice:hover:not(:disabled) {
  transform: translateY(-1px);
  background: rgba(30, 41, 59, 0.96);
  border-color: #38bdf8;
}

.rl-dilemma-choice--gamble:hover:not(:disabled) {
  border-color: #f59e0b;
}

.rl-dilemma-choice--pact:hover:not(:disabled) {
  border-color: #c084fc;
}

.rl-dilemma-choice:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.rl-dilemma-choice-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 4px;
}

.rl-dilemma-choice-label {
  font-size: 15px;
  font-weight: 800;
}

.rl-dilemma-risk-pill {
  font-size: 10px;
  font-weight: 800;
  padding: 2px 8px;
  border-radius: 999px;
  letter-spacing: 0.4px;
}

.rl-dilemma-risk-pill--safe {
  background: rgba(34, 197, 94, 0.2);
  color: #86efac;
  border: 1px solid rgba(74, 222, 128, 0.45);
}

.rl-dilemma-risk-pill--gamble {
  background: rgba(245, 158, 11, 0.22);
  color: #fde68a;
  border: 1px solid rgba(251, 191, 36, 0.5);
}

.rl-dilemma-risk-pill--pact {
  background: rgba(168, 85, 247, 0.22);
  color: #e9d5ff;
  border: 1px solid rgba(192, 132, 252, 0.5);
}

.rl-dilemma-choice-desc {
  font-size: 13px;
  color: #cbd5e1;
  line-height: 1.4;
}

.rl-dilemma-choice-lock {
  margin-top: 4px;
  font-size: 11px;
  font-weight: 700;
  color: #fca5a5;
}

.rl-dilemma-outcome {
  text-align: center;
  padding: 16px;
  border-radius: 10px;
  background: rgba(34, 197, 94, 0.12);
  border: 1px solid rgba(74, 222, 128, 0.45);
}

.rl-dilemma-outcome-text {
  font-size: 16px;
  font-weight: 800;
  color: #bbf7d0;
  margin-bottom: 14px;
}

.rl-dilemma-continue-btn {
  padding: 9px 22px;
  border-radius: 8px;
  border: none;
  background: linear-gradient(90deg, #16a34a, #22c55e);
  color: #fff;
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
}

.rl-dilemma-error {
  margin-top: 10px;
  font-size: 13px;
  color: #fca5a5;
}
</style>
