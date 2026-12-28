import {expect} from 'chai';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import {ProfileManager} from '../../src/server/roguelike/ProfileManager';
import {
  ALL_MECHANIC_TUTORIAL_IDS,
  MECHANIC_GUIDE_SECTIONS,
  MECHANIC_TUTORIALS,
} from '../../src/common/roguelike/MechanicTutorials';

describe('Multi-user profile isolation & Field Guide coverage', () => {
  let tmpDir: string;
  let pm: ProfileManager;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tfm-multiuser-'));
    pm = new ProfileManager(tmpDir);
  });

  afterEach(() => {
    fs.rmSync(tmpDir, {recursive: true, force: true});
  });

  it('isolates guest browser sessions from each other and from signed-in users', () => {
    const guestA = 'guest:aaaaaaaaaaaaaaaa1111111111111111';
    const guestB = 'guest:bbbbbbbbbbbbbbbb2222222222222222';
    const firebaseUser = 'uid_alice_123';

    const pA = pm.createProfile('Alice Guest', guestA);
    const pB = pm.createProfile('Bob Guest', guestB);
    const pCloud = pm.createProfile('Alice Cloud', firebaseUser);

    expect(pm.getProfilesForOwner(guestA).map((p) => p.id)).to.deep.equal([pA.id]);
    expect(pm.getProfilesForOwner(guestB).map((p) => p.id)).to.deep.equal([pB.id]);
    expect(pm.getProfilesForOwner(firebaseUser).map((p) => p.id)).to.deep.equal([pCloud.id]);
    // Unclaimed listing does not include guest-owned or user-owned profiles
    expect(pm.getProfilesForOwner(undefined)).to.have.length(0);
  });

  it('allows a signed-in user to claim their own browser guest profile, but blocks hijacking another guest profile', () => {
    const guestA = 'guest:aaaaaaaaaaaaaaaa1111111111111111';
    const guestB = 'guest:bbbbbbbbbbbbbbbb2222222222222222';
    const pA = pm.createProfile('Alice Guest', guestA);

    // Another browser cannot claim Alice's guest profile
    expect(pm.claimProfile(pA.id, 'uid_mallory', guestB)).to.be.undefined;
    expect(pm.getProfile(pA.id)?.ownerUid).to.equal(guestA);

    // Alice signing in from the same browser CAN claim her guest profile
    const claimed = pm.claimProfile(pA.id, 'uid_alice', guestA);
    expect(claimed?.ownerUid).to.equal('uid_alice');
  });

  it('includes every mechanic tutorial in the Field Guide sections with non-empty copy', () => {
    const covered = new Set(MECHANIC_GUIDE_SECTIONS.flatMap((s) => s.tutorialIds));
    for (const id of ALL_MECHANIC_TUTORIAL_IDS) {
      expect(covered.has(id), `Missing ${id} in MECHANIC_GUIDE_SECTIONS`).to.be.true;
      const def = MECHANIC_TUTORIALS[id];
      expect(def.title.length).to.be.greaterThan(0);
      expect(def.bullets.length).to.be.greaterThan(0);
      expect(def.tip.length).to.be.greaterThan(0);
    }
  });
});
