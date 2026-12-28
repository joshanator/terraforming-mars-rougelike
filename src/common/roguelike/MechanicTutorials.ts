/**
 * First-time mechanic tutorial popups shown once per Roguelike profile
 * the very first time a player encounters each mechanic.
 */

export const MechanicTutorialId = {
  FIRST_RUN: 'first_run',
  CONTRACTS: 'contracts',
  RELICS: 'relics',
  RANDOM_EVENT: 'random_event',
  DILEMMAS: 'dilemmas',
  BLACK_MARKET: 'black_market',
  CARD_EDITIONS: 'card_editions',
  AUTO_ACTIONS: 'auto_actions',
  MULTI_STANDARD_PROJECTS: 'multi_standard_projects',
  MISSION_PROTOCOLS: 'mission_protocols',
  CARD_UPGRADES: 'card_upgrades',
  ASCENSION: 'ascension',
  ACHIEVEMENTS: 'achievements',
} as const;
export type MechanicTutorialId = typeof MechanicTutorialId[keyof typeof MechanicTutorialId];

export const ALL_MECHANIC_TUTORIAL_IDS: ReadonlyArray<MechanicTutorialId> = [
  MechanicTutorialId.FIRST_RUN,
  MechanicTutorialId.CONTRACTS,
  MechanicTutorialId.RELICS,
  MechanicTutorialId.RANDOM_EVENT,
  MechanicTutorialId.DILEMMAS,
  MechanicTutorialId.BLACK_MARKET,
  MechanicTutorialId.CARD_EDITIONS,
  MechanicTutorialId.AUTO_ACTIONS,
  MechanicTutorialId.MULTI_STANDARD_PROJECTS,
  MechanicTutorialId.MISSION_PROTOCOLS,
  MechanicTutorialId.CARD_UPGRADES,
  MechanicTutorialId.ASCENSION,
  MechanicTutorialId.ACHIEVEMENTS,
];

export interface MechanicTutorialDef {
  id: MechanicTutorialId;
  icon: string;
  badge: string;
  title: string;
  subtitle: string;
  bullets: ReadonlyArray<string>;
  tip: string;
  category: 'core' | 'in_run' | 'meta';
}

export const MECHANIC_TUTORIALS: Record<MechanicTutorialId, MechanicTutorialDef> = {
  first_run: {
    id: 'first_run',
    icon: '🚀',
    badge: 'NEW MECHANIC · ROGUELIKE RUN',
    title: 'Welcome to Roguelike Mars',
    subtitle: 'Your first expedition is underway — every run makes your profile permanently stronger.',
    bullets: [
      'Start at 8 Generations (expandable via upgrades & ascensions). Win by reaching the TR target shown in the top bar — or fully terraform Mars (Max Temp, O2, and Oceans) for a Bonus XP Victory!',
      'Every card played, tile placed, and global step earns Profile XP and levels up the specific cards you played.',
      'Between runs, spend Upgrade Points on your Upgrade Tree and Card Upgrades to push further each attempt.',
    ],
    tip: 'Early runs are meant to be tough! Focus on playing lots of cards and raising TR to bank XP quickly.',
    category: 'core',
  },
  contracts: {
    id: 'contracts',
    icon: '📜',
    badge: 'NEW MECHANIC · CONTRACTS',
    title: 'Mission Contracts',
    subtitle: 'Optional run objectives that pay out instant mid-run rewards AND bonus end-of-run XP.',
    bullets: [
      'Pick a contract at the start of your run that fits your opening hand or corporation strategy.',
      'Completing a contract mid-run triggers an instant payout (M€, cards, or resources) in addition to end-of-run XP.',
      'Higher Luck rolls rarer contracts (Rare, Epic, Legendary, Mythic) with much bigger payouts.',
    ],
    tip: 'Unlock extra Contract slots and more choices per draft in the Upgrade Tree.',
    category: 'in_run',
  },
  relics: {
    id: 'relics',
    icon: '🎁',
    badge: 'NEW MECHANIC · RELICS',
    title: 'Orbital Supply Drops & Relics',
    subtitle: 'Run-defining artifacts that supercharge your economy, synergies, or deck.',
    bullets: [
      'Choose 1 of 3 relics — ranging from Economy boosts to Archetype Synergies, High-Stakes Pacts, and Blueprint Relics that unlock custom cards for the entire Ascension.',
      'Rarity odds scale with your Luck (hover 🍀 Luck in the top bar to inspect exact Epic / Legendary / Mythic odds).',
      'Not loving your choices? Spend in-run M€ to reroll the draft with escalating cost.',
    ],
    tip: 'Blueprint Relics add powerful custom cards straight to your hand AND keep them in your deck until you Ascend!',
    category: 'in_run',
  },
  random_event: {
    id: 'random_event',
    icon: '👾',
    badge: 'NEW MECHANIC · RANDOM EVENT',
    title: 'Orbital Random Events',
    subtitle: 'Four interactive arcade minigames that can trigger between generations.',
    bullets: [
      'Play Mars Defense (Space Invaders), Asteroid Sweeper (Minesweeper), Solar Flare (Dodge & Collect), or Orbital Breaker (Breakout) for score-scaled M€, resources, cards, or TR.',
      'Higher scores dramatically multiply your reward tier — and hidden pods/cells have a Luck-scaled chance to drop a bonus Relic Draft!',
      'Event frequency and reward multipliers can be boosted in your Upgrade & Ascension trees.',
    ],
    tip: 'Higher Luck increases both how often events appear and your chance of uncovering hidden Relics inside them.',
    category: 'in_run',
  },
  dilemmas: {
    id: 'dilemmas',
    icon: '⚖️',
    badge: 'NEW MECHANIC · ORBITAL DILEMMA',
    title: 'Orbital Dilemmas',
    subtitle: 'High-stakes FTL-style narrative decisions that appear between generations.',
    bullets: [
      'Choose between a bold risk/reward option (e.g. trade resources or production for big TR, cards, or Luck) and a safer fallback.',
      'Every choice resolves immediately on the server and updates your resources, production, or deck.',
    ],
    tip: 'Dilemmas can rescue a tight generation or accelerate a terraforming push when you have spare resources.',
    category: 'in_run',
  },
  black_market: {
    id: 'black_market',
    icon: '🏪',
    badge: 'NEW MECHANIC · BLACK MARKET',
    title: 'Orbital Black Market',
    subtitle: 'A mid-run shop (unlocked via Ascension) that docks every generation starting at Generation 2.',
    bullets: [
      'Click 🏪 Market in the top roguelike bar to spend spare M€ on rotating contraband slots (up to 2 purchases per generation).',
      'Imbue cards in your hand at the Card Forge, scrap weak cards for fresh draws, buy cheaper terraforming, or crack open a Mystery Relic Crate.',
      'Stock refreshes every generation — or pay escalating M€ to reroll the shop immediately.',
    ],
    tip: 'Pairing the Orbital Scrapper with Card Forge editions lets you sculpt a razor-sharp late-game hand.',
    category: 'in_run',
  },
  card_editions: {
    id: 'card_editions',
    icon: '✨',
    badge: 'NEW MECHANIC · CARD EDITIONS',
    title: 'Glowing Card Editions',
    subtitle: 'Once unlocked via Ascension, drawn or forged cards can gain a special Edition!',
    bullets: [
      '⚡ Overclocked: Costs 3 M€ less to play.   ✨ Gilded: Pays back +6 M€ when played.',
      '💎 Vintage: Sells for bonus M€ via Sell Patents or Orbital Scrapper, and appreciates +2 M€ every generation held in hand!',
      '🔮 Resonant: Immediately draws 1 card when played.   🔥 Momentum: Grants +2 M€ per project card already played this generation (max +16 M€).',
      '🌍 Terra-Charged: Grants +1 TR immediately when played.   🔁 Echo: Triggers the card\'s play effect TWICE!',
    ],
    tip: 'Higher Luck increases both your chance to draw Edition cards and the odds of rolling Terra-Charged or Echo.',
    category: 'in_run',
  },
  auto_actions: {
    id: 'auto_actions',
    icon: '⚡',
    badge: 'NEW MECHANIC · AUTO-ACTIONS',
    title: 'Auto-Action Toggle',
    subtitle: 'Automate your single-choice blue action cards so generations fly by.',
    bullets: [
      'Eligible active cards — including free actions AND fixed resource conversions like Space Elevator, Development Center, and Ironworks — show an ⚡ Auto pill.',
      'Toggle them from the compact ⚡ Auto-Play bar right inside the Actions menu (or directly on the card).',
      'Enabled cards fire automatically at the start of each generation whenever you can afford them, and skip cleanly if you lack the resource.',
    ],
    tip: 'You can toggle any card on or off at any time with a single click.',
    category: 'meta',
  },
  multi_standard_projects: {
    id: 'multi_standard_projects',
    icon: '🏗️',
    badge: 'QUALITY OF LIFE · STANDARD PROJECTS',
    title: 'Bulk Standard Projects',
    subtitle: 'Buy multiple copies of a Standard Project in a single click.',
    bullets: [
      'When you can afford 2+ copies of Power Plant, Asteroid, Aquifer, Greenery, City, Buffer Gas, Air Scrapping, or Build Colony, a Quantity stepper (− / ×N / + / Max) appears above the payment form.',
      'Combined cost is paid once, rebates like Standard Technology trigger for every copy, and tile placements queue back-to-back automatically.',
    ],
    tip: 'Huge time-saver on late-game turns when converting 80+ M€ into Asteroids, Power Plants, or Oceans.',
    category: 'meta',
  },
  mission_protocols: {
    id: 'mission_protocols',
    icon: '🔥',
    badge: 'NEW MECHANIC · MISSION PROTOCOLS',
    title: 'Mission Protocols',
    subtitle: 'Opt-in difficulty modifiers that raise your Heat, Luck, and XP multiplier.',
    bullets: [
      'Unlock hidden Protocols by completing signature Achievements across your runs.',
      'Equip up to your current Protocol Slot Cap before launching a run — your loadout stays saved between games.',
      'Stacking Heat boosts your Luck (unlocking higher rarity tiers earlier) and multiplies your run XP.',
    ],
    tip: 'Upgrade your equipped Protocol Slot Cap (from 1 up to 6) in the 🏆 Achievements tab!',
    category: 'meta',
  },
  card_upgrades: {
    id: 'card_upgrades',
    icon: '🃏',
    badge: 'NEW MECHANIC · CARD UPGRADES',
    title: 'Card Mastery & Upgrades',
    subtitle: 'Playing a card across runs levels it up and grants permanent Card Upgrade Points.',
    bullets: [
      'Spend points on Cost Reduction, Free Deck Purchase, Deck Priority (draw earlier), or Starting M€ (for Corps & Preludes).',
      'Unlock Mastery to guarantee a favorite card appears in your opening hand every run, or Ban unwanted cards from your deck.',
      'Toggle ⛔ Disable First on any unwanted card to automatically withhold its upgrade points until it reaches 2 pts, then auto-buy Ban Card — this setting persists across Ascensions.',
      'Use Auto-Upgrade (or pick a single target stat) to spend leftover points fast.',
    ],
    tip: 'Upgraded cards glow in-game so you can spot your leveled-up favorites at a glance.',
    category: 'meta',
  },
  ascension: {
    id: 'ascension',
    icon: '🌌',
    badge: 'NEW MECHANIC · ASCENSION',
    title: 'Ascension Protocol',
    subtitle: 'Prestige your current cycle into permanent Ascension Points and game-changing unlocks.',
    bullets: [
      'Ascending resets your standard Upgrade Tree, while keeping all Card Levels, Card Upgrades, Mastery, Achievements, and Discovered Unlocks.',
      'Spend permanent Ascension Points on the connected Ascension Tree to unlock expansions, Black Market, Card Editions, extra generations, and custom Mythic cards.',
      'Your highest single-Ascension haul is banked forever as a permanent XP multiplier.',
    ],
    tip: 'Pushing a little further before ascending earns extra Ascension Points and permanently raises your record multiplier.',
    category: 'meta',
  },
  achievements: {
    id: 'achievements',
    icon: '🏆',
    badge: 'NEW MECHANIC · ACHIEVEMENTS',
    title: 'Achievements & Permanent Tree',
    subtitle: 'Cross-run milestones that unlock hidden Mission Protocols and permanent profile perks.',
    bullets: [
      'Complete 48 achievements spanning terraforming feats, economy milestones, deck mastery, minigames, and high-Heat ascension.',
      '6 signature achievements unlock the 6 Mission Protocols directly.',
      'Every achievement awards Achievement Points (AP) to spend on a permanent 21-node tree across 4 lanes — including raising your Mission Protocol slot cap (1 → 6), +1 permanent Generation, +1 Supply Drop, +1 Contract Slot, and +1 Wildcard Ban Slot!',
    ],
    tip: 'Achievements and Achievement Tree unlocks NEVER reset when you Ascend.',
    category: 'meta',
  },
};

export interface MechanicGuideSection {
  id: 'core' | 'in_run' | 'meta';
  label: string;
  icon: string;
  tutorialIds: ReadonlyArray<MechanicTutorialId>;
}

export const MECHANIC_GUIDE_SECTIONS: ReadonlyArray<MechanicGuideSection> = [
  {
    id: 'core',
    label: 'Core Loop',
    icon: '🚀',
    tutorialIds: [
      MechanicTutorialId.FIRST_RUN,
      MechanicTutorialId.CONTRACTS,
      MechanicTutorialId.RELICS,
    ],
  },
  {
    id: 'in_run',
    label: 'In-Run Events & Shop',
    icon: '🌌',
    tutorialIds: [
      MechanicTutorialId.RANDOM_EVENT,
      MechanicTutorialId.DILEMMAS,
      MechanicTutorialId.BLACK_MARKET,
      MechanicTutorialId.CARD_EDITIONS,
    ],
  },
  {
    id: 'meta',
    label: 'Meta & QoL',
    icon: '⚡',
    tutorialIds: [
      MechanicTutorialId.AUTO_ACTIONS,
      MechanicTutorialId.MULTI_STANDARD_PROJECTS,
      MechanicTutorialId.CARD_UPGRADES,
      MechanicTutorialId.ASCENSION,
      MechanicTutorialId.ACHIEVEMENTS,
      MechanicTutorialId.MISSION_PROTOCOLS,
    ],
  },
];

export function isMechanicTutorialId(value: unknown): value is MechanicTutorialId {
  return typeof value === 'string' &&
    (ALL_MECHANIC_TUTORIAL_IDS as ReadonlyArray<string>).includes(value);
}

export function getMechanicTutorial(id: MechanicTutorialId): MechanicTutorialDef {
  return MECHANIC_TUTORIALS[id];
}
