/**
 * FTL / Slay the Spire-style Orbital Dilemmas (Mid-Run Choice Events)
 * for Terraforming Mars Roguelike.
 *
 * Triggered at milestone generations (Gen 3 and Gen 7) or via Debug mode,
 * presenting 2–3 distinct tactical choices: safe salvage, risky gamble, or
 * high-stakes trade-off/pact.
 */

export type RunDilemmaId =
  | 'dilemma_derelict_ship'
  | 'dilemma_dust_storm'
  | 'dilemma_rogue_ai'
  | 'dilemma_smuggler_beacon'
  | 'dilemma_subterranean_vault'
  | 'dilemma_solar_mirror'
  | 'dilemma_cryo_convoy'
  | 'dilemma_orbital_auction';

export type DilemmaRiskTag = 'safe' | 'gamble' | 'pact';

export interface DilemmaChoiceDef {
  id: string;
  label: string;
  risk: DilemmaRiskTag;
  icon: string;
  description: string;
  /** Minimum M€ required to pick this choice (optional). */
  mcCost?: number;
}

export interface RunDilemmaDef {
  id: RunDilemmaId;
  title: string;
  eyebrow: string;
  icon: string;
  narrative: string;
  choices: ReadonlyArray<DilemmaChoiceDef>;
}

/** Pending Orbital Dilemma queued on the player until resolved. */
export interface PendingDilemma {
  id: string;
  dilemmaId: RunDilemmaId;
  generation: number;
  title: string;
  eyebrow: string;
  icon: string;
  narrative: string;
  choices: ReadonlyArray<DilemmaChoiceDef>;
}

/** Milestone generations where an Orbital Dilemma can trigger. */
export const DILEMMA_GENERATIONS: ReadonlyArray<number> = [3, 7];

export const RUN_DILEMMAS: ReadonlyArray<RunDilemmaDef> = [
  {
    id: 'dilemma_derelict_ship',
    title: 'Derelict Colony Freighter',
    eyebrow: 'ORBITAL ANOMALY · DEEP RADAR',
    icon: '🛸',
    narrative: 'A century-old supply freighter drifts in high Martian orbit. Its cryo-vault is sealed behind unstable security locks.',
    choices: [
      {
        id: 'salvage',
        label: 'Salvage Outer Hull',
        risk: 'safe',
        icon: '🔧',
        description: 'Gain +8 M€ & +2 Titanium safely.',
      },
      {
        id: 'crack_vault',
        label: 'Crack the Cryo-Vault',
        risk: 'gamble',
        icon: '🎲',
        description: '60% chance: Free 🎁 Relic Draft! 40% chance: Security surge costs 5 M€.',
      },
      {
        id: 'star_charts',
        label: 'Download Star Charts',
        risk: 'safe',
        icon: '🧭',
        description: 'Draw 2 cards & gain +12 🍀 Luck this run.',
      },
    ],
  },
  {
    id: 'dilemma_dust_storm',
    title: 'Global Dust Storm Forecast',
    eyebrow: 'METEOROLOGY ALERT · THARSIS',
    icon: '🌪️',
    narrative: 'A planet-wide dust storm is sweeping across the equator. Act now to fortify domes or exploit the static discharge.',
    choices: [
      {
        id: 'fortify',
        label: 'Fortify Bio-Domes',
        risk: 'safe',
        icon: '🛡️',
        mcCost: 5,
        description: 'Pay 5 M€ → Gain +1 TR & +3 Plants.',
      },
      {
        id: 'harvest_static',
        label: 'Harvest Storm Static',
        risk: 'pact',
        icon: '⚡',
        description: 'Gain +8 Heat & +10 M€, but lose 1 Energy (if you have any).',
      },
      {
        id: 'wait_out',
        label: 'Shelter in Place',
        risk: 'safe',
        icon: '📦',
        description: 'Gain +3 Steel & draw 1 card.',
      },
    ],
  },
  {
    id: 'dilemma_rogue_ai',
    title: 'Rogue Terraforming AI',
    eyebrow: 'SIGNAL INTERCEPT · OLYMPUS',
    icon: '🤖',
    narrative: 'An autonomous terraforming subroutine offers to optimize your next project — for a price.',
    choices: [
      {
        id: 'forge_echo',
        label: 'Accept Optimization',
        risk: 'pact',
        icon: '🔁',
        description: 'Imbue a random card in hand with 🔁 Echo (×2 effect), but pay 6 M€.',
        mcCost: 6,
      },
      {
        id: 'purge_core',
        label: 'Purge & Report Core',
        risk: 'safe',
        icon: '🌍',
        description: 'World Government reward: +1 TR & +4 M€.',
      },
      {
        id: 'overclock_hand',
        label: 'Siphon Subroutines',
        risk: 'safe',
        icon: '⚡',
        description: 'Imbue a random card in hand with ⚡ Overclocked (-3 M€) & draw 1 card.',
      },
    ],
  },
  {
    id: 'dilemma_smuggler_beacon',
    title: 'Smuggler Distress Beacon',
    eyebrow: 'ENCRYPTED CHANNEL · PHOBOS',
    icon: '📡',
    narrative: 'A Syndicate courier is stranded in low orbit with a cargo hold full of rare contraband.',
    choices: [
      {
        id: 'rescue_cargo',
        label: 'Tow & Split Cargo',
        risk: 'safe',
        icon: '💰',
        description: 'Gain +10 M€ & +10 🍀 Luck this run.',
      },
      {
        id: 'buy_manifest',
        label: 'Buy Sealed Manifest',
        risk: 'pact',
        icon: '🎁',
        mcCost: 10,
        description: 'Pay 10 M€ → Immediately open a 🎁 Relic Draft!',
      },
      {
        id: 'vintage_cache',
        label: 'Claim Collector Blueprints',
        risk: 'safe',
        icon: '💎',
        description: 'Draw 1 card and imbue it with 💎 Vintage (high sell value + grows every gen!).',
      },
    ],
  },
  {
    id: 'dilemma_subterranean_vault',
    title: 'Subterranean Aquifer Pocket',
    eyebrow: 'SEISMIC SCAN · VALLES MARINERIS',
    icon: '🌊',
    narrative: 'Deep-core drills broke into a pressurized thermal aquifer beneath the canyon floor.',
    choices: [
      {
        id: 'vent_heat',
        label: 'Vent Thermal Plume',
        risk: 'safe',
        icon: '🔥',
        description: 'Raise Temperature +1 step & gain +4 Heat.',
      },
      {
        id: 'extract_minerals',
        label: 'Mine Mineral Brine',
        risk: 'safe',
        icon: '⛏️',
        description: 'Gain +4 Steel, +2 Titanium & +3 M€.',
      },
      {
        id: 'deep_drill',
        label: 'Overpressurize Drill',
        risk: 'gamble',
        icon: '🎲',
        description: '65% chance: +2 TR & +3 Plants! 35% chance: Drill jams (+2 Steel only).',
      },
    ],
  },
  {
    id: 'dilemma_solar_mirror',
    title: 'Orbital Mirror Alignment',
    eyebrow: 'SOLAR ARRAY · L1 POINT',
    icon: '☀️',
    narrative: 'A fleeting orbital window lets you redirect the L1 mirror array for a massive planetary burst.',
    choices: [
      {
        id: 'melt_caps',
        label: 'Focus on Polar Caps',
        risk: 'safe',
        icon: '🌡️',
        description: 'Raise Temperature +1 step & gain +3 Plants.',
      },
      {
        id: 'beam_power',
        label: 'Beam to Power Grid',
        risk: 'safe',
        icon: '⚡',
        description: 'Gain +2 Energy production & +4 M€.',
      },
      {
        id: 'overdrive_burn',
        label: 'Overdrive Burn',
        risk: 'pact',
        icon: '🔥',
        description: 'Raise Temperature +2 steps, but lose 6 M€ in mirror repairs.',
        mcCost: 6,
      },
    ],
  },
  {
    id: 'dilemma_cryo_convoy',
    title: 'Cryo-Seed Convoy',
    eyebrow: 'BIOSPERE DROP · HELLAS',
    icon: '🌱',
    narrative: 'An automated bio-convoy from Earth arrived early with genetically engineered Martian flora.',
    choices: [
      {
        id: 'sow_fields',
        label: 'Sow Bio-Fields',
        risk: 'safe',
        icon: '🌿',
        description: 'Gain +5 Plants & +1 Plant production.',
      },
      {
        id: 'sell_patents',
        label: 'License Genetics',
        risk: 'safe',
        icon: '💵',
        description: 'Gain +12 M€ & draw 1 card.',
      },
      {
        id: 'mutate_strain',
        label: 'Experimental Mutagen',
        risk: 'gamble',
        icon: '🎲',
        description: '60% chance: +2 Plant prod & +1 TR! 40% chance: Strain fizzles (+3 Plants).',
      },
    ],
  },
  {
    id: 'dilemma_orbital_auction',
    title: 'Black-Market Flash Auction',
    eyebrow: 'SYNDICATE EXCHANGE · DEIMOS',
    icon: '⚖️',
    narrative: 'A masked broker opens a 60-second auction for prototypes and terraforming charters.',
    choices: [
      {
        id: 'bid_charter',
        label: 'Buy Terraforming Charter',
        risk: 'pact',
        icon: '🌍',
        mcCost: 9,
        description: 'Pay 9 M€ → Gain +2 TR immediately.',
      },
      {
        id: 'bid_resonant',
        label: 'Forge Combo Blueprints',
        risk: 'safe',
        icon: '🔮',
        description: 'Draw 2 cards; 1 becomes 🔮 Resonant (+1 draw) and 1 becomes 🔥 Momentum (+2 M€/play).',
      },
      {
        id: 'walk_away',
        label: 'Tip Off Authorities',
        risk: 'safe',
        icon: '🎖️',
        description: 'Gain +7 M€ & +15 🍀 Luck this run.',
      },
    ],
  },
];

const DILEMMA_MAP = new Map<RunDilemmaId, RunDilemmaDef>(RUN_DILEMMAS.map((d) => [d.id, d]));

export function getRunDilemma(id: RunDilemmaId): RunDilemmaDef | undefined {
  return DILEMMA_MAP.get(id);
}

export function rollRunDilemma(
  nextInt: (max: number) => number,
  excludeIds: ReadonlyArray<RunDilemmaId> = [],
): RunDilemmaDef {
  const excluded = new Set(excludeIds);
  const pool = RUN_DILEMMAS.filter((d) => !excluded.has(d.id));
  const candidates = pool.length > 0 ? pool : RUN_DILEMMAS;
  return candidates[nextInt(candidates.length)];
}
