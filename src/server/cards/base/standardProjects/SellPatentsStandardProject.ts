import {IPlayer} from '../../../IPlayer';
import {CardName} from '../../../../common/cards/CardName';
import {CardRenderer} from '../../render/CardRenderer';
import {StandardProjectCard} from '../../StandardProjectCard';
import {SelectCard} from '../../../inputs/SelectCard';
import {IProjectCard} from '../../IProjectCard';

export class SellPatentsStandardProject extends StandardProjectCard {
  constructor() {
    super({
      name: CardName.SELL_PATENTS_STANDARD_PROJECT,
      cost: 0,
      metadata: {
        cardNumber: 'SP8',
        renderData: CardRenderer.builder((b) =>
          b.standardProject('Discard any number of cards to gain that amount of M€.', (eb) => {
            eb.text('X').cards(1).startAction.megacredits(1, {text: 'x'});
          }),
        ),
      },
    });
  }

  protected override bespokeCanAct(player: IPlayer): boolean {
    return player.cardsInHand.length > 0;
  }

  actionEssence(): void {
    // no-op
  }

  public action(player: IPlayer): SelectCard<IProjectCard> {
    return new SelectCard(
      'Sell patents',
      'Sell',
      player.cardsInHand,
      {max: player.cardsInHand.length, played: false})
      .andThen((cards) => {
        const sellBonusMap = player.roguelikeData?.cardSellValueBonus;
        const editionsMap = player.roguelikeData?.cardEditions;
        const hasVintageCurator = Boolean(player.roguelikeData?.chosenRelics?.includes('relic_syn_vintage_curator'));
        let vintageBonus = 0;
        let vintageSoldCount = 0;
        for (const card of cards) {
          const bonus = sellBonusMap?.[card.name] ?? 0;
          if (bonus > 0) {
            vintageBonus += bonus;
          }
          if (editionsMap?.[card.name] === 'vintage') {
            vintageSoldCount++;
          }
        }
        const curatorBonus = hasVintageCurator ? cards.length * 3 : 0;
        const totalMC = cards.length + vintageBonus + curatorBonus;
        player.megaCredits += totalMC;
        cards.forEach((card) => player.discardCardFromHand(card));
        if (hasVintageCurator && vintageSoldCount > 0 && player.roguelikeData) {
          player.roguelikeData.runLuckBonus = (player.roguelikeData.runLuckBonus ?? 0) + vintageSoldCount * 5;
          player.drawCard(vintageSoldCount);
          player.game.log('💎 Antique Auction House: ${0} drew ${1} card(s) & gained +${2} 🍀 Luck from Vintage sale!', (b) =>
            b.player(player).number(vintageSoldCount).number(vintageSoldCount * 5),
          );
        }
        this.projectPlayed(player);
        if (vintageBonus > 0 || curatorBonus > 0) {
          player.game.log('${0} sold ${1} patents for ${2} M€ (+${3} M€ bonus)', (b) =>
            b.player(player).number(cards.length).number(totalMC).number(vintageBonus + curatorBonus),
          );
        } else {
          player.game.log('${0} sold ${1} patents', (b) => b.player(player).number(cards.length));
        }
        return undefined;
      });
  }
}
