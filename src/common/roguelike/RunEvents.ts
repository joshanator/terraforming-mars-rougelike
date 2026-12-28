/**
 * Random events system for the Terraforming Mars Roguelike mode.
 *
 * Supports multiple interactive arcade minigames:
 *  - Mars Defense (pixel Space Invaders)
 *  - Asteroid Sweeper (deep-space Minesweeper with rare buried Relics)
 *  - Solar Flare Runner (orbital skimmer pod dodger/collector)
 *
 * At the start of each generation's action phase (Gen 2+, or Gen 1+ in debug mode),
 * a roguelike run rolls against the player's effective event chance.
 */

export const RunEventType = {
  MARS_DEFENSE: 'mars_defense',
  ASTEROID_SWEEPER: 'asteroid_sweeper',
  SOLAR_FLARE: 'solar_flare',
  ORBITAL_BREAKER: 'orbital_breaker',
} as const;
export type RunEventType = typeof RunEventType[keyof typeof RunEventType];

export const ALL_RUN_EVENT_TYPES: ReadonlyArray<RunEventType> = [
  RunEventType.MARS_DEFENSE,
  RunEventType.ASTEROID_SWEEPER,
  RunEventType.SOLAR_FLARE,
  RunEventType.ORBITAL_BREAKER,
];

export const RUN_EVENT_LABELS: Record<RunEventType, string> = {
  mars_defense: 'Mars Defense',
  asteroid_sweeper: 'Asteroid Sweeper',
  solar_flare: 'Solar Flare Runner',
  orbital_breaker: 'Orbital Breaker',
};

/** Base per-generation random event chance (rare by default; upgradeable in the trees). */
export const BASE_RANDOM_EVENT_CHANCE = 0.015;

/** Hard cap on per-generation random event chance in normal (non-debug) runs. */
export const MAX_RANDOM_EVENT_CHANCE = 0.35;

/** Server-side upper bound on submitted minigame score to prevent abuse. */
export const MARS_DEFENSE_MAX_SCORE = 8000;

/** Pending random event persisted on the player until resolved or skipped. */
export interface PendingRunEvent {
  /** Unique token for this trigger instance (prevents double-claiming). */
  id: string;
  type: RunEventType;
  generation: number;
  /** Resource reward multiplier (1.0 = base). */
  rewardMultiplier: number;
  triggeredByDebug?: boolean;
  /** Server-rolled flag: whether a rare Relic Cache is hidden in Asteroid Sweeper / Solar Flare / Orbital Breaker. */
  hasHiddenRelic?: boolean;
}

/** Record of a resolved random event during the current run. */
export interface CompletedRunEvent {
  id: string;
  type: RunEventType;
  generation: number;
  score: number;
  tierLabel: string;
  rewardSummary: string;
}

/** Concrete in-run reward bundle granted upon resolving an event. */
export interface RunEventReward {
  tier: number;
  tierLabel: string;
  megacredits: number;
  steel: number;
  titanium: number;
  plants: number;
  energy: number;
  heat: number;
  tr: number;
}

export interface EventTierDef {
  tier: number;
  minScore: number;
  label: string;
  megacredits: number;
  steel: number;
  titanium: number;
  plants: number;
  energy: number;
  heat: number;
  tr: number;
}

/** Score thresholds and base rewards for Mars Defense (Space Invaders). */
export const MARS_DEFENSE_TIERS: ReadonlyArray<EventTierDef> = [
  {tier: 0, minScore: 0, label: 'Perimeter Breached', megacredits: 0, steel: 0, titanium: 0, plants: 0, energy: 0, heat: 0, tr: 0},
  {tier: 1, minScore: 500, label: 'Skirmish Repelled', megacredits: 2, steel: 0, titanium: 0, plants: 0, energy: 0, heat: 0, tr: 0},
  {tier: 2, minScore: 1100, label: 'Sector Secured', megacredits: 6, steel: 1, titanium: 0, plants: 0, energy: 0, heat: 0, tr: 0},
  {tier: 3, minScore: 1800, label: 'Orbital Victory', megacredits: 12, steel: 2, titanium: 2, plants: 0, energy: 0, heat: 0, tr: 0},
  {tier: 4, minScore: 2800, label: 'Ace Defender', megacredits: 20, steel: 3, titanium: 3, plants: 3, energy: 0, heat: 0, tr: 0},
  {tier: 5, minScore: 4000, label: 'Hero of Mars', megacredits: 30, steel: 4, titanium: 4, plants: 5, energy: 0, heat: 0, tr: 1},
  {tier: 6, minScore: 5500, label: 'Galactic Legend', megacredits: 42, steel: 5, titanium: 5, plants: 7, energy: 0, heat: 0, tr: 2},
];

/** Score thresholds and base rewards for Asteroid Sweeper (Space Minesweeper). */
export const ASTEROID_SWEEPER_TIERS: ReadonlyArray<EventTierDef> = [
  {tier: 0, minScore: 0, label: 'Hull Breached', megacredits: 0, steel: 0, titanium: 0, plants: 0, energy: 0, heat: 0, tr: 0},
  {tier: 1, minScore: 400, label: 'Surface Scan', megacredits: 2, steel: 1, titanium: 0, plants: 0, energy: 0, heat: 0, tr: 0},
  {tier: 2, minScore: 900, label: 'Ore Vein Mapped', megacredits: 6, steel: 2, titanium: 1, plants: 0, energy: 0, heat: 0, tr: 0},
  {tier: 3, minScore: 1500, label: 'Deep Belt Clear', megacredits: 12, steel: 4, titanium: 2, plants: 0, energy: 0, heat: 0, tr: 0},
  {tier: 4, minScore: 2200, label: 'Master Prospector', megacredits: 20, steel: 5, titanium: 4, plants: 0, energy: 0, heat: 0, tr: 0},
  {tier: 5, minScore: 3000, label: 'Sector Cleared', megacredits: 30, steel: 7, titanium: 5, plants: 0, energy: 0, heat: 0, tr: 1},
  {tier: 6, minScore: 4200, label: 'Belt Sovereign', megacredits: 42, steel: 9, titanium: 7, plants: 0, energy: 0, heat: 0, tr: 2},
];

/** Score thresholds and base rewards for Solar Flare Runner (Orbital Pod Dodger). */
export const SOLAR_FLARE_TIERS: ReadonlyArray<EventTierDef> = [
  {tier: 0, minScore: 0, label: 'Shields Offline', megacredits: 0, steel: 0, titanium: 0, plants: 0, energy: 0, heat: 0, tr: 0},
  {tier: 1, minScore: 500, label: 'Flare Skimmed', megacredits: 2, steel: 0, titanium: 0, plants: 0, energy: 1, heat: 2, tr: 0},
  {tier: 2, minScore: 1100, label: 'Corona Harvester', megacredits: 6, steel: 0, titanium: 1, plants: 0, energy: 2, heat: 4, tr: 0},
  {tier: 3, minScore: 1800, label: 'Solar Ace', megacredits: 12, steel: 0, titanium: 2, plants: 0, energy: 4, heat: 7, tr: 0},
  {tier: 4, minScore: 2800, label: 'Plasma Surfer', megacredits: 20, steel: 0, titanium: 3, plants: 0, energy: 6, heat: 10, tr: 0},
  {tier: 5, minScore: 4000, label: 'Helios Legend', megacredits: 30, steel: 0, titanium: 4, plants: 0, energy: 8, heat: 14, tr: 1},
  {tier: 6, minScore: 5500, label: 'Starforged', megacredits: 42, steel: 0, titanium: 6, plants: 0, energy: 10, heat: 18, tr: 2},
];

/** Score thresholds and base rewards for Orbital Breaker (Kuiper Belt Arkanoid/Breakout). */
export const ORBITAL_BREAKER_TIERS: ReadonlyArray<EventTierDef> = [
  {tier: 0, minScore: 0, label: 'Deflector Lost', megacredits: 0, steel: 0, titanium: 0, plants: 0, energy: 0, heat: 0, tr: 0},
  {tier: 1, minScore: 500, label: 'Ice Chipped', megacredits: 2, steel: 0, titanium: 0, plants: 1, energy: 0, heat: 0, tr: 0},
  {tier: 2, minScore: 1100, label: 'Belt Cracked', megacredits: 6, steel: 1, titanium: 1, plants: 2, energy: 0, heat: 0, tr: 0},
  {tier: 3, minScore: 1800, label: 'Comet Rain', megacredits: 12, steel: 2, titanium: 2, plants: 3, energy: 0, heat: 0, tr: 0},
  {tier: 4, minScore: 2800, label: 'Kuiper Shatterer', megacredits: 20, steel: 3, titanium: 3, plants: 4, energy: 0, heat: 0, tr: 0},
  {tier: 5, minScore: 4000, label: 'Orbital Cascade', megacredits: 30, steel: 4, titanium: 4, plants: 6, energy: 0, heat: 0, tr: 1},
  {tier: 6, minScore: 5500, label: 'Belt Annihilator', megacredits: 42, steel: 5, titanium: 6, plants: 8, energy: 0, heat: 0, tr: 2},
];

/** Get the score-to-reward tier table for a given event type. */
export function getEventTiers(eventType: RunEventType): ReadonlyArray<EventTierDef> {
  switch (eventType) {
  case RunEventType.ASTEROID_SWEEPER:
    return ASTEROID_SWEEPER_TIERS;
  case RunEventType.SOLAR_FLARE:
    return SOLAR_FLARE_TIERS;
  case RunEventType.ORBITAL_BREAKER:
    return ORBITAL_BREAKER_TIERS;
  case RunEventType.MARS_DEFENSE:
  default:
    return MARS_DEFENSE_TIERS;
  }
}

/** Additional per-generation random event chance per point of Luck (+1% per 10 Luck). */
export const LUCK_EVENT_CHANCE_PER_POINT = 0.001;

/** Compute effective per-generation event chance from upgrade, ascension, and Luck bonuses. */
export function computeEffectiveEventChance(
  upgradeChanceBonus: number,
  ascensionChanceBonus: number,
  debugEvents: boolean = false,
  luck: number = 0,
): number {
  if (debugEvents) {
    return 1;
  }
  const luckEventBonus = Math.max(0, luck) * LUCK_EVENT_CHANCE_PER_POINT;
  const raw = BASE_RANDOM_EVENT_CHANCE + Math.max(0, upgradeChanceBonus) + Math.max(0, ascensionChanceBonus) + luckEventBonus;
  return Math.min(MAX_RANDOM_EVENT_CHANCE, Math.max(0, raw));
}

/** Compute effective event reward multiplier from upgrade + ascension bonuses. */
export function computeEffectiveEventRewardMultiplier(
  upgradeRewardBonus: number,
  ascensionRewardBonus: number,
): number {
  return Math.round((1 + Math.max(0, upgradeRewardBonus) + Math.max(0, ascensionRewardBonus)) * 100) / 100;
}

/**
 * Chance [0..1] that Asteroid Sweeper or Solar Flare spawns a collectible hidden Relic
 * on the map (3% base + 0.3% per Luck point, capped at 40%).
 */
export function computeHiddenRelicSpawnChance(luck: number = 0): number {
  return Math.min(0.40, 0.03 + Math.max(0, luck) * 0.003);
}

/** Clamp a raw score submitted for any minigame event. */
export function clampMarsDefenseScore(rawScore: number): number {
  if (!Number.isFinite(rawScore) || rawScore <= 0) {
    return 0;
  }
  return Math.min(MARS_DEFENSE_MAX_SCORE, Math.floor(rawScore));
}

/** Map any event's score and reward multiplier to concrete in-run bonuses. */
export function computeRunEventReward(
  eventType: RunEventType,
  rawScore: number,
  rewardMultiplier: number = 1,
): RunEventReward {
  const score = clampMarsDefenseScore(rawScore);
  const mult = Math.max(1, Number.isFinite(rewardMultiplier) ? rewardMultiplier : 1);
  const tiers = getEventTiers(eventType);
  let matched = tiers[0];
  for (const tier of tiers) {
    if (score >= tier.minScore) {
      matched = tier;
    }
  }
  const topTier = tiers[tiers.length - 1];
  const overScoreBonusMc = score > topTier.minScore ?
    Math.floor((score - topTier.minScore) / 500) * 2 :
    0;
  const scale = (n: number): number => (n > 0 ? Math.round(n * mult) : 0);
  return {
    tier: matched.tier,
    tierLabel: matched.label,
    megacredits: scale(matched.megacredits + overScoreBonusMc),
    steel: scale(matched.steel),
    titanium: scale(matched.titanium),
    plants: scale(matched.plants),
    energy: scale(matched.energy),
    heat: scale(matched.heat),
    tr: matched.tr,
  };
}

/** Map a Mars Defense score and reward multiplier to concrete in-run bonuses. */
export function computeMarsDefenseReward(
  rawScore: number,
  rewardMultiplier: number = 1,
): RunEventReward {
  return computeRunEventReward(RunEventType.MARS_DEFENSE, rawScore, rewardMultiplier);
}

/**
 * Chance [0..1] that a Mars Defense score awards a bonus Orbital Relic Cache.
 * Rewards strong play (0% below 1800, 4% / 12% / 25% by high score tier), boosted by Luck.
 */
export function computeMarsDefenseRelicDropChance(rawScore: number, luck: number = 0): number {
  const score = clampMarsDefenseScore(rawScore);
  const safeLuck = Math.max(0, luck);
  if (score >= 4500) {
    return Math.min(0.70, 0.25 + safeLuck * 0.0045);
  }
  if (score >= 3000) {
    return Math.min(0.50, 0.12 + safeLuck * 0.0035);
  }
  if (score >= 1800) {
    return Math.min(0.30, 0.04 + safeLuck * 0.0025);
  }
  return 0;
}

/** Format a RunEventReward as a short human-readable string (e.g. "+12 M€, +2 Steel"). */
export function formatRunEventReward(reward: RunEventReward): string {
  const parts: string[] = [];
  if (reward.megacredits > 0) {
    parts.push(`+${reward.megacredits} M€`);
  }
  if (reward.steel > 0) {
    parts.push(`+${reward.steel} Steel`);
  }
  if (reward.titanium > 0) {
    parts.push(`+${reward.titanium} Titanium`);
  }
  if (reward.plants > 0) {
    parts.push(`+${reward.plants} Plants`);
  }
  if (reward.energy > 0) {
    parts.push(`+${reward.energy} Energy`);
  }
  if (reward.heat > 0) {
    parts.push(`+${reward.heat} Heat`);
  }
  if (reward.tr > 0) {
    parts.push(`+${reward.tr} TR`);
  }
  return parts.length > 0 ? parts.join(', ') : 'No salvage';
}
