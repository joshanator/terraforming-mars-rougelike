import {expect} from 'chai';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import {CardName} from '../../src/common/cards/CardName';
import {CardType} from '../../src/common/cards/CardType';
import {getCardProgress} from '../../src/common/roguelike/Profile';
import {getUpgradeableCards} from '../../src/common/roguelike/CardUpgradeQueue';
import {getAvailablePoints} from '../../src/common/roguelike/CardUpgrade';
import {ProfileManager} from '../../src/server/roguelike/ProfileManager';
import {RunStats, RunXPSummary} from '../../src/common/roguelike/XPReward';

function makeRunRewards(cardsPlayed: CardName[], totalXP = 100): {
  profileXP: RunXPSummary;
  cardsProgressed: CardName[];
  runStats: RunStats;
} {
  return {
    profileXP: {
      baseXP: totalXP,
      vpXP: 0,
      cardsXP: 0,
      tilesXP: 0,
      trXP: 0,
      globalStepsXP: 0,
      contractXP: 0,
      winMultiplier: 1,
      streakMultiplier: 1,
      upgradeMultiplier: 1,
      ascensionMultiplier: 1,
      highestAscensionRecordMultiplier: 1,
      protocolMultiplier: 1,
      progressionSpeedMultiplier: 1,
      total: totalXP,
      breakdown: [],
    },
    cardsProgressed: Array.from(new Set(cardsPlayed)),
    runStats: {
      won: true,
      finalVP: 30,
      cardsPlayed: cardsPlayed.length,
      cardsPlayedList: cardsPlayed,
      tilesPlaced: 2,
      terraformRating: 40,
      generations: 8,
    },
  };
}

describe('Disable First (Auto-Ban) card toggle', () => {
  let tmpDir: string;
  let pm: ProfileManager;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tfm-disable-first-'));
    pm = new ProfileManager(tmpDir);
  });

  afterEach(() => {
    fs.rmSync(tmpDir, {recursive: true, force: true});
  });

  it('withholds points at 1 pt (including during Auto-Upgrade) and auto-bans once 2 pts are reached', () => {
    const profile = pm.createProfile('Tester');
    const card = CardName.ANTS;

    // 2 plays -> level 1 (1 pt available)
    pm.applyRunRewards(profile.id, makeRunRewards([card, card]));
    expect(getAvailablePoints(getCardProgress(profile, card)!, CardType.ACTIVE)).to.equal(1);

    // Toggle Disable First ON -> not enough points yet, so not banned yet
    const toggle = pm.setCardAutoBan(profile.id, card, true);
    expect(toggle.success).to.be.true;
    expect(toggle.autoBanned).to.be.false;
    expect(profile.autoBanCards).to.include(card);

    // Post-game upgrade queue excludes Disable First cards holding points
    const queue = getUpgradeableCards(
      profile.cardProgress,
      () => CardType.ACTIVE,
      new Set(),
      1,
      new Set(profile.autoBanCards ?? []),
    );
    expect(queue.map((e) => e.cardName)).to.not.include(card);

    // Auto-Upgrade All must withhold points on Disable First card
    const bulk = pm.autoUpgradeCards(profile.id, 'auto', [card]);
    expect(bulk.ranksPurchased).to.equal(0);
    expect(getAvailablePoints(getCardProgress(profile, card)!, CardType.ACTIVE)).to.equal(1);

    // 3 more plays (total 5 plays -> level 2 -> 2 pts available) -> auto-buys Ban Card!
    pm.applyRunRewards(profile.id, makeRunRewards([card, card, card]));
    const updated = getCardProgress(profile, card)!;
    expect(updated.canBan).to.be.true;
    expect(getAvailablePoints(updated, CardType.ACTIVE)).to.equal(0);
  });

  it('immediately auto-bans if toggled ON when the card already has >= 2 available points', () => {
    const profile = pm.createProfile('ImmediateBan');
    const card = CardName.BIRDS;

    // 5 plays -> level 2 (2 pts available)
    pm.applyRunRewards(profile.id, makeRunRewards([card, card, card, card, card]));
    const toggle = pm.setCardAutoBan(profile.id, card, true);
    expect(toggle.success).to.be.true;
    expect(toggle.autoBanned).to.be.true;
    expect(getCardProgress(profile, card)?.canBan).to.be.true;
  });

  it('persists Disable First across Ascensions and auto-bans again in the new cycle', () => {
    const profile = pm.createProfile('Ascender');
    const card = CardName.ANTS;

    pm.setCardAutoBan(profile.id, card, true);
    // Give enough XP and unlock Ascension Protocol to ascend
    profile.totalXP = 10000;
    profile.upgradeTree.unlockedNodes.push('ascension_unlock');
    const asc = pm.ascend(profile.id);
    expect(asc.success).to.be.true;

    // cardProgress reset, but autoBanCards persists!
    expect(profile.cardProgress).to.have.length(0);
    expect(profile.autoBanCards).to.include(card);

    // Next ascension: once played 5 times (level 2), auto-bans automatically!
    pm.applyRunRewards(profile.id, makeRunRewards([card, card, card, card, card]));
    expect(getCardProgress(profile, card)?.canBan).to.be.true;
  });
});
