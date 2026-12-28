import {expect} from 'chai';
import {
  ACHIEVEMENT_TREE_NODES,
  ALL_ACHIEVEMENTS,
  computeAchievementTreeEffects,
  computeEarnedAchievementPoints,
  evaluateAchievements,
} from '../../src/common/roguelike/Achievements';

describe('Expanded Achievements & 21-Node Permanent Unlock Tree', () => {
  it('defines 48 unique achievements and 21 unique permanent unlock nodes with exact 123-pt balance', () => {
    expect(ALL_ACHIEVEMENTS.length).to.equal(48);
    expect(new Set(ALL_ACHIEVEMENTS.map((a) => a.id)).size).to.equal(48);

    expect(ACHIEVEMENT_TREE_NODES.length).to.equal(21);
    const nodeIds = new Set(ACHIEVEMENT_TREE_NODES.map((n) => n.id));
    expect(nodeIds.size).to.equal(21);
    for (const node of ACHIEVEMENT_TREE_NODES) {
      for (const prereq of node.prerequisites) {
        expect(nodeIds.has(prereq), `Unknown prereq ${prereq} on ${node.id}`).to.be.true;
      }
    }

    const maxPoints = computeEarnedAchievementPoints(ALL_ACHIEVEMENTS.map((a) => a.id));
    const totalTreeCost = ACHIEVEMENT_TREE_NODES.reduce((sum, n) => sum + n.cost, 0);
    expect(maxPoints).to.equal(123);
    expect(totalTreeCost).to.equal(123);
  });

  it('evaluates new lifetime, single-run, speedrun, codex, and high-Heat achievements accurately', () => {
    const res = evaluateAchievements({
      alreadyUnlocked: [],
      totalRuns: 50,
      totalWins: 40,
      longestWinStreak: 10,
      ascensionCount: 10,
      masteredCardCount: 10,
      lifetimeTilesPlaced: 300,
      lifetimeCardsPlayed: 250,
      selfBannedCardCount: 3,
      discoveredRelicsCount: 25,
      discoveredEventsCount: 4,
      discoveredProtocolsCount: 0,
      runWon: true,
      fullTerraformWin: true,
      anyGlobalMaxed: true,
      runGenerations: 9,
      runTR: 85,
      runCardsPlayed: 28,
      runTilesPlaced: 20,
      runFinalVP: 200,
      runContractsCompleted: 3,
      runRelicsCount: 6,
      activeProtocolCount: 6,
      activeProtocolHeat: 8,
      minigameHighScore: 5000,
    });

    expect(res.newlyUnlocked.length).to.equal(48);
    expect(res.newlyUnlockedProtocols.length).to.equal(6);
  });

  it('computes all permanent cross-ascension bonuses from the 4-lane unlock tree', () => {
    const effects = computeAchievementTreeEffects(ACHIEVEMENT_TREE_NODES.map((n) => n.id));
    expect(effects.maxActiveProtocols).to.equal(6);
    expect(effects.startingMCBonus).to.equal(14);
    expect(effects.startingCardBonus).to.equal(1);
    expect(effects.startingTRBonus).to.equal(3);
    expect(effects.corpChoicesBonus).to.equal(1);
    expect(effects.preludeChoicesBonus).to.equal(1);
    expect(effects.banSlotsBonus).to.equal(1);
    expect(effects.generationBonus).to.equal(1);
    expect(effects.luckBonus).to.equal(43);
    expect(effects.eventChanceBonus).to.be.closeTo(0.13, 1e-9);
    expect(effects.eventRewardBonus).to.be.closeTo(0.60, 1e-9);
    expect(effects.supplyDropsBonus).to.equal(1);
    expect(effects.contractSlotsBonus).to.equal(1);
    expect(effects.contractChoicesBonus).to.equal(1);
    expect(effects.cardProgressMultiplier).to.be.closeTo(1.25, 1e-9);
    expect(effects.xpMultiplier).to.be.closeTo(1.60, 1e-9);
  });
});
