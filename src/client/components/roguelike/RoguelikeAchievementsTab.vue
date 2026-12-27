<template>
  <div class="rl-ach">
    <!-- Summary Header -->
    <div class="rl-ach__hero">
      <div>
        <h3 class="rl-ach__title">🏆 Achievements &amp; Permanent Unlock Tree</h3>
        <p class="rl-ach__subtitle">
          Complete milestones across runs to unlock <strong>Mission Protocols</strong> and earn permanent
          <strong>Achievement Points</strong> (kept forever across Ascensions!).
        </p>
      </div>
      <div class="rl-ach__stats">
        <div class="rl-ach__stat-box">
          <span class="rl-ach__stat-label">UNLOCKED</span>
          <span class="rl-ach__stat-val">{{ unlockedSet.size }} / {{ allAchievements.length }}</span>
        </div>
        <div class="rl-ach__stat-box rl-ach__stat-box--gold">
          <span class="rl-ach__stat-label">POINTS AVAILABLE</span>
          <span class="rl-ach__stat-val">{{ availablePoints }} / {{ earnedPoints }}</span>
        </div>
        <div class="rl-ach__stat-box rl-ach__stat-box--heat">
          <span class="rl-ach__stat-label">PROTOCOL CAP</span>
          <span class="rl-ach__stat-val">{{ treeEffects.maxActiveProtocols }} / 6</span>
        </div>
      </div>
    </div>

    <!-- Compact Achievement Unlock Tree (3 Lanes) -->
    <section class="rl-ach__section">
      <h4 class="rl-ach__section-title">🌳 Achievement Unlock Tree (Permanent Across Ascensions)</h4>
      <div class="rl-ach__lanes">
        <div v-for="lane in lanes" :key="lane.id" class="rl-ach__lane">
          <div class="rl-ach__lane-title">{{ lane.title }}</div>
          <div class="rl-ach__lane-nodes">
            <button
              v-for="node in lane.nodes"
              :key="node.id"
              type="button"
              class="rl-ach__node"
              :class="{
                'rl-ach__node--unlocked': unlockedNodeSet.has(node.id),
                'rl-ach__node--available': isNodeAvailable(node.id),
                'rl-ach__node--locked': !unlockedNodeSet.has(node.id) && !isNodeAvailable(node.id),
              }"
              :disabled="!isNodeAvailable(node.id)"
              @click="$emit('unlock-node', node.id)"
            >
              <div class="rl-ach__node-top">
                <span class="rl-ach__node-name">{{ node.icon }} {{ node.name }}</span>
                <span class="rl-ach__node-cost">
                  {{ unlockedNodeSet.has(node.id) ? '✓ OWNED' : `${node.cost} pts` }}
                </span>
              </div>
              <div class="rl-ach__node-desc">{{ node.description }}</div>
              <div
                v-if="!unlockedNodeSet.has(node.id) && !prereqsMet(node)"
                class="rl-ach__node-req"
              >
                Requires: {{ prereqLabels(node) }}
              </div>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Achievements Checklist -->
    <section class="rl-ach__section">
      <div class="rl-ach__list-header">
        <h4 class="rl-ach__section-title">🎖️ Achievements ({{ unlockedSet.size }} / {{ allAchievements.length }})</h4>
        <div class="rl-ach__filters">
          <button
            v-for="f in ['all', 'protocols', 'unlocked', 'locked']"
            :key="f"
            type="button"
            class="rl-ach__filter-btn"
            :class="{'rl-ach__filter-btn--active': filter === f}"
            @click="filter = f"
          >
            {{ filterLabel(f) }}
          </button>
        </div>
      </div>

      <div class="rl-ach__grid">
        <div
          v-for="ach in filteredAchievements"
          :key="ach.id"
          class="rl-ach__card"
          :class="{
            'rl-ach__card--unlocked': unlockedSet.has(ach.id),
            'rl-ach__card--protocol': Boolean(ach.unlocksProtocol),
          }"
        >
          <div class="rl-ach__card-top">
            <span class="rl-ach__card-name">
              {{ unlockedSet.has(ach.id) ? ach.icon : '🔒' }} {{ ach.name }}
            </span>
            <span class="rl-ach__card-pts">
              {{ unlockedSet.has(ach.id) ? '✓ ' : '+' }}{{ ach.points }} pts
            </span>
          </div>
          <div class="rl-ach__card-desc">{{ ach.description }}</div>
          <div v-if="ach.unlocksProtocol" class="rl-ach__card-protocol">
            🔥 Unlocks Protocol: <strong>{{ protocolName(ach.unlocksProtocol) }}</strong>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script lang="ts">
import {defineComponent, PropType} from 'vue';
import {RoguelikeProfile} from '@/common/roguelike/Profile';
import {
  ACHIEVEMENT_TREE_NODES,
  ALL_ACHIEVEMENTS,
  AchievementDef,
  AchievementId,
  AchievementNodeDef,
  AchievementNodeId,
  canUnlockAchievementNode,
  computeAchievementTreeEffects,
  computeAvailableAchievementPoints,
  computeEarnedAchievementPoints,
  getAchievementNode,
} from '@/common/roguelike/Achievements';
import {RunProtocolId, getRunProtocol} from '@/common/roguelike/RunProtocols';

export default defineComponent({
  name: 'RoguelikeAchievementsTab',
  props: {
    profile: {
      type: Object as PropType<RoguelikeProfile>,
      required: true,
    },
  },
  emits: ['unlock-node'],
  data() {
    return {
      filter: 'all' as string,
      allAchievements: ALL_ACHIEVEMENTS,
    };
  },
  computed: {
    unlockedSet(): Set<AchievementId> {
      return new Set(this.profile.unlockedAchievements ?? []);
    },
    unlockedNodes(): AchievementNodeId[] {
      return this.profile.achievementTree?.unlockedNodes ?? [];
    },
    unlockedNodeSet(): Set<AchievementNodeId> {
      return new Set(this.unlockedNodes);
    },
    earnedPoints(): number {
      return computeEarnedAchievementPoints(this.profile.unlockedAchievements);
    },
    availablePoints(): number {
      return computeAvailableAchievementPoints(this.profile.unlockedAchievements, this.unlockedNodes);
    },
    treeEffects() {
      return computeAchievementTreeEffects(this.unlockedNodes);
    },
    lanes(): Array<{id: string; title: string; nodes: AchievementNodeDef[]}> {
      return [
        {
          id: 'protocols',
          title: '🔥 Mission Protocol Cap',
          nodes: ACHIEVEMENT_TREE_NODES.filter((n) => n.lane === 'protocols'),
        },
        {
          id: 'economy',
          title: '🏛️ Colony Foundation & XP',
          nodes: ACHIEVEMENT_TREE_NODES.filter((n) => n.lane === 'economy'),
        },
        {
          id: 'fortune',
          title: '🍀 Fortune & Arcade',
          nodes: ACHIEVEMENT_TREE_NODES.filter((n) => n.lane === 'fortune'),
        },
      ];
    },
    filteredAchievements(): ReadonlyArray<AchievementDef> {
      if (this.filter === 'protocols') {
        return this.allAchievements.filter((a) => Boolean(a.unlocksProtocol));
      }
      if (this.filter === 'unlocked') {
        return this.allAchievements.filter((a) => this.unlockedSet.has(a.id));
      }
      if (this.filter === 'locked') {
        return this.allAchievements.filter((a) => !this.unlockedSet.has(a.id));
      }
      return this.allAchievements;
    },
  },
  methods: {
    isNodeAvailable(nodeId: AchievementNodeId): boolean {
      return canUnlockAchievementNode(nodeId, this.unlockedNodes, this.availablePoints);
    },
    prereqsMet(node: AchievementNodeDef): boolean {
      return node.prerequisites.every((p) => this.unlockedNodeSet.has(p));
    },
    prereqLabels(node: AchievementNodeDef): string {
      return node.prerequisites.map((id) => getAchievementNode(id)?.name ?? id).join(', ');
    },
    protocolName(id: RunProtocolId): string {
      return getRunProtocol(id)?.name ?? id;
    },
    filterLabel(f: string): string {
      switch (f) {
      case 'protocols':
        return '🔥 Protocol Unlocks';
      case 'unlocked':
        return '✓ Unlocked';
      case 'locked':
        return '🔒 Locked';
      default:
        return 'All';
      }
    },
  },
});
</script>

<style scoped>
.rl-ach {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.rl-ach__hero {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  border-radius: 10px;
  background: linear-gradient(135deg, rgba(244, 164, 96, 0.14), rgba(15, 23, 42, 0.72));
  border: 1px solid rgba(244, 164, 96, 0.45);
}

.rl-ach__title {
  margin: 0 0 4px;
  font-size: 20px;
  font-weight: 800;
  color: #f8fafc;
}

.rl-ach__subtitle {
  margin: 0;
  font-size: 13px;
  color: #cbd5e1;
  max-width: 520px;
}

.rl-ach__stats {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.rl-ach__stat-box {
  padding: 8px 12px;
  border-radius: 8px;
  background: rgba(15, 23, 42, 0.85);
  border: 1px solid rgba(148, 163, 184, 0.35);
  text-align: center;
  min-width: 96px;
}

.rl-ach__stat-box--gold {
  border-color: rgba(250, 204, 21, 0.55);
}

.rl-ach__stat-box--heat {
  border-color: rgba(251, 146, 60, 0.55);
}

.rl-ach__stat-label {
  display: block;
  font-size: 10px;
  font-weight: 800;
  color: #94a3b8;
  letter-spacing: 0.5px;
}

.rl-ach__stat-val {
  font-size: 16px;
  font-weight: 900;
  color: #fde047;
}

.rl-ach__section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.rl-ach__section-title {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
  color: #f4a460;
}

.rl-ach__lanes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 14px;
}

.rl-ach__lane {
  background: rgba(15, 23, 42, 0.65);
  border: 1px solid rgba(148, 163, 184, 0.25);
  border-radius: 10px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.rl-ach__lane-title {
  font-size: 13px;
  font-weight: 800;
  color: #e2e8f0;
  padding-bottom: 6px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.2);
}

.rl-ach__lane-nodes {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.rl-ach__node {
  text-align: left;
  padding: 10px 12px;
  border-radius: 8px;
  background: rgba(30, 41, 59, 0.8);
  border: 1px solid rgba(148, 163, 184, 0.35);
  color: #f1f5f9;
  cursor: pointer;
}

.rl-ach__node--unlocked {
  background: rgba(22, 163, 74, 0.2);
  border-color: #4ade80;
  cursor: default;
}

.rl-ach__node--available {
  border-color: #fbbf24;
  box-shadow: 0 0 12px rgba(251, 191, 36, 0.22);
}

.rl-ach__node--available:hover {
  background: rgba(251, 191, 36, 0.16);
}

.rl-ach__node--locked {
  opacity: 0.52;
  cursor: not-allowed;
}

.rl-ach__node-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.rl-ach__node-name {
  font-size: 13px;
  font-weight: 800;
}

.rl-ach__node-cost {
  font-size: 11px;
  font-weight: 800;
  color: #fde047;
}

.rl-ach__node-desc {
  font-size: 12px;
  color: #cbd5e1;
}

.rl-ach__node-req {
  margin-top: 4px;
  font-size: 11px;
  color: #fca5a5;
}

.rl-ach__list-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.rl-ach__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.rl-ach__filter-btn {
  padding: 5px 10px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  background: rgba(15, 23, 42, 0.7);
  color: #cbd5e1;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.rl-ach__filter-btn--active {
  background: rgba(244, 164, 96, 0.28);
  border-color: #f4a460;
  color: #fff;
}

.rl-ach__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 10px;
}

.rl-ach__card {
  padding: 12px 14px;
  border-radius: 9px;
  background: rgba(15, 23, 42, 0.65);
  border: 1px solid rgba(148, 163, 184, 0.25);
  opacity: 0.72;
}

.rl-ach__card--unlocked {
  opacity: 1;
  background: rgba(22, 163, 74, 0.14);
  border-color: rgba(74, 222, 128, 0.55);
}

.rl-ach__card--protocol:not(.rl-ach__card--unlocked) {
  border-color: rgba(251, 146, 60, 0.45);
}

.rl-ach__card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.rl-ach__card-name {
  font-size: 13px;
  font-weight: 800;
  color: #f8fafc;
}

.rl-ach__card-pts {
  font-size: 11px;
  font-weight: 800;
  color: #fde047;
}

.rl-ach__card-desc {
  font-size: 12px;
  color: #cbd5e1;
  line-height: 1.4;
}

.rl-ach__card-protocol {
  margin-top: 6px;
  padding-top: 6px;
  border-top: 1px dashed rgba(251, 146, 60, 0.35);
  font-size: 11px;
  color: #fed7aa;
}
</style>
