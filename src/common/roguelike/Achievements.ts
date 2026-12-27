/**
 * Cross-run Achievements & Compact Achievement Unlock Tree
 * for Terraforming Mars Roguelike.
 *
 * Completing achievements between runs grants permanent Achievement Points
 * (kept across Ascensions) to spend in the compact Achievement Unlock Tree —
 * including upgrading your active Mission Protocol slot cap (base 1 -> up to 6)
 * and unlocking permanent cross-ascension perks.
 *
 * The 6 Mission Protocols are also unlocked by completing signature challenge
 * achievements!
 */

import {RunProtocolId} from './RunProtocols';

export const BASE_MAX_ACTIVE_PROTOCOLS = 1;

export type AchievementCategory = 'terraforming' | 'mastery' | 'arcade' | 'high_stakes';

export type AchievementId =
  | 'ach_first_steps'
  | 'ach_lean_colony'
  | 'ach_sky_breaker'
  | 'ach_arcade_ace'
  | 'ach_solar_veteran'
  | 'ach_planet_forger'
  | 'ach_iron_ascendant'
  | 'ach_veteran_pilot'
  | 'ach_mars_commuter'
  | 'ach_win_streak_3'
  | 'ach_win_streak_5'
  | 'ach_card_engine'
  | 'ach_grand_architect'
  | 'ach_vp_century'
  | 'ach_contract_hunter'
  | 'ach_relic_collector'
  | 'ach_card_master'
  | 'ach_first_ascension'
  | 'ach_ascension_5'
  | 'ach_heat_master';

export interface AchievementDef {
  id: AchievementId;
  name: string;
  icon: string;
  category: AchievementCategory;
  description: string;
  points: number;
  /** Optional Mission Protocol permanently discovered when this achievement is earned */
  unlocksProtocol?: RunProtocolId;
}

export const ALL_ACHIEVEMENTS: ReadonlyArray<AchievementDef> = [
  // ── Protocol-Unlocking Signature Achievements ──
  {
    id: 'ach_lean_colony',
    name: 'Lean Operations',
    icon: '💸',
    category: 'mastery',
    description: 'Play 12+ project cards in a single run (or win any run).',
    points: 2,
    unlocksProtocol: 'protocol_austerity',
  },
  {
    id: 'ach_sky_breaker',
    name: 'Atmosphere Architect',
    icon: '🌫️',
    category: 'terraforming',
    description: 'Max out Temperature, Oxygen, or Oceans during a single run.',
    points: 2,
    unlocksProtocol: 'protocol_thin_atmosphere',
  },
  {
    id: 'ach_arcade_ace',
    name: 'Orbital Arcade Ace',
    icon: '👾',
    category: 'arcade',
    description: 'Score 2,800+ points in any Random Event minigame.',
    points: 2,
    unlocksProtocol: 'protocol_overclocked_hazards',
  },
  {
    id: 'ach_solar_veteran',
    name: 'Martian Conqueror',
    icon: '☀️',
    category: 'terraforming',
    description: 'Win your first Roguelike run (63+ TR or Full Terraform).',
    points: 2,
    unlocksProtocol: 'protocol_solar_storm',
  },
  {
    id: 'ach_planet_forger',
    name: 'World Forger',
    icon: '🌍',
    category: 'high_stakes',
    description: 'Achieve a Full Terraform Victory, or win a run with a Mission Protocol active.',
    points: 3,
    unlocksProtocol: 'protocol_compressed_orbit',
  },
  {
    id: 'ach_iron_ascendant',
    name: 'Iron Ascendant',
    icon: '🛡️',
    category: 'high_stakes',
    description: 'Win a run at Heat 3+, or reach Ascension 2.',
    points: 3,
    unlocksProtocol: 'protocol_ironman_draft',
  },

  // ── General Progression & Challenge Achievements ──
  {
    id: 'ach_first_steps',
    name: 'First Footprint',
    icon: '🚀',
    category: 'terraforming',
    description: 'Complete your first Roguelike run.',
    points: 1,
  },
  {
    id: 'ach_veteran_pilot',
    name: 'Seasoned Pilot',
    icon: '🛰️',
    category: 'terraforming',
    description: 'Complete 5 lifetime Roguelike runs.',
    points: 1,
  },
  {
    id: 'ach_mars_commuter',
    name: 'Red Planet Regular',
    icon: '🪐',
    category: 'terraforming',
    description: 'Complete 20 lifetime Roguelike runs.',
    points: 2,
  },
  {
    id: 'ach_win_streak_3',
    name: 'Hot Streak',
    icon: '🔥',
    category: 'high_stakes',
    description: 'Achieve a 3-win streak.',
    points: 2,
  },
  {
    id: 'ach_win_streak_5',
    name: 'Unstoppable Colony',
    icon: '👑',
    category: 'high_stakes',
    description: 'Achieve a 5-win streak.',
    points: 3,
  },
  {
    id: 'ach_card_engine',
    name: 'Card Engine',
    icon: '🃏',
    category: 'mastery',
    description: 'Play 18+ project cards in a single run.',
    points: 2,
  },
  {
    id: 'ach_grand_architect',
    name: 'Grand Architect',
    icon: '🏙️',
    category: 'terraforming',
    description: 'Place 12+ tiles on Mars in a single run.',
    points: 2,
  },
  {
    id: 'ach_vp_century',
    name: 'Century Club',
    icon: '🏆',
    category: 'mastery',
    description: 'Finish a run with 100+ final Victory Points.',
    points: 2,
  },
  {
    id: 'ach_contract_hunter',
    name: 'Bounty Hunter',
    icon: '📜',
    category: 'arcade',
    description: 'Complete 2+ Mission Contracts in a single run.',
    points: 2,
  },
  {
    id: 'ach_relic_collector',
    name: 'Relic Hoarder',
    icon: '🎁',
    category: 'arcade',
    description: 'Collect 4+ Orbital Relics in a single run.',
    points: 2,
  },
  {
    id: 'ach_card_master',
    name: 'Deck Master',
    icon: '⭐',
    category: 'mastery',
    description: 'Master 3+ cards in your profile.',
    points: 2,
  },
  {
    id: 'ach_first_ascension',
    name: 'Beyond Mars',
    icon: '✨',
    category: 'high_stakes',
    description: 'Perform your first Ascension.',
    points: 2,
  },
  {
    id: 'ach_ascension_5',
    name: 'Deep Orbit Veteran',
    icon: '🌌',
    category: 'high_stakes',
    description: 'Reach Ascension 5.',
    points: 3,
  },
  {
    id: 'ach_heat_master',
    name: 'Crucible Champion',
    icon: '☄️',
    category: 'high_stakes',
    description: 'Win a run with Heat 5+ active.',
    points: 3,
  },
];

const ACHIEVEMENT_MAP = new Map<AchievementId, AchievementDef>(
  ALL_ACHIEVEMENTS.map((a) => [a.id, a]),
);

export function getAchievement(id: AchievementId): AchievementDef | undefined {
  return ACHIEVEMENT_MAP.get(id);
}

// ── Compact Achievement Unlock Tree (10 permanent cross-ascension nodes) ──

export type AchievementNodeId =
  | 'ach_node_protocol_slot_1'
  | 'ach_node_protocol_slot_2'
  | 'ach_node_protocol_slot_3'
  | 'ach_node_protocol_slot_4'
  | 'ach_node_mc_1'
  | 'ach_node_card_1'
  | 'ach_node_luck_1'
  | 'ach_node_luck_2'
  | 'ach_node_xp_1'
  | 'ach_node_xp_2';

export type AchievementTreeLane = 'protocols' | 'economy' | 'fortune';

export interface AchievementNodeDef {
  id: AchievementNodeId;
  name: string;
  icon: string;
  lane: AchievementTreeLane;
  description: string;
  cost: number;
  prerequisites: ReadonlyArray<AchievementNodeId>;
  extraProtocolSlots?: number;
  startingMCBonus?: number;
  startingCardBonus?: number;
  startingTRBonus?: number;
  luckBonus?: number;
  eventRewardBonus?: number;
  xpBonus?: number;
}

export interface AchievementTreeState {
  unlockedNodes: AchievementNodeId[];
}

export function createAchievementTreeState(): AchievementTreeState {
  return {unlockedNodes: []};
}

export const ACHIEVEMENT_TREE_NODES: ReadonlyArray<AchievementNodeDef> = [
  // Lane 1: Mission Protocol Capacity (Base 1 -> 2 -> 3 -> 4 -> 6)
  {
    id: 'ach_node_protocol_slot_1',
    name: 'Protocol Conduit I',
    icon: '🔥',
    lane: 'protocols',
    description: '+1 Max Active Mission Protocol (Cap: 2)',
    cost: 2,
    prerequisites: [],
    extraProtocolSlots: 1,
  },
  {
    id: 'ach_node_protocol_slot_2',
    name: 'Protocol Conduit II',
    icon: '🔥',
    lane: 'protocols',
    description: '+1 Max Active Mission Protocol (Cap: 3)',
    cost: 4,
    prerequisites: ['ach_node_protocol_slot_1'],
    extraProtocolSlots: 1,
  },
  {
    id: 'ach_node_protocol_slot_3',
    name: 'Protocol Conduit III',
    icon: '🔥',
    lane: 'protocols',
    description: '+1 Max Active Mission Protocol (Cap: 4)',
    cost: 6,
    prerequisites: ['ach_node_protocol_slot_2'],
    extraProtocolSlots: 1,
  },
  {
    id: 'ach_node_protocol_slot_4',
    name: 'Protocol Overlord',
    icon: '👑',
    lane: 'protocols',
    description: '+2 Max Active Mission Protocols (Cap: 6 — stack all!)',
    cost: 8,
    prerequisites: ['ach_node_protocol_slot_3'],
    extraProtocolSlots: 2,
  },

  // Lane 2: Permanent Colony Foundation
  {
    id: 'ach_node_mc_1',
    name: 'Founder\'s Stipend',
    icon: '💰',
    lane: 'economy',
    description: '+3 Starting M€ permanently across all Ascensions.',
    cost: 2,
    prerequisites: [],
    startingMCBonus: 3,
  },
  {
    id: 'ach_node_card_1',
    name: 'Archive Access',
    icon: '🃏',
    lane: 'economy',
    description: '+1 Starting Project Card permanently across all Ascensions.',
    cost: 4,
    prerequisites: ['ach_node_mc_1'],
    startingCardBonus: 1,
  },
  {
    id: 'ach_node_xp_1',
    name: 'Hall of Fame I',
    icon: '⭐',
    lane: 'economy',
    description: '+15% Permanent XP Multiplier across all Ascensions.',
    cost: 3,
    prerequisites: ['ach_node_protocol_slot_1'],
    xpBonus: 0.15,
  },
  {
    id: 'ach_node_xp_2',
    name: 'Hall of Fame II',
    icon: '🌟',
    lane: 'economy',
    description: '+25% Permanent XP Multiplier & +1 Starting TR.',
    cost: 6,
    prerequisites: ['ach_node_xp_1'],
    xpBonus: 0.25,
    startingTRBonus: 1,
  },

  // Lane 3: Fortune & Arcade Mastery
  {
    id: 'ach_node_luck_1',
    name: 'Lucky Compass',
    icon: '🍀',
    lane: 'fortune',
    description: '+8 Permanent Luck across all Ascensions.',
    cost: 2,
    prerequisites: [],
    luckBonus: 8,
  },
  {
    id: 'ach_node_luck_2',
    name: 'Fortune\'s Favor',
    icon: '💎',
    lane: 'fortune',
    description: '+15 Permanent Luck & +15% Minigame Rewards.',
    cost: 5,
    prerequisites: ['ach_node_luck_1'],
    luckBonus: 15,
    eventRewardBonus: 0.15,
  },
];

const NODE_MAP = new Map<AchievementNodeId, AchievementNodeDef>(
  ACHIEVEMENT_TREE_NODES.map((n) => [n.id, n]),
);

export function getAchievementNode(id: AchievementNodeId): AchievementNodeDef | undefined {
  return NODE_MAP.get(id);
}

export function computeEarnedAchievementPoints(unlockedIds: ReadonlyArray<AchievementId> | undefined): number {
  if (!unlockedIds) {
    return 0;
  }
  const seen = new Set(unlockedIds);
  let total = 0;
  for (const id of seen) {
    const def = ACHIEVEMENT_MAP.get(id);
    if (def) {
      total += def.points;
    }
  }
  return total;
}

export function computeSpentAchievementPoints(unlockedNodes: ReadonlyArray<AchievementNodeId> | undefined): number {
  if (!unlockedNodes) {
    return 0;
  }
  const seen = new Set(unlockedNodes);
  let spent = 0;
  for (const id of seen) {
    const node = NODE_MAP.get(id);
    if (node) {
      spent += node.cost;
    }
  }
  return spent;
}

export function computeAvailableAchievementPoints(
  unlockedAchievements: ReadonlyArray<AchievementId> | undefined,
  unlockedNodes: ReadonlyArray<AchievementNodeId> | undefined,
): number {
  return Math.max(0, computeEarnedAchievementPoints(unlockedAchievements) - computeSpentAchievementPoints(unlockedNodes));
}

export function canUnlockAchievementNode(
  nodeId: AchievementNodeId,
  unlockedNodes: ReadonlyArray<AchievementNodeId>,
  availablePoints: number,
): boolean {
  const node = NODE_MAP.get(nodeId);
  if (!node) {
    return false;
  }
  const owned = new Set(unlockedNodes);
  if (owned.has(nodeId)) {
    return false;
  }
  if (availablePoints < node.cost) {
    return false;
  }
  return node.prerequisites.every((p) => owned.has(p));
}

export interface AchievementTreeEffects {
  extraProtocolSlots: number;
  maxActiveProtocols: number;
  startingMCBonus: number;
  startingCardBonus: number;
  startingTRBonus: number;
  luckBonus: number;
  eventRewardBonus: number;
  xpMultiplier: number;
}

export function computeAchievementTreeEffects(
  unlockedNodes: ReadonlyArray<AchievementNodeId> | undefined,
): AchievementTreeEffects {
  const seen = new Set(unlockedNodes ?? []);
  let extraProtocolSlots = 0;
  let startingMCBonus = 0;
  let startingCardBonus = 0;
  let startingTRBonus = 0;
  let luckBonus = 0;
  let eventRewardBonus = 0;
  let xpBonus = 0;

  for (const id of seen) {
    const node = NODE_MAP.get(id);
    if (!node) {
      continue;
    }
    extraProtocolSlots += node.extraProtocolSlots ?? 0;
    startingMCBonus += node.startingMCBonus ?? 0;
    startingCardBonus += node.startingCardBonus ?? 0;
    startingTRBonus += node.startingTRBonus ?? 0;
    luckBonus += node.luckBonus ?? 0;
    eventRewardBonus += node.eventRewardBonus ?? 0;
    xpBonus += node.xpBonus ?? 0;
  }

  return {
    extraProtocolSlots,
    maxActiveProtocols: BASE_MAX_ACTIVE_PROTOCOLS + extraProtocolSlots,
    startingMCBonus,
    startingCardBonus,
    startingTRBonus,
    luckBonus,
    eventRewardBonus,
    xpMultiplier: 1 + xpBonus,
  };
}

export interface AchievementCheckInput {
  alreadyUnlocked: ReadonlyArray<AchievementId>;
  totalRuns: number;
  totalWins: number;
  longestWinStreak: number;
  ascensionCount: number;
  masteredCardCount: number;
  runWon?: boolean;
  fullTerraformWin?: boolean;
  anyGlobalMaxed?: boolean;
  runCardsPlayed?: number;
  runTilesPlaced?: number;
  runFinalVP?: number;
  runContractsCompleted?: number;
  runRelicsCount?: number;
  activeProtocolCount?: number;
  activeProtocolHeat?: number;
  minigameHighScore?: number;
}

export function evaluateAchievements(input: AchievementCheckInput): {
  newlyUnlocked: AchievementId[];
  newlyUnlockedProtocols: RunProtocolId[];
} {
  const owned = new Set<AchievementId>(input.alreadyUnlocked);
  const newlyUnlocked: AchievementId[] = [];
  const newlyUnlockedProtocols: RunProtocolId[] = [];

  const grant = (id: AchievementId) => {
    if (!owned.has(id)) {
      owned.add(id);
      newlyUnlocked.push(id);
      const def = ACHIEVEMENT_MAP.get(id);
      if (def?.unlocksProtocol) {
        newlyUnlockedProtocols.push(def.unlocksProtocol);
      }
    }
  };

  if (input.totalRuns >= 1) grant('ach_first_steps');
  if (input.totalRuns >= 5) grant('ach_veteran_pilot');
  if (input.totalRuns >= 20) grant('ach_mars_commuter');
  if (input.longestWinStreak >= 3) grant('ach_win_streak_3');
  if (input.longestWinStreak >= 5) grant('ach_win_streak_5');
  if (input.masteredCardCount >= 3) grant('ach_card_master');
  if (input.ascensionCount >= 1) grant('ach_first_ascension');
  if (input.ascensionCount >= 5) grant('ach_ascension_5');

  if ((input.runCardsPlayed ?? 0) >= 12 || input.runWon || input.totalWins >= 1) {
    grant('ach_lean_colony');
  }
  if (input.anyGlobalMaxed) {
    grant('ach_sky_breaker');
  }
  if ((input.minigameHighScore ?? 0) >= 2800) {
    grant('ach_arcade_ace');
  }
  if (input.runWon || input.totalWins >= 1) {
    grant('ach_solar_veteran');
  }
  if ((input.runWon && input.fullTerraformWin) || (input.runWon && (input.activeProtocolCount ?? 0) >= 1)) {
    grant('ach_planet_forger');
  }
  if (input.ascensionCount >= 2 || (input.runWon && (input.activeProtocolHeat ?? 0) >= 3)) {
    grant('ach_iron_ascendant');
  }
  if ((input.runCardsPlayed ?? 0) >= 18) {
    grant('ach_card_engine');
  }
  if ((input.runTilesPlaced ?? 0) >= 12) {
    grant('ach_grand_architect');
  }
  if ((input.runFinalVP ?? 0) >= 100) {
    grant('ach_vp_century');
  }
  if ((input.runContractsCompleted ?? 0) >= 2) {
    grant('ach_contract_hunter');
  }
  if ((input.runRelicsCount ?? 0) >= 4) {
    grant('ach_relic_collector');
  }
  if (input.runWon && (input.activeProtocolHeat ?? 0) >= 5) {
    grant('ach_heat_master');
  }

  return {newlyUnlocked, newlyUnlockedProtocols};
}
