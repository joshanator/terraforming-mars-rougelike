<template>
  <div class="rl-guide-backdrop" role="dialog" aria-modal="true" aria-label="Roguelike Field Guide" @click.self="$emit('close')">
    <div class="rl-guide-modal">
      <div class="rl-guide-header">
        <div>
          <div class="rl-guide-kicker">TERRAFORMING MARS ROGUELIKE</div>
          <h2 class="rl-guide-title">📖 Field Guide &amp; Mechanics</h2>
        </div>
        <button type="button" class="rl-guide-close" aria-label="Close guide" @click="$emit('close')">×</button>
      </div>

      <div class="rl-guide-tabs" role="tablist">
        <button
          v-for="sec in sections"
          :key="sec.id"
          type="button"
          role="tab"
          class="rl-guide-tab"
          :class="{'rl-guide-tab--active': activeSection === sec.id}"
          :aria-selected="activeSection === sec.id"
          @click="activeSection = sec.id"
        >
          <span>{{ sec.icon }}</span> {{ sec.label }}
        </button>
      </div>

      <div class="rl-guide-body">
        <div
          v-for="item in activeTutorials"
          :key="item.id"
          class="rl-guide-card"
        >
          <div class="rl-guide-card-head">
            <span class="rl-guide-card-icon">{{ item.icon }}</span>
            <div>
              <h3 class="rl-guide-card-title">{{ item.title }}</h3>
              <p class="rl-guide-card-sub">{{ item.subtitle }}</p>
            </div>
          </div>
          <ul class="rl-guide-bullets">
            <li v-for="(bullet, idx) in item.bullets" :key="idx">{{ bullet }}</li>
          </ul>
          <div class="rl-guide-tip">
            <strong>Tip:</strong> {{ item.tip }}
          </div>
        </div>
      </div>

      <div class="rl-guide-footer">
        <span class="rl-guide-footer-note">
          Guest profiles stay private to your browser. Sign in with Google anytime to sync across devices.
        </span>
        <button type="button" class="rl-guide-done-btn" @click="$emit('close')">Got it</button>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import {defineComponent} from 'vue';
import {
  MECHANIC_GUIDE_SECTIONS,
  MECHANIC_TUTORIALS,
  MechanicGuideSection,
  MechanicTutorialDef,
} from '@/common/roguelike/MechanicTutorials';

export default defineComponent({
  name: 'RoguelikeGuideModal',
  props: {
    initialSection: {
      type: String as () => 'core' | 'in_run' | 'meta',
      default: 'core',
    },
  },
  emits: ['close'],
  data() {
    return {
      activeSection: this.initialSection as 'core' | 'in_run' | 'meta',
    };
  },
  computed: {
    sections(): ReadonlyArray<MechanicGuideSection> {
      return MECHANIC_GUIDE_SECTIONS;
    },
    activeTutorials(): ReadonlyArray<MechanicTutorialDef> {
      const sec = this.sections.find((s) => s.id === this.activeSection) ?? this.sections[0];
      return sec.tutorialIds.map((id) => MECHANIC_TUTORIALS[id]);
    },
  },
});
</script>

<style scoped>
.rl-guide-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(5, 8, 16, 0.84);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.rl-guide-modal {
  width: 100%;
  max-width: 720px;
  max-height: 88vh;
  display: flex;
  flex-direction: column;
  background: #141926;
  color: #e8edf7;
  border: 1px solid rgba(245, 197, 66, 0.35);
  border-radius: 14px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.65);
  overflow: hidden;
}

.rl-guide-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.rl-guide-kicker {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: #f5c542;
}

.rl-guide-title {
  margin: 2px 0 0;
  font-size: 20px;
  font-weight: 700;
  color: #fff;
}

.rl-guide-close {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: #e8edf7;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
}

.rl-guide-close:hover {
  background: rgba(255, 255, 255, 0.16);
}

.rl-guide-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.03);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.rl-guide-tab {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: #cbd5e1;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.rl-guide-tab--active {
  background: rgba(245, 197, 66, 0.18);
  border-color: #f5c542;
  color: #ffe28a;
}

.rl-guide-body {
  padding: 16px 20px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.rl-guide-card {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  padding: 14px 16px;
}

.rl-guide-card-head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 8px;
}

.rl-guide-card-icon {
  font-size: 24px;
  line-height: 1.1;
}

.rl-guide-card-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #fff;
}

.rl-guide-card-sub {
  margin: 2px 0 0;
  font-size: 13px;
  color: #94a3b8;
}

.rl-guide-bullets {
  margin: 8px 0 10px;
  padding-left: 18px;
  font-size: 13px;
  line-height: 1.5;
  color: #dce4f2;
}

.rl-guide-bullets li {
  margin-bottom: 4px;
}

.rl-guide-tip {
  font-size: 12px;
  color: #fde68a;
  background: rgba(245, 197, 66, 0.1);
  border-left: 3px solid #f5c542;
  padding: 6px 10px;
  border-radius: 4px;
}

.rl-guide-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 12px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(0, 0, 0, 0.2);
}

.rl-guide-footer-note {
  font-size: 12px;
  color: #94a3b8;
}

.rl-guide-done-btn {
  background: #f5c542;
  color: #111827;
  border: none;
  border-radius: 8px;
  padding: 7px 18px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.rl-guide-done-btn:hover {
  background: #ffd666;
}
</style>
