import * as responses from '../server/responses';
import {Handler} from './Handler';
import {Context} from './IHandler';
import {Request} from '../Request';
import {Response} from '../Response';
import {readBody} from './readBody';
import {ProfileManager} from '../roguelike/ProfileManager';
import {extractRequestFirebaseUser} from '../roguelike/FirebaseAuthVerifier';
import {CardName} from '../../common/cards/CardName';
import {UpgradeNodeId} from '../../common/roguelike/UpgradeNode';
import {AscensionNodeId} from '../../common/roguelike/AscensionTree';
import {
  RoguelikeProfile,
  getAvailableAscensionPoints,
  getProfileProgressionSpeed,
  isValidProgressionSpeed,
} from '../../common/roguelike/Profile';
import {getLevel} from '../../common/roguelike/Leveling';
import {AutoUpgradeStrategy, AUTO_UPGRADE_STRATEGIES} from '../../common/roguelike/CardUpgrade';
import {ALL_MECHANIC_TUTORIAL_IDS, isMechanicTutorialId} from '../../common/roguelike/MechanicTutorials';
import {getRoguelikeSettings} from '../roguelike/RoguelikeGameSetup';

const MAX_PROFILE_NAME_LENGTH = 40;
const MAX_PROFILES_PER_OWNER = 12;
const SAFE_GUEST_ID_RE = /^[a-f0-9-]{16,64}$/;

function extractRequestGuestOwner(req: Request): string | undefined {
  const raw = req.headers['x-roguelike-guest-id'];
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmed = value.trim().toLowerCase();
  if (!SAFE_GUEST_ID_RE.test(trimmed)) {
    return undefined;
  }
  return `guest:${trimmed}`;
}

function isProductionAuthEnforced(): boolean {
  return Boolean(process.env.FIREBASE_PROJECT_ID);
}

/** Parse JSON body safely using upstream's bounded readBody helper. */
async function parseJsonBody<T>(req: Request): Promise<T | undefined> {
  try {
    const raw = await readBody(req);
    return JSON.parse(raw) as T;
  } catch {
    return undefined;
  }
}

function validateProfileName(name: unknown): string | undefined {
  if (typeof name !== 'string') {
    return undefined;
  }
  const trimmed = name.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_PROFILE_NAME_LENGTH) {
    return undefined;
  }
  return trimmed;
}

/**
 * Verifies the caller is authorized to read/mutate the target profile.
 * - Firebase-owned profiles require a verified Firebase Bearer token matching ownerUid.
 * - Guest-owned profiles (`guest:<token>`) require the matching per-browser X-Roguelike-Guest-Id header.
 * - Legacy unclaimed profiles (no ownerUid) remain accessible in local dev/tests only;
 *   in production they are blocked from anonymous access.
 */
export async function authorizeProfileAccess(
  req: Request,
  res: Response,
  profileId: string,
): Promise<RoguelikeProfile | undefined> {
  const profile = ProfileManager.getInstance().getProfile(profileId);
  if (!profile) {
    responses.notFound(req, res);
    return undefined;
  }
  if (!profile.ownerUid) {
    if (isProductionAuthEnforced()) {
      responses.forbidden(req, res, 'Sign in as the profile owner to access this profile');
      return undefined;
    }
    return profile;
  }
  if (profile.ownerUid.startsWith('guest:')) {
    const guestOwner = extractRequestGuestOwner(req);
    if (guestOwner !== profile.ownerUid) {
      responses.forbidden(req, res, 'This guest profile belongs to another browser session');
      return undefined;
    }
    return profile;
  }
  const user = await extractRequestFirebaseUser(req);
  if (!user || user.uid !== profile.ownerUid) {
    responses.forbidden(req, res, 'Sign in as the profile owner to access this profile');
    return undefined;
  }
  return profile;
}

/**
 * GET /api/roguelike/profiles - List profiles visible to the caller
 */
export class ApiRoguelikeProfiles extends Handler {
  public static readonly INSTANCE = new ApiRoguelikeProfiles();

  private constructor() {
    super();
  }

  public override async get(req: Request, res: Response, _ctx: Context): Promise<void> {
    const user = await extractRequestFirebaseUser(req);
    const guestOwner = extractRequestGuestOwner(req);
    const effectiveOwner = user?.uid ?? guestOwner;

    if (!effectiveOwner && isProductionAuthEnforced()) {
      responses.writeJson(res, []);
      return;
    }

    const profiles = ProfileManager.getInstance().getProfilesForOwner(effectiveOwner);
    const summaries = profiles.map((p) => ({
      id: p.id,
      name: p.name,
      ownerUid: p.ownerUid,
      totalXP: p.totalXP,
      level: getLevel(p.totalXP),
      ascensionPoints: getAvailableAscensionPoints(p),
      ascensionCount: p.ascensionCount ?? 0,
      ascensionNodes: p.ascensionTree?.unlockedNodes.length ?? 0,
      totalRuns: p.stats.totalRuns,
      totalWins: p.stats.totalWins,
      activeRun: p.activeRun,
      progressionSpeed: getProfileProgressionSpeed(p),
      debugMode: Boolean(p.debugMode),
    }));
    responses.writeJson(res, summaries);
  }

  public override async post(req: Request, res: Response, _ctx: Context): Promise<void> {
    const body = await parseJsonBody<{
      name?: unknown;
      skipTutorials?: unknown;
      progressionSpeed?: unknown;
      debugMode?: unknown;
    }>(req);
    const validName = validateProfileName(body?.name);
    if (!validName) {
      responses.badRequest(req, res, `name must be 1-${MAX_PROFILE_NAME_LENGTH} characters`);
      return;
    }

    const skipTutorials = body?.skipTutorials === true;
    const progressionSpeed = isValidProgressionSpeed(body?.progressionSpeed) ?
      body.progressionSpeed : 1;
    const debugMode = body?.debugMode === true;

    const user = await extractRequestFirebaseUser(req);
    const guestOwner = extractRequestGuestOwner(req);
    const effectiveOwner = user?.uid ?? guestOwner;

    if (!effectiveOwner && isProductionAuthEnforced()) {
      responses.badRequest(req, res, 'Missing browser session token or sign-in');
      return;
    }

    if (effectiveOwner) {
      const existingCount = ProfileManager.getInstance().getProfilesForOwner(effectiveOwner).length;
      if (existingCount >= MAX_PROFILES_PER_OWNER) {
        responses.badRequest(req, res, `Maximum of ${MAX_PROFILES_PER_OWNER} profiles per account reached`);
        return;
      }
    }

    const profile = ProfileManager.getInstance().createProfile(validName, effectiveOwner, {
      skipTutorials,
      progressionSpeed,
      debugMode,
    });
    await ProfileManager.getInstance().flush();
    responses.writeJson(res, profile);
  }
}

/**
 * GET/PUT/POST /api/roguelike/profile?id=xxx - Single profile operations
 */
export class ApiRoguelikeProfile extends Handler {
  public static readonly INSTANCE = new ApiRoguelikeProfile();

  private constructor() {
    super();
  }

  public override async get(req: Request, res: Response, ctx: Context): Promise<void> {
    const profileId = ctx.url.searchParams.get('id');
    if (!profileId) {
      responses.badRequest(req, res, 'missing id parameter');
      return;
    }

    const profile = await authorizeProfileAccess(req, res, profileId);
    if (!profile) {
      return;
    }

    responses.writeJson(res, profile);
  }

  public override async put(req: Request, res: Response, ctx: Context): Promise<void> {
    const profileId = ctx.url.searchParams.get('id');
    if (!profileId) {
      responses.badRequest(req, res, 'missing id parameter');
      return;
    }

    const existing = await authorizeProfileAccess(req, res, profileId);
    if (!existing) {
      return;
    }

    const body = await parseJsonBody<{name?: unknown}>(req);
    if (!body) {
      responses.badRequest(req, res, 'invalid body');
      return;
    }

    const validName = validateProfileName(body.name);
    if (validName) {
      const profile = ProfileManager.getInstance().updateProfileName(profileId, validName);
      if (!profile) {
        responses.notFound(req, res);
        return;
      }
      await ProfileManager.getInstance().flush();
      responses.writeJson(res, profile);
    } else {
      responses.badRequest(req, res, `name must be 1-${MAX_PROFILE_NAME_LENGTH} characters`);
    }
  }

  public override async post(req: Request, res: Response, ctx: Context): Promise<void> {
    const profileId = ctx.url.searchParams.get('id');
    const action = ctx.url.searchParams.get('action');

    if (!profileId) {
      responses.badRequest(req, res, 'missing id parameter');
      return;
    }

    if (action === 'claim') {
      const user = await extractRequestFirebaseUser(req);
      if (!user) {
        responses.forbidden(req, res, 'Sign in to claim a profile');
        return;
      }
      const guestOwner = extractRequestGuestOwner(req);
      const claimed = ProfileManager.getInstance().claimProfile(profileId, user.uid, guestOwner);
      if (!claimed) {
        responses.forbidden(req, res, 'Profile not found or already claimed');
        return;
      }
      await ProfileManager.getInstance().flush();
      responses.writeJson(res, claimed);
      return;
    }

    const existing = await authorizeProfileAccess(req, res, profileId);
    if (!existing) {
      return;
    }

    if (action === 'delete') {
      const success = ProfileManager.getInstance().deleteProfile(profileId);
      if (!success) {
        responses.notFound(req, res);
        return;
      }
      await ProfileManager.getInstance().flush();
      responses.writeJson(res, {success: true});
    } else {
      responses.badRequest(req, res, 'unknown action');
    }
  }
}

/**
 * POST /api/roguelike/upgrade - Unlock an upgrade node
 */
export class ApiRoguelikeUpgrade extends Handler {
  public static readonly INSTANCE = new ApiRoguelikeUpgrade();

  private constructor() {
    super();
  }

  public override async post(req: Request, res: Response, _ctx: Context): Promise<void> {
    const body = await parseJsonBody<{profileId?: string; nodeId?: UpgradeNodeId}>(req);
    if (!body?.profileId || !body?.nodeId) {
      responses.badRequest(req, res, 'missing profileId or nodeId');
      return;
    }

    const existing = await authorizeProfileAccess(req, res, body.profileId);
    if (!existing) {
      return;
    }

    const result = ProfileManager.getInstance().unlockUpgrade(body.profileId, body.nodeId);
    if (!result.success) {
      responses.badRequest(req, res, result.error ?? 'Unknown error');
      return;
    }

    const profile = ProfileManager.getInstance().getProfile(body.profileId);
    if (!profile) {
      responses.notFound(req, res);
      return;
    }
    await ProfileManager.getInstance().flush();
    responses.writeJson(res, profile);
  }
}

/**
 * POST /api/roguelike/ban - Ban or unban a card
 */
export class ApiRoguelikeBan extends Handler {
  public static readonly INSTANCE = new ApiRoguelikeBan();

  private constructor() {
    super();
  }

  public override async post(req: Request, res: Response, _ctx: Context): Promise<void> {
    const body = await parseJsonBody<{profileId?: string; cardName?: CardName; action?: 'ban' | 'unban'}>(req);
    if (!body?.profileId || !body?.cardName || !body?.action) {
      responses.badRequest(req, res, 'missing profileId, cardName, or action');
      return;
    }

    const existing = await authorizeProfileAccess(req, res, body.profileId);
    if (!existing) {
      return;
    }

    let result: {success: boolean; error?: string};
    if (body.action === 'ban') {
      result = ProfileManager.getInstance().banCard(body.profileId, body.cardName);
    } else if (body.action === 'unban') {
      result = ProfileManager.getInstance().unbanCard(body.profileId, body.cardName);
    } else {
      responses.badRequest(req, res, 'action must be "ban" or "unban"');
      return;
    }

    if (!result.success) {
      responses.badRequest(req, res, result.error ?? 'Unknown error');
      return;
    }

    const profile = ProfileManager.getInstance().getProfile(body.profileId);
    if (!profile) {
      responses.notFound(req, res);
      return;
    }
    await ProfileManager.getInstance().flush();
    responses.writeJson(res, profile);
  }
}

/**
 * POST /api/roguelike/ascension - Unlock an ascension tree node
 */
export class ApiRoguelikeAscension extends Handler {
  public static readonly INSTANCE = new ApiRoguelikeAscension();

  private constructor() {
    super();
  }

  public override async post(req: Request, res: Response, _ctx: Context): Promise<void> {
    const body = await parseJsonBody<{profileId?: string; nodeId?: AscensionNodeId}>(req);
    if (!body?.profileId || !body?.nodeId) {
      responses.badRequest(req, res, 'missing profileId or nodeId');
      return;
    }

    const existing = await authorizeProfileAccess(req, res, body.profileId);
    if (!existing) {
      return;
    }

    const result = ProfileManager.getInstance().unlockAscensionNode(body.profileId, body.nodeId);
    if (!result.success) {
      responses.badRequest(req, res, result.error ?? 'Unknown error');
      return;
    }

    const profile = ProfileManager.getInstance().getProfile(body.profileId);
    if (!profile) {
      responses.notFound(req, res);
      return;
    }
    await ProfileManager.getInstance().flush();
    responses.writeJson(res, profile);
  }
}

/**
 * POST /api/roguelike/card-upgrade - Purchase a per-card upgrade
 */
export class ApiRoguelikeCardUpgrade extends Handler {
  public static readonly INSTANCE = new ApiRoguelikeCardUpgrade();

  private constructor() {
    super();
  }

  public override async post(req: Request, res: Response, _ctx: Context): Promise<void> {
    const body = await parseJsonBody<{
      profileId?: string;
      cardName?: CardName;
      upgradeId?: string;
      mode?: 'single' | 'auto_all' | 'toggle_auto_ban';
      strategy?: AutoUpgradeStrategy;
      cardNames?: CardName[];
      enabled?: boolean;
    }>(req);
    if (!body?.profileId) {
      responses.badRequest(req, res, 'missing profileId');
      return;
    }

    const existing = await authorizeProfileAccess(req, res, body.profileId);
    if (!existing) {
      return;
    }

    if (body.mode === 'toggle_auto_ban') {
      if (!body.cardName) {
        responses.badRequest(req, res, 'missing cardName');
        return;
      }
      const toggleResult = ProfileManager.getInstance().setCardAutoBan(
        body.profileId,
        body.cardName,
        Boolean(body.enabled),
      );
      if (!toggleResult.success) {
        responses.badRequest(req, res, toggleResult.error ?? 'Unknown error');
        return;
      }
      const profile = ProfileManager.getInstance().getProfile(body.profileId);
      if (!profile) {
        responses.notFound(req, res);
        return;
      }
      await ProfileManager.getInstance().flush();
      responses.writeJson(res, {
        profile,
        autoBanned: toggleResult.autoBanned,
      });
      return;
    }

    if (body.mode === 'auto_all') {
      const strategy = body.strategy ?? 'auto';
      if (!AUTO_UPGRADE_STRATEGIES.includes(strategy)) {
        responses.badRequest(req, res, 'invalid auto-upgrade strategy');
        return;
      }
      const bulkResult = ProfileManager.getInstance().autoUpgradeCards(body.profileId, strategy, body.cardNames);
      if (!bulkResult.success) {
        responses.badRequest(req, res, bulkResult.error ?? 'Unknown error');
        return;
      }
      const profile = ProfileManager.getInstance().getProfile(body.profileId);
      if (!profile) {
        responses.notFound(req, res);
        return;
      }
      await ProfileManager.getInstance().flush();
      responses.writeJson(res, {
        profile,
        cardsUpgraded: bulkResult.cardsUpgraded,
        ranksPurchased: bulkResult.ranksPurchased,
      });
      return;
    }

    if (!body.cardName || !body.upgradeId) {
      responses.badRequest(req, res, 'missing cardName or upgradeId');
      return;
    }

    const result = ProfileManager.getInstance().purchaseCardUpgrade(body.profileId, body.cardName, body.upgradeId);
    if (!result.success) {
      responses.badRequest(req, res, result.error ?? 'Unknown error');
      return;
    }

    const profile = ProfileManager.getInstance().getProfile(body.profileId);
    if (!profile) {
      responses.notFound(req, res);
      return;
    }
    await ProfileManager.getInstance().flush();
    responses.writeJson(res, profile);
  }
}

/**
 * POST /api/roguelike/ascend - Ascend (prestige): convert this cycle's XP into
 * permanent ascension points and reset the rest of the profile.
 */
export class ApiRoguelikeAscend extends Handler {
  public static readonly INSTANCE = new ApiRoguelikeAscend();

  private constructor() {
    super();
  }

  public override async post(req: Request, res: Response, _ctx: Context): Promise<void> {
    const body = await parseJsonBody<{profileId?: string}>(req);
    if (!body?.profileId) {
      responses.badRequest(req, res, 'missing profileId');
      return;
    }

    const existing = await authorizeProfileAccess(req, res, body.profileId);
    if (!existing) {
      return;
    }

    const result = ProfileManager.getInstance().ascend(body.profileId);
    if (!result.success) {
      responses.badRequest(req, res, result.error ?? 'Unknown error');
      return;
    }

    await ProfileManager.getInstance().flush();
    responses.writeJson(res, {profile: result.profile, pointsEarned: result.pointsEarned});
  }
}

/**
 * GET /api/roguelike/settings?id=xxx - Computed starting bonuses for a profile
 */
export class ApiRoguelikeSettings extends Handler {
  public static readonly INSTANCE = new ApiRoguelikeSettings();

  private constructor() {
    super();
  }

  public override async get(req: Request, res: Response, ctx: Context): Promise<void> {
    const profileId = ctx.url.searchParams.get('id');
    if (!profileId) {
      responses.badRequest(req, res, 'missing id parameter');
      return;
    }

    const existing = await authorizeProfileAccess(req, res, profileId);
    if (!existing) {
      return;
    }

    const settings = getRoguelikeSettings(profileId);
    if (!settings) {
      responses.notFound(req, res);
      return;
    }

    responses.writeJson(res, settings);
  }
}

/**
 * POST /api/roguelike/tutorial-seen
 * Body: { profileId: string, tutorialId?: MechanicTutorialId, dismissAll?: boolean }
 * Marks one or all first-time mechanic tutorials as seen on a profile and flushes to storage.
 */
export class ApiRoguelikeTutorialSeen extends Handler {
  public static readonly INSTANCE = new ApiRoguelikeTutorialSeen();

  private constructor() {
    super();
  }

  public override async post(req: Request, res: Response, _ctx: Context): Promise<void> {
    const body = await parseJsonBody<{profileId?: unknown; tutorialId?: unknown; dismissAll?: unknown}>(req);
    if (!body || typeof body.profileId !== 'string' || !body.profileId) {
      responses.badRequest(req, res, 'missing profileId');
      return;
    }

    const existing = await authorizeProfileAccess(req, res, body.profileId);
    if (!existing) {
      return;
    }

    let ids: ReadonlyArray<import('../../common/roguelike/MechanicTutorials').MechanicTutorialId>;
    if (body.dismissAll === true) {
      ids = ALL_MECHANIC_TUTORIAL_IDS;
    } else if (isMechanicTutorialId(body.tutorialId)) {
      ids = [body.tutorialId];
    } else {
      responses.badRequest(req, res, 'invalid tutorialId');
      return;
    }

    const updated = ProfileManager.getInstance().markTutorialsSeen(body.profileId, ids);
    if (!updated) {
      responses.notFound(req, res);
      return;
    }

    await ProfileManager.getInstance().flush();
    responses.writeJson(res, {ok: true, seenTutorials: updated.seenTutorials ?? []});
  }
}

/**
 * POST /api/roguelike/achievement-unlock
 * Body: { profileId: string, nodeId: string }
 * Spends permanent Achievement Points to unlock a node in the Achievement Unlock Tree.
 */
export class ApiRoguelikeAchievementUnlock extends Handler {
  public static readonly INSTANCE = new ApiRoguelikeAchievementUnlock();

  public override async post(req: Request, res: Response, _ctx: Context): Promise<void> {
    const body = await parseJsonBody<{profileId?: unknown; nodeId?: unknown}>(req);
    if (!body || typeof body.profileId !== 'string' || !body.profileId || typeof body.nodeId !== 'string' || !body.nodeId) {
      responses.badRequest(req, res, 'profileId and nodeId are required');
      return;
    }

    const existing = await authorizeProfileAccess(req, res, body.profileId);
    if (!existing) {
      return;
    }

    const result = ProfileManager.getInstance().unlockAchievementNode(
      body.profileId,
      body.nodeId as import('../../common/roguelike/Achievements').AchievementNodeId,
    );
    if (!result.success || !result.profile) {
      responses.badRequest(req, res, result.error ?? 'Failed to unlock achievement node');
      return;
    }

    await ProfileManager.getInstance().flush();
    responses.writeJson(res, result.profile);
  }
}
