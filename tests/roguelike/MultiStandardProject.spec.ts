import {expect} from 'chai';
import {testGame} from '../TestGame';
import {CardName} from '../../src/common/cards/CardName';
import {Payment} from '../../src/common/inputs/Payment';
import {StandardTechnology} from '../../src/server/cards/base/StandardTechnology';
import {PlaceOceanTile} from '../../src/server/deferredActions/PlaceOceanTile';

describe('Multi-buy Standard Projects', () => {
  it('computes maxCounts from affordability and board/global caps in solo mode, and disables in multiplayer', () => {
    const [soloGame, soloPlayer] = testGame(1, {soloTR: true});
    soloPlayer.megaCredits = 100;
    // Set temperature to 4°C -> only 2 steps left to 8°C
    soloGame.temperature = 4;

    const soloInput = soloPlayer.getStandardProjectOption();
    const soloModel = soloInput.toModel(soloPlayer);

    expect(soloModel.maxCounts).to.not.be.undefined;
    // 100 / 11 = 9 Power Plants
    expect(soloModel.maxCounts?.[CardName.POWER_PLANT_STANDARD_PROJECT]).to.equal(9);
    // 2 temperature steps remaining (even though 100 / 14 = 7)
    expect(soloModel.maxCounts?.[CardName.ASTEROID_STANDARD_PROJECT]).to.equal(2);
    // 100 / 18 = 5 Aquifers (9 oceans remaining)
    expect(soloModel.maxCounts?.[CardName.AQUIFER_STANDARD_PROJECT]).to.equal(5);

    // Multiplayer keeps standard single-buy rules (maxCounts omitted)
    const [, mpPlayer] = testGame(2);
    mpPlayer.megaCredits = 100;
    const mpInput = mpPlayer.getStandardProjectOption();
    expect(mpInput.toModel(mpPlayer).maxCounts).to.be.undefined;
    expect(() =>
      mpInput.process({
        type: 'projectCard',
        card: CardName.POWER_PLANT_STANDARD_PROJECT,
        payment: Payment.of({megacredits: 22}),
        count: 2,
      }),
    ).to.throw(/Cannot play/);
  });

  it('buys multiple Power Plants at once and triggers Standard Technology rebate for each copy', () => {
    const [, player] = testGame(1, {soloTR: true});
    player.tableau.push(new StandardTechnology());
    player.megaCredits = 40;
    const energyProdBefore = player.production.energy;

    const input = player.getStandardProjectOption();
    input.process({
      type: 'projectCard',
      card: CardName.POWER_PLANT_STANDARD_PROJECT,
      payment: Payment.of({megacredits: 33}),
      count: 3,
    });

    expect(player.production.energy).to.equal(energyProdBefore + 3);
    // 40 - 33 + (3 * 3 rebate from Standard Technology) = 16
    expect(player.megaCredits).to.equal(16);
  });

  it('buys multiple Asteroids at once and raises temperature & TR accordingly', () => {
    const [game, player] = testGame(1, {soloTR: true});
    player.megaCredits = 50;
    const tempBefore = game.getTemperature();
    const trBefore = player.terraformRating;

    const input = player.getStandardProjectOption();
    input.process({
      type: 'projectCard',
      card: CardName.ASTEROID_STANDARD_PROJECT,
      payment: Payment.of({megacredits: 42}),
      count: 3,
    });

    expect(game.getTemperature()).to.equal(tempBefore + 6);
    expect(player.terraformRating).to.equal(trBefore + 3);
    expect(player.megaCredits).to.equal(8);
  });

  it('buys multiple Aquifers at once and queues back-to-back PlaceOceanTile deferred actions', () => {
    const [game, player] = testGame(1, {soloTR: true});
    player.megaCredits = 40;

    const input = player.getStandardProjectOption();
    input.process({
      type: 'projectCard',
      card: CardName.AQUIFER_STANDARD_PROJECT,
      payment: Payment.of({megacredits: 36}),
      count: 2,
    });

    expect(player.megaCredits).to.equal(4);
    const oceanActions = game.deferredActions.length;
    expect(oceanActions).to.equal(2);
    expect(game.deferredActions.pop()).to.be.instanceOf(PlaceOceanTile);
    expect(game.deferredActions.pop()).to.be.instanceOf(PlaceOceanTile);
  });

  it('rejects underpayment or counts exceeding maxCount', () => {
    const [, player] = testGame(1, {soloTR: true});
    player.megaCredits = 40;

    const input = player.getStandardProjectOption();
    // Underpaying for 3x Power Plant (33 M€ required, only 22 M€ paid)
    expect(() =>
      input.process({
        type: 'projectCard',
        card: CardName.POWER_PLANT_STANDARD_PROJECT,
        payment: Payment.of({megacredits: 22}),
        count: 3,
      }),
    ).to.throw(/Did not spend enough/);

    // Requesting 5x Power Plant when max affordable is 3
    expect(() =>
      input.process({
        type: 'projectCard',
        card: CardName.POWER_PLANT_STANDARD_PROJECT,
        payment: Payment.of({megacredits: 40}),
        count: 5,
      }),
    ).to.throw(/Cannot play/);
  });
});
