/**
 * Cross-run Achievements & Permanent Achievement Unlock Tree
 * for Terraforming Mars Roguelike.
 *
 * Completing achievements between runs grants permanent Achievement Points
 * (kept across Ascensions) to spend in the 4-lane Achievement Unlock Tree —
 * including upgrading your active Mission Protocol slot cap (base 1 -> up to 6)
 * and unlocking permanent cross-ascension economy, fortune, and deck perks.
 *
 * The 6 Mission Protocols are also unlocked by completing signature challenge
 * achievements!
 */

import {RunProtocolId} from './RunProtocols';

export const BASE_MAX_ACTIVE_PROTOCOLS = 1;

export type AchievementCategory = 'terraforming' | 'economy' | 'mastery' | 'arcade' | 'high_stakes';

export const ACHIEVEMENT_CATEGORIES: ReadonlyArray<{id: AchievementCategory; label: string; icon: string}> = [
  {id: 'terraforming', label: 'Terraforming & Runs', icon: '🌍'},
  {id: 'economy', label: 'Economy & Scores', icon: '💰'},
  {id: 'mastery', label: 'Deck & Mastery', icon: '🃏'},
  {id: 'arcade', label: 'Arcade & Relics', icon: '👾'},
  {id: 'high_stakes', label: 'High Stakes & Ascension', icon: '🔥'},
];

export type AchievementId =
  // Protocol-unlocking signature achievements (6)
  | 'ach_lean_colony'
  | 'ach_sky_breaker'
  | 'ach_arcade_ace'
  | 'ach_solar_veteran'
  | 'ach_planet_forger'
  | 'ach_iron_ascendant'
  // Terraforming & Runs (10)
  | 'ach_first_steps'
  | 'ach_veteran_pilot'
  | 'ach_mars_commuter'
  | 'ach_colony_legend'
  | 'ach_win_5'
  | 'ach_win_15'
  | 'ach_win_40'
  | 'ach_grand_architect'
  | 'ach_megacity_planner'
  | 'ach_full_tf_speedrun'
  // Economy & High Scores (9)
  | 'ach_vp_75'
  | 'ach_vp_century'
  | 'ach_vp_150'
  | 'ach_vp_200'
  | 'ach_tr_70'
  | 'ach_tr_85'
  | 'ach_lifetime_tiles_100'
  | 'ach_lifetime_tiles_300'
  | 'ach_lifetime_cards_250'
  // Deck & Mastery (8)
  | 'ach_card_engine'
  | 'ach_card_storm'
  | 'ach_card_master_1'
  | 'ach_card_master'
  | 'ach_card_master_10'
  | 'ach_self_ban_3'
  | 'ach_codex_relics_10'
  | 'ach_codex_relics_25'
  // Arcade, Relics & Contracts (6)
  | 'ach_arcade_5000'
  | 'ach_arcade_all_4'
  | 'ach_contract_hunter'
  | 'ach_contract_sweep'
  | 'ach_relic_collector'
  | 'ach_relic_overlord'
  // High Stakes, Streaks & Ascension (9)
  | 'ach_win_streak_3'
  | 'ach_win_streak_5'
  | 'ach_win_streak_10'
  | 'ach_first_ascension'
  | 'ach_ascension_5'
  | 'ach_ascension_10'
  | 'ach_heat_master'
  | 'ach_heat_max'
  | 'ach_all_protocols';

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
  // ── Protocol-Unlocking Signature Achievements (6) ──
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

  // ── Terraforming & Runs (10) ──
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
    id: 'ach_colony_legend',
    name: 'Colony Legend',
    icon: '🌠',
    category: 'terraforming',
    description: 'Complete 50 lifetime Roguelike runs.',
    points: 3,
  },
  {
    id: 'ach_win_5',
    name: 'Martian Veteran',
    icon: '🏅',
    category: 'terraforming',
    description: 'Win 5 lifetime Roguelike runs.',
    points: 2,
  },
  {
    id: 'ach_win_15',
    name: 'Planetary Governor',
    icon: '🏛️',
    category: 'terraforming',
    description: 'Win 15 lifetime Roguelike runs.',
    points: 3,
  },
  {
    id: 'ach_win_40',
    name: 'Lord of Tharsis',
    icon: '🌋',
    category: 'terraforming',
    description: 'Win 40 lifetime Roguelike runs.',
    points: 4,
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
    id: 'ach_megacity_planner',
    name: 'Megacity Planner',
    icon: '🌆',
    category: 'terraforming',
    description: 'Place 20+ tiles on Mars in a single run.',
    points: 3,
  },
  {
    id: 'ach_full_tf_speedrun',
    name: 'Blitz Terraformer',
    icon: '⚡',
    category: 'terraforming',
    description: 'Achieve a Full Terraform Victory in 10 generations or fewer.',
    points: 4,
  },

  // ── Economy & High Scores (9) ──
  {
    id: 'ach_vp_75',
    name: 'Rising Syndicate',
    icon: '📈',
    category: 'economy',
    description: 'Finish a run with 75+ final Victory Points.',
    points: 1,
  },
  {
    id: 'ach_vp_century',
    name: 'Century Club',
    icon: '🏆',
    category: 'economy',
    description: 'Finish a run with 100+ final Victory Points.',
    points: 2,
  },
  {
    id: 'ach_vp_150',
    name: 'Martian Titan',
    icon: '💎',
    category: 'economy',
    description: 'Finish a run with 150+ final Victory Points.',
    points: 3,
  },
  {
    id: 'ach_vp_200',
    name: 'Galactic Sovereign',
    icon: '👑',
    category: 'economy',
    description: 'Finish a run with 200+ final Victory Points.',
    points: 4,
  },
  {
    id: 'ach_tr_70',
    name: 'Deep Terraforming',
    icon: '🌱',
    category: 'economy',
    description: 'Reach 70+ Terraform Rating in a single run.',
    points: 2,
  },
  {
    id: 'ach_tr_85',
    name: 'Over-Terraformed',
    icon: '🌿',
    category: 'economy',
    description: 'Reach 85+ Terraform Rating in a single run.',
    points: 3,
  },
  {
    id: 'ach_lifetime_tiles_100',
    name: 'Landscape Shaper',
    icon: '🗺️',
    category: 'economy',
    description: 'Place 100+ tiles across all runs.',
    points: 2,
  },
  {
    id: 'ach_lifetime_tiles_300',
    name: 'Continental Builder',
    icon: '🏗️',
    category: 'economy',
    description: 'Place 300+ tiles across all runs.',
    points: 3,
  },
  {
    id: 'ach_lifetime_cards_250',
    name: 'Corporate Machine',
    icon: '🏭',
    category: 'economy',
    description: 'Play 250+ project cards across all runs.',
    points: 2,
  },

  // ── Deck & Mastery (8) ──
  {
    id: 'ach_card_engine',
    name: 'Card Engine',
    icon: '🃏',
    category: 'mastery',
    description: 'Play 18+ project cards in a single run.',
    points: 2,
  },
  {
    id: 'ach_card_storm',
    name: 'Hyper-Engine',
    icon: '🌪️',
    category: 'mastery',
    description: 'Play 28+ project cards in a single run.',
    points: 3,
  },
  {
    id: 'ach_card_master_1',
    name: 'First Favorite',
    icon: '🌟',
    category: 'mastery',
    description: 'Master your first card.',
    points: 1,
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
    id: 'ach_card_master_10',
    name: 'Grand Archivist',
    icon: '📚',
    category: 'mastery',
    description: 'Master 10+ cards in your profile.',
    points: 3,
  },
  {
    id: 'ach_self_ban_3',
    name: 'Deck Trimmer',
    icon: '⛔',
    category: 'mastery',
    description: 'Permanently ban 3+ cards via their Ban Card upgrade.',
    points: 2,
  },
  {
    id: 'ach_codex_relics_10',
    name: 'Relic Scholar',
    icon: '🔎',
    category: 'mastery',
    description: 'Discover 10+ unique Orbital Relics in your Codex.',
    points: 2,
  },
  {
    id: 'ach_codex_relics_25',
    name: 'Vault Curator',
    icon: '🏺',
    category: 'mastery',
    description: 'Discover 25+ unique Orbital Relics in your Codex.',
    points: 3,
  },

  // ── Arcade, Relics & Contracts (6) ──
  {
    id: 'ach_arcade_5000',
    name: 'Arcade Legend',
    icon: '🕹️',
    category: 'arcade',
    description: 'Score 5,000+ points in any Random Event minigame.',
    points: 3,
  },
  {
    id: 'ach_arcade_all_4',
    name: 'Four-Game Polymath',
    icon: '🎮',
    category: 'arcade',
    description: 'Discover and play all 4 Random Event minigames.',
    points: 3,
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
    id: 'ach_contract_sweep',
    name: 'Contractor Supreme',
    icon: '📋',
    category: 'arcade',
    description: 'Complete 3+ Mission Contracts in a single run.',
    points: 3,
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
    id: 'ach_relic_overlord',
    name: 'Artifact Singularity',
    icon: '💠',
    category: 'arcade',
    description: 'Collect 6+ Orbital Relics in a single run.',
    points: 3,
  },

  // ── High Stakes, Streaks & Ascension (9) ──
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
    id: 'ach_win_streak_10',
    name: 'Dynasty of Mars',
    icon: '🦁',
    category: 'high_stakes',
    description: 'Achieve a 10-win streak.',
    points: 4,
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
    id: 'ach_ascension_10',
    name: 'Eternal Sovereign',
    icon: '🪐',
    category: 'high_stakes',
    description: 'Reach Ascension 10.',
    points: 4,
  },
  {
    id: 'ach_heat_master',
    name: 'Crucible Champion',
    icon: '☄️',
    category: 'high_stakes',
    description: 'Win a run with Heat 5+ active.',
    points: 3,
  },
  {
    id: 'ach_heat_max',
    name: 'Inferno Master',
    icon: '🌋',
    category: 'high_stakes',
    description: 'Win a run with Heat 8+ active.',
    points: 4,
  },
  {
    id: 'ach_all_protocols',
    name: 'Protocol Collector',
    icon: '🎖️',
    category: 'high_stakes',
    description: 'Unlock all 6 Mission Protocols.',
    points: 3,
  },
];

const ACHIEVEMENT_MAP = new Map<AchievementId, AchievementDef>(
  ALL_ACHIEVEMENTS.map((a) => [a.id, a]),
);

export function getAchievement(id: AchievementId): AchievementDef | undefined {
  return ACHIEVEMENT_MAP.get(id);
}

// ── Permanent Achievement Unlock Tree (21 nodes across 4 lanes, 123 pts total = 123 earnable pts) ──

export type AchievementNodeId =
  | 'ach_node_protocol_slot_1'
  | 'ach_node_protocol_slot_2'
  | 'ach_node_protocol_slot_3'
  | 'ach_node_protocol_slot_4'
  | 'ach_node_mc_1'
  | 'ach_node_card_1'
  | 'ach_node_exec_reserve'
  | 'ach_node_terraforming_charter'
  | 'ach_node_xp_1'
  | 'ach_node_xp_2'
  | 'ach_node_luck_1'
  | 'ach_node_luck_2'
  | 'ach_node_event_freq'
  | 'ach_node_supply_drop'
  | 'ach_node_mythic_res'
  | 'ach_node_cosmic_jackpot'
  | 'ach_node_card_speed'
  | 'ach_node_ban_slot'
  | 'ach_node_prelude_choice'
  | 'ach_node_extra_contract'
  | 'ach_node_extra_gen';

export type AchievementTreeLane = 'protocols' | 'economy' | 'fortune' | 'operations';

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
  corpChoicesBonus?: number;
  preludeChoicesBonus?: number;
  banSlotsBonus?: number;
  generationBonus?: number;
  luckBonus?: number;
  eventChanceBonus?: number;
  eventRewardBonus?: number;
  supplyDropsBonus?: number;
  contractSlotsBonus?: number;
  contractChoicesBonus?: number;
  cardProgressBonus?: number;
  xpBonus?: number;
}

export interface AchievementTreeState {
  unlockedNodes: AchievementNodeId[];
}

export function createAchievementTreeState(): AchievementTreeState {
  return {unlockedNodes: []};
}

export const ACHIEVEMENT_TREE_NODES: ReadonlyArray<AchievementNodeDef> = [
  // Lane 1: Mission Protocol Capacity (2 + 4 + 7 + 10 = 23 pts)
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
    cost: 7,
    prerequisites: ['ach_node_protocol_slot_2'],
    extraProtocolSlots: 1,
  },
  {
    id: 'ach_node_protocol_slot_4',
    name: 'Protocol Overlord',
    icon: '👑',
    lane: 'protocols',
    description: '+2 Max Active Mission Protocols (Cap: 6 — stack all!)',
    cost: 10,
    prerequisites: ['ach_node_protocol_slot_3'],
    extraProtocolSlots: 2,
  },

  // Lane 2: Permanent Colony Foundation (2 + 4 + 7 + 8 + 3 + 7 = 31 pts)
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
    id: 'ach_node_exec_reserve',
    name: 'Executive Reserve',
    icon: '🏛️',
    lane: 'economy',
    description: '+5 Starting M€ & +1 Corporation Choice permanently.',
    cost: 7,
    prerequisites: ['ach_node_card_1'],
    startingMCBonus: 5,
    corpChoicesBonus: 1,
  },
  {
    id: 'ach_node_terraforming_charter',
    name: 'Terraforming Charter',
    icon: '🌍',
    lane: 'economy',
    description: '+2 Starting TR & +6 Starting M€ permanently across all Ascensions.',
    cost: 8,
    prerequisites: ['ach_node_exec_reserve'],
    startingTRBonus: 2,
    startingMCBonus: 6,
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
    cost: 7,
    prerequisites: ['ach_node_xp_1'],
    xpBonus: 0.25,
    startingTRBonus: 1,
  },

  // Lane 3: Fortune & Arcade Mastery (2 + 5 + 6 + 8 + 8 + 10 = 39 pts)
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
  {
    id: 'ach_node_event_freq',
    name: 'Orbital Frequency',
    icon: '📡',
    lane: 'fortune',
    description: '+8% Random Event Chance & +15% Minigame Rewards.',
    cost: 6,
    prerequisites: ['ach_node_luck_2'],
    eventChanceBonus: 0.08,
    eventRewardBonus: 0.15,
  },
  {
    id: 'ach_node_supply_drop',
    name: 'Orbital Supply Beacon',
    icon: '🎁',
    lane: 'fortune',
    description: '+1 Permanent Orbital Supply Drop per run & +5% Random Event Chance.',
    cost: 8,
    prerequisites: ['ach_node_luck_2'],
    supplyDropsBonus: 1,
    eventChanceBonus: 0.05,
  },
  {
    id: 'ach_node_mythic_res',
    name: 'Mythic Resonance',
    icon: '🔮',
    lane: 'fortune',
    description: '+20 Permanent Luck & +1 Contract Choice per draft.',
    cost: 8,
    prerequisites: ['ach_node_event_freq'],
    luckBonus: 20,
    contractChoicesBonus: 1,
  },
  {
    id: 'ach_node_cosmic_jackpot',
    name: 'Cosmic Jackpot',
    icon: '🌠',
    lane: 'fortune',
    description: '+30% Minigame Rewards & +20% Permanent XP Multiplier.',
    cost: 10,
    prerequisites: ['ach_node_mythic_res'],
    eventRewardBonus: 0.30,
    xpBonus: 0.20,
  },

  // Lane 4: Deck & Operations (3 + 5 + 5 + 5 + 12 = 30 pts)
  {
    id: 'ach_node_card_speed',
    name: 'Card Familiarity',
    icon: '⚡',
    lane: 'operations',
    description: '+25% Permanent Card Progress Speed across all Ascensions.',
    cost: 3,
    prerequisites: [],
    cardProgressBonus: 0.25,
  },
  {
    id: 'ach_node_ban_slot',
    name: 'Wildcard Veto',
    icon: '⛔',
    lane: 'operations',
    description: '+1 Permanent Wildcard Ban Slot across all Ascensions.',
    cost: 5,
    prerequisites: ['ach_node_card_speed'],
    banSlotsBonus: 1,
  },
  {
    id: 'ach_node_prelude_choice',
    name: 'Prelude Logistics',
    icon: '📦',
    lane: 'operations',
    description: '+1 Permanent Prelude Choice per run.',
    cost: 5,
    prerequisites: ['ach_node_ban_slot'],
    preludeChoicesBonus: 1,
  },
  {
    id: 'ach_node_extra_contract',
    name: 'Syndicate Charter',
    icon: '📜',
    lane: 'operations',
    description: '+1 Permanent Mission Contract Slot per run.',
    cost: 5,
    prerequisites: ['ach_node_ban_slot'],
    contractSlotsBonus: 1,
  },
  {
    id: 'ach_node_extra_gen',
    name: 'Orbital Extension',
    icon: '⏳',
    lane: 'operations',
    description: '+1 Permanent Generation on every Roguelike run!',
    cost: 12,
    prerequisites: ['ach_node_prelude_choice', 'ach_node_extra_contract'],
    generationBonus: 1,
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
  corpChoicesBonus: number;
  preludeChoicesBonus: number;
  banSlotsBonus: number;
  generationBonus: number;
  luckBonus: number;
  eventChanceBonus: number;
  eventRewardBonus: number;
  supplyDropsBonus: number;
  contractSlotsBonus: number;
  contractChoicesBonus: number;
  cardProgressMultiplier: number;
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
  let corpChoicesBonus = 0;
  let preludeChoicesBonus = 0;
  let banSlotsBonus = 0;
  let generationBonus = 0;
  let luckBonus = 0;
  let eventChanceBonus = 0;
  let eventRewardBonus = 0;
  let supplyDropsBonus = 0;
  let contractSlotsBonus = 0;
  let contractChoicesBonus = 0;
  let cardProgressBonus = 0;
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
    corpChoicesBonus += node.corpChoicesBonus ?? 0;
    preludeChoicesBonus += node.preludeChoicesBonus ?? 0;
    banSlotsBonus += node.banSlotsBonus ?? 0;
    generationBonus += node.generationBonus ?? 0;
    luckBonus += node.luckBonus ?? 0;
    eventChanceBonus += node.eventChanceBonus ?? 0;
    eventRewardBonus += node.eventRewardBonus ?? 0;
    supplyDropsBonus += node.supplyDropsBonus ?? 0;
    contractSlotsBonus += node.contractSlotsBonus ?? 0;
    contractChoicesBonus += node.contractChoicesBonus ?? 0;
    cardProgressBonus += node.cardProgressBonus ?? 0;
    xpBonus += node.xpBonus ?? 0;
  }

  return {
    extraProtocolSlots,
    maxActiveProtocols: BASE_MAX_ACTIVE_PROTOCOLS + extraProtocolSlots,
    startingMCBonus,
    startingCardBonus,
    startingTRBonus,
    corpChoicesBonus,
    preludeChoicesBonus,
    banSlotsBonus,
    generationBonus,
    luckBonus,
    eventChanceBonus,
    eventRewardBonus,
    supplyDropsBonus,
    contractSlotsBonus,
    contractChoicesBonus,
    cardProgressMultiplier: 1 + cardProgressBonus,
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
  lifetimeTilesPlaced?: number;
  lifetimeCardsPlayed?: number;
  selfBannedCardCount?: number;
  discoveredRelicsCount?: number;
  discoveredEventsCount?: number;
  discoveredProtocolsCount?: number;
  runWon?: boolean;
  fullTerraformWin?: boolean;
  anyGlobalMaxed?: boolean;
  runGenerations?: number;
  runTR?: number;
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

  // Lifetime runs & wins
  if (input.totalRuns >= 1) grant('ach_first_steps');
  if (input.totalRuns >= 5) grant('ach_veteran_pilot');
  if (input.totalRuns >= 20) grant('ach_mars_commuter');
  if (input.totalRuns >= 50) grant('ach_colony_legend');
  if (input.totalWins >= 5) grant('ach_win_5');
  if (input.totalWins >= 15) grant('ach_win_15');
  if (input.totalWins >= 40) grant('ach_win_40');

  // Streaks & ascensions
  if (input.longestWinStreak >= 3) grant('ach_win_streak_3');
  if (input.longestWinStreak >= 5) grant('ach_win_streak_5');
  if (input.longestWinStreak >= 10) grant('ach_win_streak_10');
  if (input.ascensionCount >= 1) grant('ach_first_ascension');
  if (input.ascensionCount >= 5) grant('ach_ascension_5');
  if (input.ascensionCount >= 10) grant('ach_ascension_10');

  // Mastery, bans & codex
  if (input.masteredCardCount >= 1) grant('ach_card_master_1');
  if (input.masteredCardCount >= 3) grant('ach_card_master');
  if (input.masteredCardCount >= 10) grant('ach_card_master_10');
  if ((input.selfBannedCardCount ?? 0) >= 3) grant('ach_self_ban_3');
  if ((input.discoveredRelicsCount ?? 0) >= 10) grant('ach_codex_relics_10');
  if ((input.discoveredRelicsCount ?? 0) >= 25) grant('ach_codex_relics_25');
  if ((input.discoveredEventsCount ?? 0) >= 4) grant('ach_arcade_all_4');
  if ((input.lifetimeTilesPlaced ?? 0) >= 100) grant('ach_lifetime_tiles_100');
  if ((input.lifetimeTilesPlaced ?? 0) >= 300) grant('ach_lifetime_tiles_300');
  if ((input.lifetimeCardsPlayed ?? 0) >= 250) grant('ach_lifetime_cards_250');

  // Protocol-unlocking signature challenges
  if ((input.runCardsPlayed ?? 0) >= 12 || input.runWon || input.totalWins >= 1) {
    grant('ach_lean_colony');
  }
  if (input.anyGlobalMaxed) {
    grant('ach_sky_breaker');
  }
  if ((input.minigameHighScore ?? 0) >= 2800) {
    grant('ach_arcade_ace');
  }
  if ((input.minigameHighScore ?? 0) >= 5000) {
    grant('ach_arcade_5000');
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

  // Single-run feats
  if ((input.runCardsPlayed ?? 0) >= 18) grant('ach_card_engine');
  if ((input.runCardsPlayed ?? 0) >= 28) grant('ach_card_storm');
  if ((input.runTilesPlaced ?? 0) >= 12) grant('ach_grand_architect');
  if ((input.runTilesPlaced ?? 0) >= 20) grant('ach_megacity_planner');
  if (input.runWon && input.fullTerraformWin && (input.runGenerations ?? 99) <= 10) {
    grant('ach_full_tf_speedrun');
  }
  if ((input.runFinalVP ?? 0) >= 75) grant('ach_vp_75');
  if ((input.runFinalVP ?? 0) >= 100) grant('ach_vp_century');
  if ((input.runFinalVP ?? 0) >= 150) grant('ach_vp_150');
  if ((input.runFinalVP ?? 0) >= 200) grant('ach_vp_200');
  if ((input.runTR ?? 0) >= 70) grant('ach_tr_70');
  if ((input.runTR ?? 0) >= 85) grant('ach_tr_85');
  if ((input.runContractsCompleted ?? 0) >= 2) grant('ach_contract_hunter');
  if ((input.runContractsCompleted ?? 0) >= 3) grant('ach_contract_sweep');
  if ((input.runRelicsCount ?? 0) >= 4) grant('ach_relic_collector');
  if ((input.runRelicsCount ?? 0) >= 6) grant('ach_relic_overlord');
  if (input.runWon && (input.activeProtocolHeat ?? 0) >= 5) grant('ach_heat_master');
  if (input.runWon && (input.activeProtocolHeat ?? 0) >= 8) grant('ach_heat_max');

  // Check if all 6 Mission Protocols are now unlocked (including any just granted above)
  const totalProtocolsUnlocked = (input.discoveredProtocolsCount ?? 0) + newlyUnlockedProtocols.length;
  if (totalProtocolsUnlocked >= 6) {
    grant('ach_all_protocols');
  }

  return {newlyUnlocked, newlyUnlockedProtocols};
}
