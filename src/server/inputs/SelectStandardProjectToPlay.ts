import {Payment} from '../../common/inputs/Payment';
import {IStandardProjectCard} from '../cards/IStandardProjectCard';
import {IPlayer} from '../IPlayer';
import {SelectProjectCardToPlayResponse} from '../../common/inputs/InputResponse';
import {CardName} from '../../common/cards/CardName';
import {InputError} from './InputError';
import {PaymentOptions} from '../../common/inputs/Payment';
import {Config, PlayCardMetadata, SelectCardToPlay} from './SelectCardToPlay';
import {MAX_VENUS_SCALE} from '../../common/constants';
import {PartyHooks} from '../turmoil/parties/PartyHooks';

const MAX_BULK_STANDARD_PROJECTS = 20;

export class SelectStandardProjectToPlay extends SelectCardToPlay<IStandardProjectCard> {
  constructor(
    player: IPlayer,
    cards: ReadonlyArray<IStandardProjectCard>,
    config?: Config) {
    super(player, cards, config);
    this.buttonLabel = config?.buttonLabel ?? 'Play Standard Project';
  }

  protected override getMaxCount(card: IStandardProjectCard): number {
    if (this.config?.allowMultiple !== true) {
      return 1;
    }
    const details = this.extras.get(card.name);
    if (details?.overriddenCost !== undefined) {
      return 1;
    }
    if (details !== undefined) {
      const r = details.reserveUnits;
      if (r.megacredits > 0 || r.steel > 0 || r.titanium > 0 || r.plants > 0 || r.energy > 0 || r.heat > 0) {
        return 1;
      }
    }
    if (!card.canAct(this.player)) {
      return 1;
    }
    // Avoid colliding with Reds TR payment prompts on bulk standard projects
    if (card.tr !== undefined && PartyHooks.reds01PolicyInEffect(this.player)) {
      return 1;
    }

    const game = this.player.game;
    let boardCap = 1;
    switch (card.name) {
    case CardName.POWER_PLANT_STANDARD_PROJECT:
    case CardName.BUFFER_GAS_STANDARD_PROJECT:
      boardCap = MAX_BULK_STANDARD_PROJECTS;
      break;
    case CardName.ASTEROID_STANDARD_PROJECT:
      boardCap = Math.max(1, Math.floor((game.max.temperature - game.getTemperature()) / 2));
      break;
    case CardName.AQUIFER_STANDARD_PROJECT:
      boardCap = Math.max(1, game.max.oceans - game.board.getOceanSpaces().length);
      break;
    case CardName.GREENERY_STANDARD_PROJECT:
      boardCap = Math.max(1, game.board.getAvailableSpacesOnLand(this.player).length);
      break;
    case CardName.CITY_STANDARD_PROJECT: {
      // Each city blocks itself + up to 6 neighbors, so ceil(available / 7) guarantees valid placement.
      const availCity = game.board.getAvailableSpacesForCity(this.player).length;
      boardCap = Math.max(1, Math.ceil(availCity / 7));
      break;
    }
    case CardName.AIR_SCRAPPING_STANDARD_PROJECT:
    case CardName.AIR_SCRAPPING_STANDARD_PROJECT_VARIANT:
      boardCap = Math.max(1, Math.floor((MAX_VENUS_SCALE - game.getVenusScaleLevel()) / 2));
      break;
    case CardName.BUILD_COLONY_STANDARD_PROJECT:
      boardCap = Math.max(
        1,
        game.colonies.filter((c) => c.isActive && !c.isFull() && !c.colonies.includes(this.player.id)).length,
      );
      break;
    default:
      return 1;
    }

    const unitCost = card.getAdjustedCost(this.player);
    let affordCap = boardCap;
    if (unitCost > 0) {
      const canPayWith = card.canPayWith(this.player);
      const maxPayment: Payment = {
        megacredits: this.player.megaCredits,
        heat: this.player.canUseHeatAsMegaCredits ? this.player.availableHeat() : 0,
        steel: canPayWith.steel === true ? this.player.steel : 0,
        titanium: (canPayWith.titanium === true || this.player.canUseTitaniumAsMegacredits) ? this.player.titanium : 0,
        plants: 0,
        microbes: 0,
        floaters: 0,
        lunaArchivesScience: 0,
        spireScience: this.player.getSpendable('spireScience'),
        seeds: canPayWith.seeds === true ? this.player.getSpendable('seeds') : 0,
        auroraiData: this.player.getSpendable('auroraiData'),
        graphene: 0,
        kuiperAsteroids: canPayWith.kuiperAsteroids === true ? this.player.getSpendable('kuiperAsteroids') : 0,
      };
      const totalSpendable = this.player.payingAmount(maxPayment, {
        heat: this.player.canUseHeatAsMegaCredits,
        steel: canPayWith.steel,
        titanium: canPayWith.titanium,
        lunaTradeFederationTitanium: this.player.canUseTitaniumAsMegacredits,
        seeds: canPayWith.seeds,
        auroraiData: this.player.tableau.has(CardName.AURORAI),
        spireScience: this.player.tableau.has(CardName.SPIRE),
        kuiperAsteroids: canPayWith.kuiperAsteroids ? this.player.tableau.has(CardName.KUIPER_COOPERATIVE) : false,
      });
      affordCap = Math.max(1, Math.floor(totalSpendable / unitCost));
    }

    return Math.max(1, Math.min(boardCap, affordCap, MAX_BULK_STANDARD_PROJECTS));
  }

  public validate(card: IStandardProjectCard, input: SelectProjectCardToPlayResponse, details: PlayCardMetadata) {
    // The client greys out projects whose canAct is false (via the `enabled` array), but the
    // server must enforce it too: process() never consults `enabled`, and projects whose
    // requirement isn't just the M€ cost (e.g. Collusion spending corruption) would otherwise
    // execute regardless. See https://github.com/terraforming-mars/terraforming-mars/issues/8238.
    //
    // This only matters for menus that offer non-actable projects (the standard projects menu and
    // Established Methods). A discounted play (overriddenCost set, e.g. Standard Technology) is
    // already handed a canAct-filtered list, so re-checking here is redundant and, worse, would
    // re-evaluate affordability at the full undiscounted cost and reject a play the player can
    // afford at the discount. See https://github.com/terraforming-mars/terraforming-mars/issues/8247.
    if (details.overriddenCost === undefined && !card.canAct(this.player)) {
      throw new InputError('You cannot play this standard project');
    }
    const canPayWith = card.canPayWith(this.player);
    const paymentOptions: Partial<PaymentOptions> = {
      heat: this.player.canUseHeatAsMegaCredits,
      steel: canPayWith.steel,
      titanium: canPayWith.titanium,
      lunaTradeFederationTitanium: this.player.canUseTitaniumAsMegacredits,
      seeds: canPayWith.seeds,
      auroraiData: this.player.tableau.has(CardName.AURORAI),
      spireScience: this.player.tableau.has(CardName.SPIRE),
      kuiperAsteroids: canPayWith.kuiperAsteroids ? this.player.tableau.has(CardName.KUIPER_COOPERATIVE) : false,
    };

    const reserveUnits = details.reserveUnits;

    if (!this.player.canSpend(input.payment, reserveUnits)) {
      throw new InputError('You do not have that many resources');
    }
    const count = input.count ?? 1;
    const amountPaid = this.player.payingAmount(input.payment, paymentOptions);
    const requiredCost = (details.overriddenCost ?? card.getAdjustedCost(this.player)) * count;
    if (amountPaid < requiredCost) {
      throw new InputError('Did not spend enough to pay for standard project');
    }
    return undefined;
  }

  // Public for tests
  public payAndPlay(card: IStandardProjectCard, payment: Payment, count = 1) {
    card.payAndExecute(this.player, payment, count);
    this.cb(card);
  }
}
