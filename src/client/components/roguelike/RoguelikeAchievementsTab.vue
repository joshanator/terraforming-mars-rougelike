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

    <!-- Compact Achievement Unlock Tree (4 Lanes) -->
    <section class="rl-ach__section">
      <div class="rl-ach__list-header">
        <h4 class="rl-ach__section-title">
          🌳 Achievement Unlock Tree ({{ unlockedNodes.length }} / {{ totalNodes }} Permanent Perks)
        </h4>
      </div>
      <div class="rl-ach__lanes">
        <div v-for="lane in lanes" :key="lane.id" class="rl-ach__lane">
          <div class="rl-ach__lane-title">
            <span>{{ lane.title }}</span>
            <span class="rl-ach__lane-count">{{ laneOwnedCount(lane.nodes) }}/{{ lane.nodes.length }}</span>
          </div>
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
        <h4 class="rl-ach__section-title">
          🎖️ Achievements ({{ unlockedSet.size }} / {{ allAchievements.length }})
        </h4>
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

      <div class="rl-ach__toolbar">
        <input
          v-model="searchQuery"
          type="text"
          class="rl-ach__search"
          placeholder="Search achievements…"
        >
        <div class="rl-ach__categories">
          <button
            type="button"
            class="rl-ach__cat-btn"
            :class="{'rl-ach__cat-btn--active': categoryFilter === 'all'}"
            @click="categoryFilter = 'all'"
          >
            All Categories
          </button>
          <button
            v-for="cat in categories"
            :key="cat.id"
            type="button"
            class="rl-ach__cat-btn"
            :class="{'rl-ach__cat-btn--active': categoryFilter === cat.id}"
            @click="categoryFilter = cat.id"
          >
            {{ cat.icon }} {{ cat.label }}
          </button>
        </div>
        <label class="rl-ach__sort-label">
          Sort
          <select v-model="sortBy" class="rl-ach__select">
            <option value="locked_first">Locked first (hunt next)</option>
            <option value="unlocked_first">Unlocked first</option>
            <option value="points_desc">Points (high → low)</option>
            <option value="points_asc">Points (low → high)</option>
            <option value="category">Category</option>
            <option value="name_asc">Name (A → Z)</option>
          </select>
        </label>
        <span class="rl-ach__shown-count">
          Showing {{ filteredAchievements.length }} of {{ allAchievements.length }}
        </span>
      </div>

      <div v-if="filteredAchievements.length > 0" class="rl-ach__grid">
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
          <div class="rl-ach__card-cat">{{ categoryLabel(ach.category) }}</div>
          <div class="rl-ach__card-desc">{{ ach.description }}</div>
          <div v-if="ach.unlocksProtocol" class="rl-ach__card-protocol">
            🔥 Unlocks Protocol: <strong>{{ protocolName(ach.unlocksProtocol) }}</strong>
          </div>
        </div>
      </div>
      <p v-else class="rl-ach__empty">No achievements match your current filters.</p>
    </section>
  </div>
</template>

<script lang="ts">
import {defineComponent, PropType} from 'vue';
import {RoguelikeProfile} from '@/common/roguelike/Profile';
import {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENT_TREE_NODES,
  ALL_ACHIEVEMENTS,
  AchievementCategory,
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

type AchievementSortOption =
  | 'locked_first'
  | 'unlocked_first'
  | 'points_desc'
  | 'points_asc'
  | 'category'
  | 'name_asc';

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
      categoryFilter: 'all' as 'all' | AchievementCategory,
      sortBy: 'locked_first' as AchievementSortOption,
      searchQuery: '',
      allAchievements: ALL_ACHIEVEMENTS,
      categories: ACHIEVEMENT_CATEGORIES,
      totalNodes: ACHIEVEMENT_TREE_NODES.length,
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
        {
          id: 'operations',
          title: '🃏 Deck & Operations',
          nodes: ACHIEVEMENT_TREE_NODES.filter((n) => n.lane === 'operations'),
        },
      ];
    },
    filteredAchievements(): ReadonlyArray<AchievementDef> {
      const q = this.searchQuery.trim().toLowerCase();
      const filtered = this.allAchievements.filter((a) => {
        if (this.filter === 'protocols' && !a.unlocksProtocol) {
          return false;
        }
        if (this.filter === 'unlocked' && !this.unlockedSet.has(a.id)) {
          return false;
        }
        if (this.filter === 'locked' && this.unlockedSet.has(a.id)) {
          return false;
        }
        if (this.categoryFilter !== 'all' && a.category !== this.categoryFilter) {
          return false;
        }
        if (q.length > 0) {
          const proto = a.unlocksProtocol ? this.protocolName(a.unlocksProtocol).toLowerCase() : '';
          if (
            !a.name.toLowerCase().includes(q) &&
            !a.description.toLowerCase().includes(q) &&
            !proto.includes(q)
          ) {
            return false;
          }
        }
        return true;
      });

      return [...filtered].sort((a, b) => {
        const aUnlocked = this.unlockedSet.has(a.id) ? 1 : 0;
        const bUnlocked = this.unlockedSet.has(b.id) ? 1 : 0;
        switch (this.sortBy) {
        case 'unlocked_first':
          if (bUnlocked !== aUnlocked) return bUnlocked - aUnlocked;
          if (b.points !== a.points) return b.points - a.points;
          return a.name.localeCompare(b.name);
        case 'points_desc':
          if (b.points !== a.points) return b.points - a.points;
          return a.name.localeCompare(b.name);
        case 'points_asc':
          if (a.points !== b.points) return a.points - b.points;
          return a.name.localeCompare(b.name);
        case 'category':
          if (a.category !== b.category) return a.category.localeCompare(b.category);
          if (aUnlocked !== bUnlocked) return aUnlocked - bUnlocked;
          return a.name.localeCompare(b.name);
        case 'name_asc':
          return a.name.localeCompare(b.name);
        case 'locked_first':
        default:
          if (aUnlocked !== bUnlocked) return aUnlocked - bUnlocked;
          if (Boolean(b.unlocksProtocol) !== Boolean(a.unlocksProtocol)) {
            return b.unlocksProtocol ? 1 : -1;
          }
          if (a.points !== b.points) return a.points - b.points;
          return a.name.localeCompare(b.name);
        }
      });
    },
  },
  methods: {
    laneOwnedCount(nodes: ReadonlyArray<AchievementNodeDef>): number {
      return nodes.filter((n) => this.unlockedNodeSet.has(n.id)).length;
    },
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
    categoryLabel(cat: AchievementCategory): string {
      const found = this.categories.find((c) => c.id === cat);
      return found ? `${found.icon} ${found.label}` : cat;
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
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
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

.rl-ach__lane-count {
  font-size: 11px;
  font-weight: 700;
  color: #94a3b8;
}

.rl-ach__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  background: rgba(15, 23, 42, 0.55);
  border: 1px solid rgba(148, 163, 184, 0.22);
}

.rl-ach__search {
  flex: 1 1 180px;
  min-width: 150px;
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  background: rgba(15, 23, 42, 0.8);
  color: #f8fafc;
  font-size: 12px;
}

.rl-ach__categories {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.rl-ach__cat-btn {
  padding: 4px 9px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: rgba(255, 255, 255, 0.04);
  color: #cbd5e1;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
}

.rl-ach__cat-btn--active {
  border-color: #f5c542;
  background: rgba(245, 197, 66, 0.2);
  color: #fde68a;
}

.rl-ach__sort-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #cbd5e1;
}

.rl-ach__select {
  padding: 5px 8px;
  border-radius: 6px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  background: #0f172a;
  color: #f8fafc;
  font-size: 12px;
}

.rl-ach__shown-count {
  margin-left: auto;
  font-size: 11px;
  color: #94a3b8;
}

.rl-ach__card-cat {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.03em;
  color: #94a3b8;
  margin-bottom: 4px;
}

.rl-ach__empty {
  color: #94a3b8;
  font-size: 13px;
  padding: 16px 0;
}
</style>
