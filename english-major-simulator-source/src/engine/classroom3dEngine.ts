import {
  Aabb2D,
  BossHitEventSpec,
  BossMoveId,
  CLASSROOM_CONFIG,
  DeskConfig,
  INNER_GENICHIRO_MOVES,
  PHASE1_SCOLD_LINES,
  PerilousKind,
  Vec2,
  buildDeskConfigs,
} from '@/data/classroom3d';

export type ClassroomPhase =
  | 'SEATED'
  | 'PHASE1_SCOLD'
  | 'PHASE1_FIGHT'
  | 'PHASE1_DEFEATED'
  | 'PHASE2_CUTSCENE'
  | 'PHASE2_COMBAT'
  | 'VICTORY'
  | 'DEFEAT';

export type PlayerAction =
  | 'SEATED'
  | 'IDLE'
  | 'MOVE'
  | 'PUNCH'
  | 'STICK_SWING'
  | 'BLOCK'
  | 'DODGE'
  | 'HEAL'
  | 'THROW_POOP'
  | 'MIKIRI'
  | 'GUARD_BROKEN'
  | 'HITSTUN';

export type LecturerAnimState =
  | 'LECTURING'
  | 'SCOLDING'
  | 'CHASE'
  | 'PHASE1_WINDUP'
  | 'PHASE1_STRIKE'
  | 'HITSTUN'
  | 'KNOCKED_DOWN'
  | 'CUTSCENE_RISE'
  | 'CUTSCENE_SPLIT'
  | 'COMBAT_READY'
  | 'BOSS_ATTACK'
  | 'BOSS_BLOCK'
  | 'BOSS_STAGGER'
  | 'POSTURE_BROKEN'
  | 'LIGHTNING_STUN';

export type ClassroomAudioVfxEvent =
  | { type: 'STAND_UP' }
  | { type: 'JUMP' }
  | { type: 'POOP_THROW' }
  | { type: 'POOP_HIT'; x: number; y: number; z: number }
  | { type: 'PUNCH_SWING' }
  | { type: 'PUNCH_HIT'; x: number; y: number; z: number }
  | { type: 'PLAYER_HIT'; isSlap?: boolean }
  | { type: 'PHASE1_KO' }
  | { type: 'CUTSCENE_START' }
  | { type: 'BOSS_BAR_SHOW' }
  | { type: 'DESKS_SPLIT' }
  | { type: 'DRAW_STICK' }
  | { type: 'STICK_SWING'; comboStep: number }
  | { type: 'STICK_HIT'; x: number; y: number; z: number }
  | { type: 'BOSS_BLOCK'; x: number; y: number; z: number }
  | { type: 'BOSS_DEFLECT'; x: number; y: number; z: number }
  | { type: 'PLAYER_DEFLECT'; x: number; y: number; z: number }
  | { type: 'PLAYER_BLOCK'; x: number; y: number; z: number }
  | { type: 'GUARD_BREAK' }
  | { type: 'PERILOUS'; kind: PerilousKind }
  | { type: 'MIKIRI_COUNTER'; x: number; y: number; z: number }
  | { type: 'HEAD_STOMP'; x: number; y: number; z: number }
  | { type: 'ARROW_FIRE' }
  | { type: 'LIGHTNING_CAST'; x: number; y: number; z: number }
  | { type: 'LIGHTNING_CATCH' }
  | { type: 'LIGHTNING_REVERSE'; x: number; y: number; z: number }
  | { type: 'LIGHTNING_COUNTER_BOSS'; x: number; y: number; z: number }
  | { type: 'LIGHTNING_SHOCK_BOSS'; x: number; y: number; z: number }
  | { type: 'TOMOE_AWAKEN'; x: number; y: number; z: number }
  | { type: 'GUARD_RAISE' }
  | { type: 'DODGE' }
  | { type: 'HEAL_DRINK' }
  | { type: 'DEATHBLOW'; x: number; y: number; z: number }
  | { type: 'SECRET_SKIP' };

export interface DeskRuntimeState {
  config: DeskConfig;
  x: number;
  z: number;
  yaw: number;
}

export interface PoopProjectileState {
  active: boolean;
  startX: number;
  startY: number;
  startZ: number;
  x: number;
  y: number;
  z: number;
  progress: number;
  duration: number;
}

export interface CombatProjectileState {
  id: number;
  kind: 'arrow' | 'boss_lightning' | 'player_lightning';
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  yaw: number;
  hpDamage: number;
  playerPostureDamage: number;
  bossPostureOnDeflect: number;
  life: number;
}

export interface PlayerRuntimeState {
  x: number;
  y: number;
  z: number;
  vy: number;
  isGrounded: boolean;
  canAirStomp: boolean;
  yaw: number;
  vx: number;
  vz: number;
  hp: number;
  maxHp: number;
  posture: number;
  maxPosture: number;
  postureDecayDelay: number;
  healBottles: number;
  maxHealBottles: number;
  weapon: 'FISTS' | 'WOODEN_STICK';
  action: PlayerAction;
  actionTimer: number;
  actionDuration: number;
  comboStep: number;
  comboResetTimer: number;
  attackHitApplied: boolean;
  isBlocking: boolean;
  deflectWindowTimer: number;
  dodgeCooldown: number;
  dodgeDirX: number;
  dodgeDirZ: number;
  healApplied: boolean;
  lightningChargeTimer: number; // 空中接住巴流雷電後可按左鍵「雷電奉還」
  moveSpeedNorm: number;
}

export interface LecturerRuntimeState {
  x: number;
  y: number;
  z: number;
  yaw: number;
  anim: LecturerAnimState;
  animTimer: number;
  hp: number;
  hpTrail: number;
  maxHp: number;
  posture: number;
  maxPosture: number;
  postureDecayDelay: number;
  deathblowsLeft: number; // 3 = 一階, 2 = 二階, 1 = 三階巴流雷電
  maxDeathblows: number;
  isWayOfTomoe: boolean;
  attackCooldown: number;
  attackHitApplied: boolean;
  hitFlashTimer: number;
  hpHitJolt: number;
  scoldLine: string;
  strafeSign: number;
  strafeTimer: number;

  // 心中的弦一郎招式狀態機
  activeMove: BossMoveId;
  moveTimer: number;
  moveHitIndex: number;
  movePerilousFired: boolean;
  queuedMove: BossMoveId;
  activeSlashTimer: number;
  activeSlashTilt: number;
  activeSlashDir: 1 | -1;
  activeSlashIsSakura: boolean;
  activeSlashIsLightning: boolean;
  blocksTaken: number;
  aiDecisionTimer: number;
  lastMove: BossMoveId;
  staggerDuration: number;
}

export interface InputSnapshot {
  moveForward: number;
  moveRight: number;
  cameraYaw: number;
  attackPressed: boolean;
  blockHeld: boolean;
  blockJustPressed: boolean;
  throwPoopPressed: boolean;
  dodgePressed: boolean;
  jumpPressed: boolean;
  healPressed: boolean;
}

export interface ClassroomWorldState {
  phase: ClassroomPhase;
  phaseTimer: number;
  elapsed: number;
  hitstopTimer: number;
  lockedOn: boolean;
  deskSplitProgress: number;
  desksShattered: boolean;
  bossBarReveal: number;
  cameraShake: number;
  perilousFlashTimer: number;
  perilousKind: PerilousKind;
  lightningRallyCount: number; // 0 = 首次雷反會被心中弦一郎反雷；>=1 = 二次雷反重創
  nextProjectileId: number;
  desks: DeskRuntimeState[];
  poop: PoopProjectileState;
  projectiles: CombatProjectileState[];
  player: PlayerRuntimeState;
  lecturer: LecturerRuntimeState;
  cutsceneBarTriggered: boolean;
  cutsceneSplitTriggered: boolean;
  cutsceneDrawTriggered: boolean;
  nearExitDoor: boolean;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function normalizeAngle(rad: number): number {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function lerpAngle(current: number, target: number, factor: number): number {
  const diff = normalizeAngle(target - current);
  return current + diff * clamp(factor, 0, 1);
}

function dist2D(ax: number, az: number, bx: number, bz: number): number {
  return Math.hypot(bx - ax, bz - az);
}

export function createInitialClassroomState(): ClassroomWorldState {
  const deskConfigs = buildDeskConfigs();
  const desks: DeskRuntimeState[] = deskConfigs.map((config) => ({
    config,
    x: config.initialPos.x,
    z: config.initialPos.z,
    yaw: 0,
  }));

  const C = CLASSROOM_CONFIG;

  return {
    phase: 'SEATED',
    phaseTimer: 0,
    elapsed: 0,
    hitstopTimer: 0,
    lockedOn: false,
    deskSplitProgress: 0,
    desksShattered: false,
    bossBarReveal: 0,
    cameraShake: 0,
    perilousFlashTimer: 0,
    perilousKind: 'none',
    lightningRallyCount: 0,
    nextProjectileId: 1,
    desks,
    poop: {
      active: false,
      startX: 0,
      startY: 0,
      startZ: 0,
      x: 0,
      y: 0,
      z: 0,
      progress: 0,
      duration: C.combat.poopFlightSec,
    },
    projectiles: [],
    player: {
      x: C.playerSpawn.seatPos.x,
      y: 0,
      z: C.playerSpawn.seatPos.z,
      vy: 0,
      isGrounded: true,
      canAirStomp: false,
      yaw: Math.PI,
      vx: 0,
      vz: 0,
      hp: C.combat.playerMaxHp,
      maxHp: C.combat.playerMaxHp,
      posture: 0,
      maxPosture: C.combat.playerMaxPosture,
      postureDecayDelay: 0,
      healBottles: C.combat.playerHealBottles,
      maxHealBottles: C.combat.playerHealBottles,
      weapon: 'FISTS',
      action: 'SEATED',
      actionTimer: 0,
      actionDuration: 0,
      comboStep: 0,
      comboResetTimer: 0,
      attackHitApplied: false,
      isBlocking: false,
      deflectWindowTimer: 0,
      dodgeCooldown: 0,
      dodgeDirX: 0,
      dodgeDirZ: -1,
      healApplied: false,
      lightningChargeTimer: 0,
      moveSpeedNorm: 0,
    },
    lecturer: {
      x: C.lecturerSpawn.podiumPos.x,
      y: C.podium.height,
      z: C.lecturerSpawn.podiumPos.z,
      yaw: 0,
      anim: 'LECTURING',
      animTimer: 0,
      hp: C.combat.phase1LecturerMaxHp,
      hpTrail: C.combat.phase1LecturerMaxHp,
      maxHp: C.combat.phase1LecturerMaxHp,
      posture: 0,
      maxPosture: C.combat.phase2LecturerMaxPosture,
      postureDecayDelay: 0,
      deathblowsLeft: C.combat.phase2Deathblows,
      maxDeathblows: C.combat.phase2Deathblows,
      isWayOfTomoe: false,
      attackCooldown: 1.0,
      attackHitApplied: false,
      hitFlashTimer: 0,
      hpHitJolt: 0,
      scoldLine: PHASE1_SCOLD_LINES[0],
      strafeSign: 1,
      strafeTimer: 2.0,
      activeMove: 'NONE',
      moveTimer: 0,
      moveHitIndex: 0,
      movePerilousFired: false,
      queuedMove: 'NONE',
      activeSlashTimer: 0,
      activeSlashTilt: 0,
      activeSlashDir: 1,
      activeSlashIsSakura: false,
      activeSlashIsLightning: false,
      blocksTaken: 0,
      aiDecisionTimer: 0.75,
      lastMove: 'NONE',
      staggerDuration: 0,
    },
    cutsceneBarTriggered: false,
    cutsceneSplitTriggered: false,
    cutsceneDrawTriggered: false,
    nearExitDoor: false,
  };
}

function initBossCombatState(state: ClassroomWorldState): void {
  const C = CLASSROOM_CONFIG;
  state.phase = 'PHASE2_COMBAT';
  state.phaseTimer = 0;
  state.hitstopTimer = 0;
  state.lockedOn = true;
  state.deskSplitProgress = 1;
  state.desksShattered = true;
  state.bossBarReveal = 1;
  state.perilousFlashTimer = 0;
  state.lightningRallyCount = 0;
  state.projectiles = [];

  const l = state.lecturer;
  l.anim = 'COMBAT_READY';
  l.animTimer = 0;
  l.hp = C.combat.phase2LecturerMaxHp;
  l.hpTrail = C.combat.phase2LecturerMaxHp;
  l.maxHp = C.combat.phase2LecturerMaxHp;
  l.posture = 0;
  l.postureDecayDelay = 0;
  l.maxPosture = C.combat.phase2LecturerMaxPosture;
  l.deathblowsLeft = C.combat.phase2Deathblows;
  l.maxDeathblows = C.combat.phase2Deathblows;
  l.isWayOfTomoe = false;
  l.activeMove = 'NONE';
  l.queuedMove = 'NONE';
  l.blocksTaken = 0;
  l.aiDecisionTimer = 0.65; // 心中弦一郎開場極具侵略性，很快就會起手櫻舞或滑步斬！
  l.lastMove = 'NONE';
}

export function triggerSecretSkipToBoss(
  state: ClassroomWorldState
): ClassroomAudioVfxEvent[] {
  const C = CLASSROOM_CONFIG;
  state.cameraShake = 0.34;
  state.poop.active = false;
  state.cutsceneBarTriggered = true;
  state.cutsceneSplitTriggered = true;
  state.cutsceneDrawTriggered = true;

  state.player.x = C.playerSpawn.phase2SkipPos.x;
  state.player.y = 0;
  state.player.z = C.playerSpawn.phase2SkipPos.z;
  state.player.vy = 0;
  state.player.isGrounded = true;
  state.player.yaw = Math.PI;
  state.player.hp = C.combat.playerMaxHp;
  state.player.posture = 0;
  state.player.postureDecayDelay = 0;
  state.player.healBottles = C.combat.playerHealBottles;
  state.player.weapon = 'WOODEN_STICK';
  state.player.action = 'IDLE';
  state.player.actionTimer = 0;
  state.player.isBlocking = false;
  state.player.lightningChargeTimer = 0;

  state.lecturer.x = C.lecturerSpawn.phase2DuelPos.x;
  state.lecturer.y = 0;
  state.lecturer.z = C.lecturerSpawn.phase2DuelPos.z;
  state.lecturer.yaw = 0;
  state.lecturer.hitFlashTimer = 0;

  initBossCombatState(state);
  // 心中弦一郎標誌開場：起手「櫻舞」震懾！
  startBossMove(state, 'SAKURA_DANCE');

  return [{ type: 'SECRET_SKIP' }];
}

export function toggleLockOn(state: ClassroomWorldState): boolean {
  const canLock =
    state.phase === 'PHASE1_SCOLD' ||
    state.phase === 'PHASE1_FIGHT' ||
    state.phase === 'PHASE2_COMBAT';
  if (!canLock) {
    state.lockedOn = false;
    return false;
  }
  state.lockedOn = !state.lockedOn;
  return state.lockedOn;
}

function getActiveObstacleColliders(state: ClassroomWorldState): Aabb2D[] {
  const C = CLASSROOM_CONFIG;
  const boxes: Aabb2D[] = [];

  boxes.push({
    minX: C.lectern.x - C.lectern.width / 2,
    maxX: C.lectern.x + C.lectern.width / 2,
    minZ: C.lectern.z - C.lectern.depth / 2,
    maxZ: C.lectern.z + C.lectern.depth / 2,
  });

  if (!state.desksShattered) {
    const hw = C.deskSize.colliderHalfW;
    const hd = C.deskSize.colliderHalfD;
    for (const desk of state.desks) {
      boxes.push({
        minX: desk.x - hw,
        maxX: desk.x + hw,
        minZ: desk.z - hd * 0.65,
        maxZ: desk.z + hd * 1.15,
      });
    }
  }

  return boxes;
}

function resolveCircleVsAabb(pos: Vec2, radius: number, box: Aabb2D): void {
  const closestX = clamp(pos.x, box.minX, box.maxX);
  const closestZ = clamp(pos.z, box.minZ, box.maxZ);
  const dx = pos.x - closestX;
  const dz = pos.z - closestZ;
  const distSq = dx * dx + dz * dz;

  if (distSq < radius * radius) {
    if (distSq > 1e-6) {
      const d = Math.sqrt(distSq);
      const push = radius - d;
      pos.x += (dx / d) * push;
      pos.z += (dz / d) * push;
    } else {
      const leftPen = Math.abs(pos.x - box.minX);
      const rightPen = Math.abs(box.maxX - pos.x);
      const topPen = Math.abs(pos.z - box.minZ);
      const botPen = Math.abs(box.maxZ - pos.z);
      const minPen = Math.min(leftPen, rightPen, topPen, botPen);
      if (minPen === leftPen) pos.x = box.minX - radius;
      else if (minPen === rightPen) pos.x = box.maxX + radius;
      else if (minPen === topPen) pos.z = box.minZ - radius;
      else pos.z = box.maxZ + radius;
    }
  }
}

function resolveEntityBounds(
  pos: Vec2,
  radius: number,
  obstacles: Aabb2D[]
): void {
  const C = CLASSROOM_CONFIG;
  const halfW = C.width / 2 - C.wallMargin;
  const halfD = C.depth / 2 - C.wallMargin;

  for (let iter = 0; iter < 2; iter++) {
    for (const box of obstacles) {
      resolveCircleVsAabb(pos, radius, box);
    }
    pos.x = clamp(pos.x, -halfW, halfW);
    pos.z = clamp(pos.z, -halfD, halfD);
  }
}

function getFloorHeightAt(x: number, z: number): number {
  const p = CLASSROOM_CONFIG.podium;
  if (
    x >= p.x - p.width / 2 &&
    x <= p.x + p.width / 2 &&
    z >= p.z - p.depth / 2 &&
    z <= p.z + p.depth / 2
  ) {
    return p.height;
  }
  return 0;
}

function startBossMove(state: ClassroomWorldState, moveId: Exclude<BossMoveId, 'NONE'>): void {
  const l = state.lecturer;
  l.anim = 'BOSS_ATTACK';
  l.animTimer = 0;
  l.activeMove = moveId;
  l.moveTimer = 0;
  l.moveHitIndex = 0;
  l.movePerilousFired = false;
  l.lastMove = moveId;
  l.blocksTaken = 0;
}

function addBossPosture(
  state: ClassroomWorldState,
  amount: number
): boolean {
  const l = state.lecturer;
  l.posture = Math.min(l.maxPosture, l.posture + amount);
  l.postureDecayDelay = CLASSROOM_CONFIG.combat.postureDecayDelaySec;
  if (l.posture >= l.maxPosture && l.anim !== 'POSTURE_BROKEN') {
    l.anim = 'POSTURE_BROKEN';
    l.animTimer = 0;
    l.activeMove = 'NONE';
    l.queuedMove = 'NONE';
    l.staggerDuration = 2.6;
    return true;
  }
  return l.anim === 'POSTURE_BROKEN';
}

function addPlayerPosture(
  state: ClassroomWorldState,
  amount: number,
  canBreakGuard: boolean,
  events: ClassroomAudioVfxEvent[]
): void {
  const p = state.player;
  p.posture = Math.min(p.maxPosture, p.posture + amount);
  p.postureDecayDelay = CLASSROOM_CONFIG.combat.postureDecayDelaySec;
  if (canBreakGuard && p.posture >= p.maxPosture) {
    p.action = 'GUARD_BROKEN';
    p.actionTimer = 0;
    p.actionDuration = 0.72;
    p.isBlocking = false;
    p.posture = p.maxPosture * 0.45;
    state.cameraShake = 0.3;
    events.push({ type: 'GUARD_BREAK' });
  }
}

function executeBossDeathblow(
  state: ClassroomWorldState,
  events: ClassroomAudioVfxEvent[]
): void {
  const C = CLASSROOM_CONFIG;
  const l = state.lecturer;
  const p = state.player;
  l.deathblowsLeft -= 1;
  state.cameraShake = 0.48;
  state.hitstopTimer = 0.1;
  events.push({ type: 'DEATHBLOW', x: l.x, y: l.y + 1.15, z: l.z });

  if (l.deathblowsLeft <= 0) {
    state.phase = 'VICTORY';
    state.phaseTimer = 0;
    state.lockedOn = false;
    l.anim = 'KNOCKED_DOWN';
    l.activeMove = 'NONE';
    state.projectiles = [];
    return;
  }

  // 推開一點拉開節奏，準備下一條血
  const pushYaw = Math.atan2(l.x - p.x, l.z - p.z);
  l.x = clamp(l.x + Math.sin(pushYaw) * 1.4, -C.width / 2 + 0.7, C.width / 2 - 0.7);
  l.z = clamp(l.z + Math.cos(pushYaw) * 1.4, -C.depth / 2 + 0.8, C.depth / 2 - 0.7);
  l.hp = l.maxHp;
  l.hpTrail = l.maxHp;
  l.posture = 0;
  l.postureDecayDelay = 0;
  l.activeMove = 'NONE';
  l.queuedMove = 'NONE';
  l.blocksTaken = 0;
  state.projectiles = [];
  state.lightningRallyCount = 0;

  if (l.deathblowsLeft === 1) {
    // 第三條血：巴流・雷電覺醒！開場標誌性「巴流大突刺」
    l.isWayOfTomoe = true;
    events.push({ type: 'TOMOE_AWAKEN', x: l.x, y: l.y + 1.1, z: l.z });
    l.anim = 'COMBAT_READY';
    l.aiDecisionTimer = 0.35;
    l.queuedMove = 'PERILOUS_THRUST';
  } else {
    l.anim = 'COMBAT_READY';
    l.aiDecisionTimer = 0.55;
  }
}

function applyIncomingBossAttackToPlayer(
  state: ClassroomWorldState,
  hit: {
    perilous: PerilousKind;
    hpDamage: number;
    blockChipDamage: number;
    playerPostureDamage: number;
    bossPostureOnDeflect: number;
    isLightning?: boolean;
  },
  events: ClassroomAudioVfxEvent[]
): void {
  const p = state.player;
  const l = state.lecturer;
  const C = CLASSROOM_CONFIG;

  // 1) 巴流雷電特殊判定：在空中（雙腳離地）會「接住雷電」準備雷電奉還！
  if (hit.isLightning) {
    if (!p.isGrounded) {
      p.lightningChargeTimer = 0.88;
      p.vy = Math.max(p.vy, 2.35); // 短暫滯空讓玩家有充裕時間按左鍵雷電奉還
      state.hitstopTimer = 0.06;
      state.cameraShake = 0.2;
      events.push({ type: 'LIGHTNING_CATCH' });
      return;
    }
    if (p.action === 'DODGE') return; // 側向閃身可躲反雷！
    p.hp = Math.max(0, p.hp - hit.hpDamage);
    addPlayerPosture(state, hit.playerPostureDamage, true, events);
    p.action = 'HITSTUN';
    p.actionTimer = 0;
    p.actionDuration = 0.42;
    state.cameraShake = 0.38;
    events.push({ type: 'PLAYER_HIT' });
    if (p.hp <= 0) {
      state.phase = 'DEFEAT';
      state.lockedOn = false;
    }
    return;
  }

  // 2) 危・下段橫掃：跳躍完全躲過，不可普通格擋
  if (hit.perilous === 'sweep') {
    if (!p.isGrounded) return;
    p.hp = Math.max(0, p.hp - hit.hpDamage);
    addPlayerPosture(state, hit.playerPostureDamage, true, events);
    p.action = 'HITSTUN';
    p.actionTimer = 0;
    p.actionDuration = 0.34;
    state.cameraShake = 0.32;
    events.push({ type: 'PLAYER_HIT' });
    if (p.hp <= 0) {
      state.phase = 'DEFEAT';
      state.lockedOn = false;
    }
    return;
  }

  // 3) 危・突刺：Shift 看破已在動作觸發處理，完美彈反也可擋下，普通防禦無法擋
  if (hit.perilous === 'thrust') {
    if (p.action === 'MIKIRI') return;
    if (p.isBlocking && p.deflectWindowTimer > 0) {
      state.hitstopTimer = C.combat.hitstopDeflectSec;
      state.cameraShake = 0.22;
      addPlayerPosture(state, hit.playerPostureDamage * 0.4, false, events);
      addBossPosture(state, hit.bossPostureOnDeflect);
      events.push({ type: 'PLAYER_DEFLECT', x: p.x, y: p.y + 1.2, z: p.z });
      return;
    }
    if (p.action === 'DODGE' && p.actionTimer < 0.14) return;
    p.hp = Math.max(0, p.hp - hit.hpDamage);
    addPlayerPosture(state, hit.playerPostureDamage, true, events);
    p.action = 'HITSTUN';
    p.actionTimer = 0;
    p.actionDuration = 0.36;
    state.cameraShake = 0.35;
    events.push({ type: 'PLAYER_HIT' });
    if (p.hp <= 0) {
      state.phase = 'DEFEAT';
      state.lockedOn = false;
    }
    return;
  }

  // 4) 一般劍招／櫻舞／弓箭：閃身無敵幀 -> 完美彈反 -> 普通格擋 -> 命中
  if (p.action === 'DODGE' && p.actionTimer < 0.16) {
    return;
  }

  if (p.isBlocking && p.deflectWindowTimer > 0) {
    // 完美彈反（絕不會架勢崩潰，並重創 Boss 軀幹！）
    state.hitstopTimer = C.combat.hitstopDeflectSec;
    state.cameraShake = 0.18;
    addPlayerPosture(state, hit.playerPostureDamage * 0.35, false, events);
    addBossPosture(state, hit.bossPostureOnDeflect);
    events.push({
      type: 'PLAYER_DEFLECT',
      x: (p.x + l.x) * 0.5,
      y: p.y + 1.25,
      z: (p.z + l.z) * 0.5,
    });
    return;
  }

  if (p.isBlocking) {
    // 普通格擋（櫻舞會穿透些微血量傷害，且可能打爆玩家軀幹）
    if (hit.blockChipDamage > 0) {
      p.hp = Math.max(1, p.hp - hit.blockChipDamage);
    }
    state.cameraShake = 0.12;
    addPlayerPosture(state, hit.playerPostureDamage, true, events);
    events.push({ type: 'PLAYER_BLOCK', x: p.x, y: p.y + 1.2, z: p.z });
    return;
  }

  // 實打實吃招
  p.hp = Math.max(0, p.hp - hit.hpDamage);
  addPlayerPosture(state, hit.playerPostureDamage * 0.85, true, events);
  p.action = 'HITSTUN';
  p.actionTimer = 0;
  p.actionDuration = 0.28;
  state.cameraShake = 0.28;
  events.push({ type: 'PLAYER_HIT' });
  if (p.hp <= 0) {
    state.phase = 'DEFEAT';
    state.lockedOn = false;
  }
}

function launchPoopAtLecturer(
  state: ClassroomWorldState,
  events: ClassroomAudioVfxEvent[]
): void {
  if (state.poop.active) return;
  const p = state.player;
  const startY = state.phase === 'SEATED' ? 1.05 : p.y + 1.38;
  state.poop.active = true;
  state.poop.startX = p.x;
  state.poop.startY = startY;
  state.poop.startZ = p.z;
  state.poop.x = p.x;
  state.poop.y = startY;
  state.poop.z = p.z;
  state.poop.progress = 0;
  state.poop.duration = CLASSROOM_CONFIG.combat.poopFlightSec;

  if (state.phase !== 'SEATED') {
    p.yaw = Math.atan2(state.lecturer.x - p.x, state.lecturer.z - p.z);
    p.action = 'THROW_POOP';
    p.actionTimer = 0;
    p.actionDuration = 0.28;
  }
  events.push({ type: 'POOP_THROW' });
}

function spawnBossProjectile(
  state: ClassroomWorldState,
  kind: 'arrow' | 'boss_lightning',
  hit: BossHitEventSpec,
  events: ClassroomAudioVfxEvent[]
): void {
  const l = state.lecturer;
  const p = state.player;
  const C = CLASSROOM_CONFIG;
  const sx = l.x;
  const sy = l.y + 1.28;
  const sz = l.z;
  const dx = p.x - sx;
  const dy = p.y + 1.05 - sy;
  const dz = p.z - sz;
  const len = Math.max(0.01, Math.hypot(dx, dy, dz));
  const speed = kind === 'arrow' ? C.combat.arrowSpeed : C.combat.lightningBoltSpeed;

  state.projectiles.push({
    id: state.nextProjectileId++,
    kind,
    x: sx,
    y: sy,
    z: sz,
    vx: (dx / len) * speed,
    vy: (dy / len) * speed,
    vz: (dz / len) * speed,
    yaw: Math.atan2(dx, dz),
    hpDamage: hit.hpDamage,
    playerPostureDamage: hit.playerPostureDamage,
    bossPostureOnDeflect: hit.bossPostureOnDeflect,
    life: 1.5,
  });

  if (kind === 'arrow') {
    events.push({ type: 'ARROW_FIRE' });
  } else {
    events.push({ type: 'LIGHTNING_CAST', x: sx, y: sy, z: sz });
  }
}

function chooseNextInnerGenichiroMove(state: ClassroomWorldState): Exclude<BossMoveId, 'NONE'> {
  const l = state.lecturer;
  const p = state.player;
  const dist = dist2D(l.x, l.z, p.x, p.z);
  const stage = 4 - l.deathblowsLeft; // 1, 2, 3

  if (l.queuedMove !== 'NONE') {
    const m = l.queuedMove;
    l.queuedMove = 'NONE';
    return m;
  }

  // 遠距離：心中弦一郎最愛射箭追斬、空中四連射、雙箭接櫻舞、巴流雷箭
  const pool: Array<Exclude<BossMoveId, 'NONE'>> = [];
  if (dist > 3.2) {
    pool.push('CHASING_SLICE', 'BOW_DOUBLE_TO_SAKURA', 'HAWK_SHOT', 'JUMP_SLAM');
    if (stage >= 3) {
      pool.push('LIGHTNING_BOW', 'LIGHTNING_SLASH', 'PERILOUS_THRUST');
    }
  } else {
    // 近中距離：櫻舞、渡浮舟、基礎二連、跳劈派生危、危突刺／橫掃、巴流雷斬
    pool.push(
      'SAKURA_DANCE',
      'FLOATING_PASSAGE',
      'DOUBLE_SLASH',
      'JUMP_SLAM',
      'PERILOUS_THRUST',
      'PERILOUS_SWEEP'
    );
    if (stage >= 2) {
      pool.push('SAKURA_DANCE', 'BOW_DOUBLE_TO_SAKURA');
    }
    if (stage >= 3) {
      pool.push('LIGHTNING_SLASH', 'LIGHTNING_SLASH', 'LIGHTNING_BOW');
    }
  }

  // 避免連續重複同一招
  const filtered = pool.filter((m) => m !== l.lastMove);
  const finalPool = filtered.length > 0 ? filtered : pool;
  const pickIndex = Math.floor((state.elapsed * 97 + l.hp * 7 + p.x * 13) % finalPool.length);
  return finalPool[Math.abs(pickIndex) % finalPool.length];
}

export function stepClassroomEngine(
  state: ClassroomWorldState,
  input: InputSnapshot,
  rawDt: number
): ClassroomAudioVfxEvent[] {
  const dt = Math.min(rawDt, 0.05);
  const events: ClassroomAudioVfxEvent[] = [];
  const C = CLASSROOM_CONFIG;

  state.elapsed += dt;
  state.cameraShake = Math.max(0, state.cameraShake - dt * 2.2);
  state.perilousFlashTimer = Math.max(0, state.perilousFlashTimer - dt);
  state.lecturer.hitFlashTimer = Math.max(0, state.lecturer.hitFlashTimer - dt);
  state.lecturer.hpHitJolt = Math.max(0, state.lecturer.hpHitJolt - dt * 4.5);
  state.lecturer.activeSlashTimer = Math.max(0, state.lecturer.activeSlashTimer - dt);

  if (state.lecturer.hpTrail > state.lecturer.hp) {
    state.lecturer.hpTrail = Math.max(
      state.lecturer.hp,
      state.lecturer.hpTrail - state.lecturer.maxHp * 0.42 * dt
    );
  } else {
    state.lecturer.hpTrail = state.lecturer.hp;
  }

  if (state.hitstopTimer > 0) {
    state.hitstopTimer = Math.max(0, state.hitstopTimer - dt);
    return events;
  }

  state.phaseTimer += dt;

  const player = state.player;
  const lecturer = state.lecturer;

  // =========================================================================
  // 0. 飛行中的大便投擲物（命中講師直接跳 Boss 戰）
  // =========================================================================
  if (state.poop.active) {
    state.poop.progress += dt / state.poop.duration;
    const t = clamp(state.poop.progress, 0, 1);
    const targetY = lecturer.y + 1.32;
    state.poop.x = lerp(state.poop.startX, lecturer.x, t);
    state.poop.z = lerp(state.poop.startZ, lecturer.z, t);
    state.poop.y = lerp(state.poop.startY, targetY, t) + Math.sin(t * Math.PI) * 0.85;

    if (state.poop.progress >= 1) {
      const hitX = lecturer.x;
      const hitY = targetY;
      const hitZ = lecturer.z;
      state.poop.active = false;
      events.push({ type: 'POOP_HIT', x: hitX, y: hitY, z: hitZ });
      const skipEvs = triggerSecretSkipToBoss(state);
      events.push(...skipEvs);
      return events;
    }
  }

  // =========================================================================
  // 1. SEATED：坐著聽課，按 WASD 起身；右鍵丟大便直跳 Boss 戰
  // =========================================================================
  if (state.phase === 'SEATED') {
    lecturer.anim = 'LECTURING';
    lecturer.animTimer += dt;
    player.action = 'SEATED';
    player.moveSpeedNorm = 0;

    if (input.throwPoopPressed) {
      launchPoopAtLecturer(state, events);
      return events;
    }

    if (Math.abs(input.moveForward) > 0.1 || Math.abs(input.moveRight) > 0.1) {
      state.phase = 'PHASE1_SCOLD';
      state.phaseTimer = 0;
      state.lockedOn = true;
      player.x = C.playerSpawn.standPos.x;
      player.z = C.playerSpawn.standPos.z;
      player.y = 0;
      player.vy = 0;
      player.isGrounded = true;
      player.action = 'IDLE';
      lecturer.anim = 'SCOLDING';
      lecturer.animTimer = 0;
      lecturer.scoldLine = PHASE1_SCOLD_LINES[0];
      events.push({ type: 'STAND_UP' });
    }
    return events;
  }

  // =========================================================================
  // 2. PHASE2_CUTSCENE：靠門觸發 Boss 正式登場 + 課桌碎裂清場
  // =========================================================================
  if (state.phase === 'PHASE2_CUTSCENE') {
    player.moveSpeedNorm = 0;
    player.action = 'IDLE';
    player.isBlocking = false;
    player.vy = 0;
    player.y = getFloorHeightAt(player.x, player.z);
    player.isGrounded = true;

    const playerToBossYaw = Math.atan2(lecturer.x - player.x, lecturer.z - player.z);
    player.yaw = lerpAngle(player.yaw, playerToBossYaw, dt * 8);

    const bossToPlayerYaw = Math.atan2(player.x - lecturer.x, player.z - lecturer.z);
    lecturer.yaw = lerpAngle(lecturer.yaw, bossToPlayerYaw, dt * 7);

    const t = state.phaseTimer;
    const T = C.timings;

    if (t < T.cutsceneRiseEnd) {
      lecturer.anim = 'CUTSCENE_RISE';
      lecturer.animTimer += dt;
    } else if (t < T.cutsceneBarEnd) {
      lecturer.anim = 'CUTSCENE_RISE';
      lecturer.animTimer += dt;
      if (!state.cutsceneBarTriggered) {
        state.cutsceneBarTriggered = true;
        state.cameraShake = 0.24;
        events.push({ type: 'BOSS_BAR_SHOW' });
      }
      state.bossBarReveal = clamp(
        (t - T.cutsceneRiseEnd) / (T.cutsceneBarEnd - T.cutsceneRiseEnd),
        0,
        1
      );
      lecturer.hp = C.combat.phase2LecturerMaxHp;
      lecturer.hpTrail = C.combat.phase2LecturerMaxHp;
      lecturer.maxHp = C.combat.phase2LecturerMaxHp;
      lecturer.posture = 0;
      lecturer.postureDecayDelay = 0;
      lecturer.deathblowsLeft = C.combat.phase2Deathblows;
    } else if (t < T.cutsceneSplitEnd) {
      lecturer.anim = 'CUTSCENE_SPLIT';
      lecturer.animTimer += dt;
      state.bossBarReveal = 1;
      if (!state.cutsceneSplitTriggered) {
        state.cutsceneSplitTriggered = true;
        state.desksShattered = true;
        state.cameraShake = 0.55;
        events.push({ type: 'DESKS_SPLIT' });
      }
      state.deskSplitProgress = clamp(
        (t - T.cutsceneBarEnd) / (T.cutsceneSplitEnd - T.cutsceneBarEnd),
        0,
        1
      );
      lecturer.x = lerp(lecturer.x, C.lecturerSpawn.phase2DuelPos.x, dt * 3.5);
      lecturer.z = lerp(lecturer.z, C.lecturerSpawn.phase2DuelPos.z, dt * 3.5);
      lecturer.y = getFloorHeightAt(lecturer.x, lecturer.z);
    } else {
      state.deskSplitProgress = 1;
      state.desksShattered = true;
      lecturer.anim = 'COMBAT_READY';
      lecturer.animTimer += dt;
      if (!state.cutsceneDrawTriggered) {
        state.cutsceneDrawTriggered = true;
        player.weapon = 'WOODEN_STICK';
        player.hp = player.maxHp;
        player.posture = 0;
        player.postureDecayDelay = 0;
        player.healBottles = C.combat.playerHealBottles;
        events.push({ type: 'DRAW_STICK' });
      }
    }

    if (t >= T.cutsceneTotal) {
      initBossCombatState(state);
      // 進入正式戰場後起手櫻舞
      startBossMove(state, 'SAKURA_DANCE');
    }

    return events;
  }

  // =========================================================================
  // 3. 勝負結算畫面
  // =========================================================================
  if (state.phase === 'VICTORY' || state.phase === 'DEFEAT') {
    player.moveSpeedNorm = 0;
    return events;
  }

  // =========================================================================
  // 4. 玩家動作、軀幹值延遲衰退、看破、空中踩頭、雷電奉還
  // =========================================================================
  player.dodgeCooldown = Math.max(0, player.dodgeCooldown - dt);
  player.deflectWindowTimer = Math.max(0, player.deflectWindowTimer - dt);
  player.comboResetTimer = Math.max(0, player.comboResetTimer - dt);
  if (player.comboResetTimer <= 0) {
    player.comboStep = 0;
  }

  // 軀幹值僅於第二階段 Boss 戰啟用；須等待 3.2s 無新增累積才開始衰退
  if (state.phase === 'PHASE2_COMBAT') {
    if (player.postureDecayDelay > 0) {
      player.postureDecayDelay = Math.max(0, player.postureDecayDelay - dt);
    } else if (player.posture > 0) {
      const pRate = player.isBlocking
        ? C.combat.playerPostureDecayPerSec * 1.45
        : C.combat.playerPostureDecayPerSec;
      player.posture = Math.max(0, player.posture - pRate * dt);
    }

    if (lecturer.postureDecayDelay > 0) {
      lecturer.postureDecayDelay = Math.max(0, lecturer.postureDecayDelay - dt);
    } else if (lecturer.posture > 0 && lecturer.anim !== 'POSTURE_BROKEN') {
      const hpRatio = clamp(lecturer.hp / lecturer.maxHp, 0.25, 1);
      lecturer.posture = Math.max(
        0,
        lecturer.posture - C.combat.bossPostureDecayPerSec * hpRatio * dt
      );
    }
  } else {
    player.posture = 0;
    player.postureDecayDelay = 0;
    lecturer.posture = 0;
    lecturer.postureDecayDelay = 0;
  }

  // 第一階段右鍵丟大便
  if (
    input.throwPoopPressed &&
    (state.phase === 'PHASE1_SCOLD' || state.phase === 'PHASE1_FIGHT')
  ) {
    launchPoopAtLecturer(state, events);
  }

  // 若玩家空中帶著雷電按左鍵 -> 立即釋放「雷電奉還」！
  if (
    state.phase === 'PHASE2_COMBAT' &&
    player.lightningChargeTimer > 0 &&
    input.attackPressed
  ) {
    player.lightningChargeTimer = 0;
    player.yaw = Math.atan2(lecturer.x - player.x, lecturer.z - player.z);
    player.action = 'STICK_SWING';
    player.actionTimer = 0;
    player.actionDuration = C.combat.stickDuration;
    player.comboStep = 3;
    player.attackHitApplied = true;

    const dx = lecturer.x - player.x;
    const dy = lecturer.y + 1.15 - (player.y + 1.2);
    const dz = lecturer.z - player.z;
    const len = Math.max(0.01, Math.hypot(dx, dy, dz));
    state.projectiles.push({
      id: state.nextProjectileId++,
      kind: 'player_lightning',
      x: player.x,
      y: player.y + 1.25,
      z: player.z,
      vx: (dx / len) * (C.combat.lightningBoltSpeed * 1.18),
      vy: (dy / len) * (C.combat.lightningBoltSpeed * 1.18),
      vz: (dz / len) * (C.combat.lightningBoltSpeed * 1.18),
      yaw: Math.atan2(dx, dz),
      hpDamage: C.combat.lightningReversalHpDamage,
      playerPostureDamage: 0,
      bossPostureOnDeflect: 0,
      life: 1.4,
    });
    state.cameraShake = 0.25;
    events.push({ type: 'LIGHTNING_REVERSE', x: player.x, y: player.y + 1.3, z: player.z });
  }

  const forwardX = -Math.sin(input.cameraYaw);
  const forwardZ = -Math.cos(input.cameraYaw);
  const rightX = Math.cos(input.cameraYaw);
  const rightZ = -Math.sin(input.cameraYaw);

  let wishX = forwardX * input.moveForward + rightX * input.moveRight;
  let wishZ = forwardZ * input.moveForward + rightZ * input.moveRight;
  const wishLen = Math.hypot(wishX, wishZ);
  if (wishLen > 1e-4) {
    wishX /= wishLen;
    wishZ /= wishLen;
  }

  const inBusyAction =
    player.action === 'PUNCH' ||
    player.action === 'STICK_SWING' ||
    player.action === 'DODGE' ||
    player.action === 'HEAL' ||
    player.action === 'THROW_POOP' ||
    player.action === 'MIKIRI' ||
    player.action === 'GUARD_BROKEN' ||
    player.action === 'HITSTUN';

  if (state.phase === 'PHASE1_SCOLD' && input.attackPressed) {
    state.phase = 'PHASE1_FIGHT';
    state.phaseTimer = 0;
  }

  // Space 跳躍 + 空中靠近講師再按 Space 觸發隻狼「踩頭」（破解危・下段橫掃！）
  if (input.jumpPressed && player.action !== 'HITSTUN' && player.action !== 'GUARD_BROKEN' && player.action !== 'HEAL') {
    if (player.isGrounded && player.action !== 'DODGE') {
      player.vy = C.combat.jumpVelocity;
      player.isGrounded = false;
      player.canAirStomp = true;
      player.isBlocking = false;
      events.push({ type: 'JUMP' });
    } else if (
      !player.isGrounded &&
      player.canAirStomp &&
      state.phase === 'PHASE2_COMBAT' &&
      dist2D(player.x, player.z, lecturer.x, lecturer.z) <= 2.05
    ) {
      player.canAirStomp = false;
      player.vy = 4.9;
      const bonus = lecturer.activeMove === 'PERILOUS_SWEEP' ? 1.45 : 0.7;
      addBossPosture(state, Math.round(C.combat.headStompBossPostureDamage * bonus));
      lecturer.hitFlashTimer = 0.14;
      state.hitstopTimer = 0.06;
      state.cameraShake = 0.24;
      if (lecturer.activeMove === 'PERILOUS_SWEEP' && lecturer.anim !== 'POSTURE_BROKEN') {
        lecturer.anim = 'BOSS_STAGGER';
        lecturer.animTimer = 0;
        lecturer.activeMove = 'NONE';
        lecturer.staggerDuration = 0.85;
      }
      events.push({
        type: 'HEAD_STOMP',
        x: lecturer.x,
        y: lecturer.y + C.characters.lecturerHeight,
        z: lecturer.z,
      });
    }
  }

  // 玩家動作觸發（看破 / 閃身 / 喝血瓶 / 忍殺 / 攻擊 / 格擋彈反）
  if (!inBusyAction) {
    // 1) Shift 閃身 OR 看破 Mikiri Counter（破解危・突刺！）
    if (input.dodgePressed && player.dodgeCooldown <= 0 && player.isGrounded) {
      const distBoss = dist2D(player.x, player.z, lecturer.x, lecturer.z);
      const isMikiriTiming =
        state.phase === 'PHASE2_COMBAT' &&
        lecturer.activeMove === 'PERILOUS_THRUST' &&
        lecturer.moveTimer >= 0.25 &&
        lecturer.moveTimer <= 0.85 &&
        distBoss <= 3.7;

      if (isMikiriTiming) {
        player.action = 'MIKIRI';
        player.actionTimer = 0;
        player.actionDuration = 0.42;
        player.dodgeCooldown = 0.55;
        player.isBlocking = false;
        player.yaw = Math.atan2(lecturer.x - player.x, lecturer.z - player.z);
        // 向前跨步踩刀
        const step = Math.max(0, distBoss - 1.15);
        player.x += Math.sin(player.yaw) * Math.min(step, 1.45);
        player.z += Math.cos(player.yaw) * Math.min(step, 1.45);
        addBossPosture(state, C.combat.mikiriBossPostureDamage);
        lecturer.hitFlashTimer = 0.18;
        if (lecturer.anim !== 'POSTURE_BROKEN') {
          lecturer.anim = 'BOSS_STAGGER';
          lecturer.animTimer = 0;
          lecturer.activeMove = 'NONE';
          lecturer.staggerDuration = 1.05;
        }
        state.hitstopTimer = 0.085;
        state.cameraShake = 0.34;
        events.push({
          type: 'MIKIRI_COUNTER',
          x: lecturer.x,
          y: lecturer.y + 0.9,
          z: lecturer.z,
        });
      } else {
        player.action = 'DODGE';
        player.actionTimer = 0;
        player.actionDuration = C.combat.dodgeDuration;
        player.dodgeCooldown = C.combat.dodgeCooldown;
        player.isBlocking = false;
        if (wishLen > 0.1) {
          player.dodgeDirX = wishX;
          player.dodgeDirZ = wishZ;
        } else {
          player.dodgeDirX = Math.sin(player.yaw);
          player.dodgeDirZ = Math.cos(player.yaw);
        }
        events.push({ type: 'DODGE' });
      }
    }
    // 2) R 喝血瓶（心中弦一郎看到你喝水會立刻拉弓懲罰！）
    else if (
      input.healPressed &&
      state.phase === 'PHASE2_COMBAT' &&
      player.isGrounded &&
      player.healBottles > 0 &&
      player.hp < player.maxHp
    ) {
      player.action = 'HEAL';
      player.actionTimer = 0;
      player.actionDuration = C.combat.healDuration;
      player.healApplied = false;
      player.isBlocking = false;
      events.push({ type: 'HEAL_DRINK' });

      // 經典弦一郎讀指令喝水箭！
      if (
        lecturer.anim === 'COMBAT_READY' &&
        dist2D(player.x, player.z, lecturer.x, lecturer.z) > 2.2
      ) {
        startBossMove(state, 'GOURD_PUNISH');
      }
    }
    // 3) 左鍵：忍殺處決 OR 揮拳／揮棍
    else if (
      input.attackPressed &&
      (state.phase === 'PHASE1_FIGHT' || state.phase === 'PHASE2_COMBAT')
    ) {
      // 若 Boss 處於破防可忍殺狀態且在距離內，左鍵直接執行忍殺！
      if (
        state.phase === 'PHASE2_COMBAT' &&
        lecturer.anim === 'POSTURE_BROKEN' &&
        dist2D(player.x, player.z, lecturer.x, lecturer.z) <= 2.75
      ) {
        player.yaw = Math.atan2(lecturer.x - player.x, lecturer.z - player.z);
        player.action = 'STICK_SWING';
        player.actionTimer = 0;
        player.actionDuration = 0.42;
        player.comboStep = 3;
        player.attackHitApplied = true;
        executeBossDeathblow(state, events);
      } else {
        player.isBlocking = false;
        player.attackHitApplied = false;
        player.comboStep = (player.comboStep % 3) + 1;
        player.comboResetTimer = 1.05;

        if (state.lockedOn) {
          player.yaw = Math.atan2(lecturer.x - player.x, lecturer.z - player.z);
        }

        if (player.weapon === 'FISTS') {
          player.action = 'PUNCH';
          player.actionTimer = 0;
          player.actionDuration = C.combat.phase1PunchDuration;
          events.push({ type: 'PUNCH_SWING' });
        } else {
          player.action = 'STICK_SWING';
          player.actionTimer = 0;
          player.actionDuration = C.combat.stickDuration;
          events.push({ type: 'STICK_SWING', comboStep: player.comboStep });
        }
      }
    }
    // 4) 第二階段右鍵格擋／彈反
    else if (state.phase === 'PHASE2_COMBAT' && input.blockHeld && player.isGrounded) {
      if (!player.isBlocking || input.blockJustPressed) {
        player.deflectWindowTimer = C.combat.deflectWindow;
        events.push({ type: 'GUARD_RAISE' });
      }
      player.isBlocking = true;
      player.action = 'BLOCK';
    } else {
      player.isBlocking = false;
      player.action = wishLen > 0.1 ? 'MOVE' : 'IDLE';
    }
  } else if (
    // 允許攻擊收招後半段立刻舉棍彈反（隻狼高響應防禦取消！）
    state.phase === 'PHASE2_COMBAT' &&
    player.action === 'STICK_SWING' &&
    player.actionTimer >= player.actionDuration * 0.58 &&
    input.blockJustPressed &&
    player.isGrounded
  ) {
    player.isBlocking = true;
    player.action = 'BLOCK';
    player.deflectWindowTimer = C.combat.deflectWindow;
    events.push({ type: 'GUARD_RAISE' });
  }

  // 水平位移計算
  let moveVx = 0;
  let moveVz = 0;

  if (player.action === 'DODGE') {
    player.actionTimer += dt;
    const speedFactor = 1 - (player.actionTimer / player.actionDuration) * 0.28;
    moveVx = player.dodgeDirX * C.combat.dodgeSpeed * speedFactor;
    moveVz = player.dodgeDirZ * C.combat.dodgeSpeed * speedFactor;
    if (player.actionTimer >= player.actionDuration) {
      player.action = 'IDLE';
    }
  } else if (player.action === 'MIKIRI' || player.action === 'GUARD_BROKEN') {
    player.actionTimer += dt;
    if (player.actionTimer >= player.actionDuration) {
      player.action = 'IDLE';
    }
  } else if (player.action === 'HEAL') {
    player.actionTimer += dt;
    moveVx = wishX * 1.1;
    moveVz = wishZ * 1.1;
    if (!player.healApplied && player.actionTimer >= player.actionDuration * 0.55) {
      player.healApplied = true;
      player.healBottles = Math.max(0, player.healBottles - 1);
      player.hp = Math.min(player.maxHp, player.hp + C.combat.healAmount);
    }
    if (player.actionTimer >= player.actionDuration) {
      player.action = 'IDLE';
    }
  } else if (player.action === 'THROW_POOP') {
    player.actionTimer += dt;
    if (player.actionTimer >= player.actionDuration) {
      player.action = 'IDLE';
    }
  } else if (player.action === 'PUNCH' || player.action === 'STICK_SWING') {
    player.actionTimer += dt;
    const progress = player.actionTimer / player.actionDuration;

    if (progress < 0.45) {
      const lunge = player.action === 'STICK_SWING' ? 2.6 : 2.1;
      moveVx = Math.sin(player.yaw) * lunge;
      moveVz = Math.cos(player.yaw) * lunge;
    }

    if (!player.attackHitApplied && progress >= 0.26 && progress <= 0.65) {
      const reach =
        player.action === 'PUNCH' ? C.combat.phase1PunchRange : C.combat.stickRange;
      const distToBoss = dist2D(player.x, player.z, lecturer.x, lecturer.z);
      if (distToBoss <= reach) {
        const toBossAngle = Math.atan2(lecturer.x - player.x, lecturer.z - player.z);
        const angleDiff = Math.abs(normalizeAngle(toBossAngle - player.yaw));
        if (angleDiff < 1.2) {
          player.attackHitApplied = true;
          const hitY = lecturer.y + 1.18;

          if (state.phase === 'PHASE1_FIGHT') {
            lecturer.hp = Math.max(0, lecturer.hp - C.combat.phase1PunchDamage);
            lecturer.hitFlashTimer = 0.14;
            lecturer.hpHitJolt = 1;
            state.hitstopTimer = C.combat.hitstopPunchSec;
            state.cameraShake = 0.28;
            events.push({ type: 'PUNCH_HIT', x: lecturer.x, y: hitY, z: lecturer.z });

            const kbX = Math.sin(toBossAngle) * 0.45;
            const kbZ = Math.cos(toBossAngle) * 0.45;
            lecturer.x += kbX;
            lecturer.z += kbZ;

            if (lecturer.hp <= 0) {
              state.phase = 'PHASE1_DEFEATED';
              state.phaseTimer = 0;
              state.lockedOn = false;
              lecturer.anim = 'KNOCKED_DOWN';
              lecturer.animTimer = 0;
              state.cameraShake = 0.42;
              events.push({ type: 'PHASE1_KO' });
            } else {
              lecturer.anim = 'HITSTUN';
              lecturer.animTimer = 0;
              lecturer.attackHitApplied = true;
            }
          } else if (state.phase === 'PHASE2_COMBAT') {
            if (lecturer.anim === 'POSTURE_BROKEN') {
              executeBossDeathblow(state, events);
            } else {
              // 隻狼拼刀系統：若講師處於中立架勢會格擋，連砍第 2 刀就會「叮!」彈反你並反擊！
              const bossCanGuard =
                lecturer.anim === 'COMBAT_READY' || lecturer.anim === 'BOSS_BLOCK';
              if (bossCanGuard) {
                lecturer.blocksTaken += 1;
                lecturer.yaw = Math.atan2(player.x - lecturer.x, player.z - lecturer.z);
                if (lecturer.blocksTaken >= 2) {
                  // Boss 完美彈反玩家 -> 立刻發動反擊（或櫻舞！）
                  addBossPosture(state, C.combat.stickBlockedPostureDamage);
                  state.hitstopTimer = 0.055;
                  state.cameraShake = 0.18;
                  events.push({
                    type: 'BOSS_DEFLECT',
                    x: (player.x + lecturer.x) * 0.5,
                    y: hitY,
                    z: (player.z + lecturer.z) * 0.5,
                  });
                  const counterMove =
                    lecturer.deathblowsLeft <= 2 && Math.sin(state.elapsed * 19) > 0.35
                      ? 'SAKURA_DANCE'
                      : 'DEFLECT_COUNTER';
                  startBossMove(state, counterMove);
                } else {
                  lecturer.anim = 'BOSS_BLOCK';
                  lecturer.animTimer = 0;
                  addBossPosture(state, C.combat.stickBlockedPostureDamage);
                  state.hitstopTimer = 0.035;
                  events.push({
                    type: 'BOSS_BLOCK',
                    x: (player.x + lecturer.x) * 0.5,
                    y: hitY,
                    z: (player.z + lecturer.z) * 0.5,
                  });
                }
              } else {
                // 砍中硬直／招式破綻／起手無霸體：實打實扣血＋緩慢累積軀幹值
                lecturer.hp = Math.max(0, lecturer.hp - C.combat.stickDamage);
                lecturer.hitFlashTimer = 0.12;
                lecturer.hpHitJolt = 0.85;
                const brokePosture = addBossPosture(state, C.combat.stickPostureDamage);
                state.hitstopTimer = C.combat.hitstopStickSec;
                state.cameraShake = 0.2;
                events.push({ type: 'STICK_HIT', x: lecturer.x, y: hitY, z: lecturer.z });

                // 若招式沒有霸體且剛起手，可打斷她
                if (
                  !brokePosture &&
                  lecturer.anim === 'BOSS_ATTACK' &&
                  lecturer.activeMove !== 'NONE' &&
                  !INNER_GENICHIRO_MOVES[lecturer.activeMove].hasHyperArmor &&
                  lecturer.moveTimer < 0.26
                ) {
                  lecturer.anim = 'BOSS_STAGGER';
                  lecturer.animTimer = 0;
                  lecturer.activeMove = 'NONE';
                  lecturer.staggerDuration = 0.42;
                }

                if (lecturer.hp <= 0 && !brokePosture) {
                  lecturer.anim = 'POSTURE_BROKEN';
                  lecturer.animTimer = 0;
                  lecturer.activeMove = 'NONE';
                  lecturer.staggerDuration = 2.8;
                }
              }
            }
          }
        }
      }
    }

    if (player.actionTimer >= player.actionDuration) {
      player.action = 'IDLE';
    }
  } else if (player.action === 'HITSTUN') {
    player.actionTimer += dt;
    if (player.actionTimer >= player.actionDuration) {
      player.action = 'IDLE';
    }
  } else {
    const baseSpeed = player.isBlocking
      ? C.combat.lockedWalkSpeed * 0.55
      : state.lockedOn
        ? C.combat.lockedWalkSpeed
        : C.combat.walkSpeed;
    moveVx = wishX * baseSpeed;
    moveVz = wishZ * baseSpeed;

    if (state.lockedOn) {
      const targetYaw = Math.atan2(lecturer.x - player.x, lecturer.z - player.z);
      player.yaw = lerpAngle(player.yaw, targetYaw, dt * 14);
    } else if (wishLen > 0.1) {
      const moveYaw = Math.atan2(wishX, wishZ);
      player.yaw = lerpAngle(player.yaw, moveYaw, dt * 12);
    }
  }

  player.vx = moveVx;
  player.vz = moveVz;
  player.moveSpeedNorm = clamp(Math.hypot(moveVx, moveVz) / C.combat.walkSpeed, 0, 1);

  const playerPos: Vec2 = {
    x: player.x + moveVx * dt,
    z: player.z + moveVz * dt,
  };
  const obstacles = getActiveObstacleColliders(state);
  resolveEntityBounds(playerPos, C.characters.playerRadius, obstacles);
  player.x = playerPos.x;
  player.z = playerPos.z;

  // 垂直跳躍物理與落地判定（若帶雷落地沒按左鍵奉還，會觸電扣血！）
  const groundY = getFloorHeightAt(player.x, player.z);
  if (!player.isGrounded || player.y > groundY) {
    player.vy -= C.combat.gravity * dt;
    player.y += player.vy * dt;
    if (player.y <= groundY) {
      player.y = groundY;
      player.vy = 0;
      player.isGrounded = true;
      player.canAirStomp = false;
      if (player.lightningChargeTimer > 0) {
        player.lightningChargeTimer = 0;
        player.hp = Math.max(0, player.hp - 32);
        player.action = 'HITSTUN';
        player.actionTimer = 0;
        player.actionDuration = 0.45;
        state.cameraShake = 0.35;
        events.push({ type: 'PLAYER_HIT' });
        if (player.hp <= 0) {
          state.phase = 'DEFEAT';
          state.lockedOn = false;
        }
      }
    }
  } else {
    player.y = groundY;
    player.vy = 0;
    player.isGrounded = true;
    player.canAirStomp = false;
  }

  if (player.lightningChargeTimer > 0) {
    player.lightningChargeTimer = Math.max(0, player.lightningChargeTimer - dt);
  }

  // =========================================================================
  // 5. 投射物更新（弦一郎弓箭、巴流雷電、玩家雷電奉還與 Boss 反雷的雷反！）
  // =========================================================================
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const proj = state.projectiles[i];
    proj.life -= dt;
    proj.x += proj.vx * dt;
    proj.y += proj.vy * dt;
    proj.z += proj.vz * dt;

    const outOfRoom =
      Math.abs(proj.x) > C.width / 2 ||
      Math.abs(proj.z) > C.depth / 2 ||
      proj.life <= 0;
    if (outOfRoom) {
      state.projectiles.splice(i, 1);
      continue;
    }

    if (proj.kind === 'arrow' || proj.kind === 'boss_lightning') {
      const hitDist = proj.kind === 'boss_lightning' ? 1.15 : 0.68;
      if (dist2D(proj.x, proj.z, player.x, player.z) <= hitDist) {
        applyIncomingBossAttackToPlayer(
          state,
          {
            perilous: proj.kind === 'boss_lightning' ? 'lightning' : 'none',
            hpDamage: proj.hpDamage,
            blockChipDamage: proj.kind === 'boss_lightning' ? 40 : 0,
            playerPostureDamage: proj.playerPostureDamage,
            bossPostureOnDeflect: proj.bossPostureOnDeflect,
            isLightning: proj.kind === 'boss_lightning',
          },
          events
        );
        state.projectiles.splice(i, 1);
        continue;
      }
    } else if (proj.kind === 'player_lightning') {
      if (dist2D(proj.x, proj.z, lecturer.x, lecturer.z) <= 1.15) {
        state.projectiles.splice(i, 1);
        // 心中的弦一郎王牌：「反雷的雷反」！第一次奉還他會躍起接雷再丟回來！
        if (state.lightningRallyCount === 0 && lecturer.anim !== 'POSTURE_BROKEN') {
          state.lightningRallyCount = 1;
          state.hitstopTimer = 0.07;
          state.cameraShake = 0.25;
          events.push({
            type: 'LIGHTNING_COUNTER_BOSS',
            x: lecturer.x,
            y: lecturer.y + 1.35,
            z: lecturer.z,
          });
          startBossMove(state, 'COUNTER_LIGHTNING');
        } else {
          // 二次雷反命中！巨額雷傷＋大軀幹值＋長時間觸電硬直！
          state.lightningRallyCount = 0;
          lecturer.hp = Math.max(0, lecturer.hp - proj.hpDamage);
          lecturer.hitFlashTimer = 0.25;
          lecturer.hpHitJolt = 1;
          addBossPosture(state, C.combat.lightningReversalPostureDamage);
          state.hitstopTimer = 0.1;
          state.cameraShake = 0.45;
          events.push({
            type: 'LIGHTNING_SHOCK_BOSS',
            x: lecturer.x,
            y: lecturer.y + 1.2,
            z: lecturer.z,
          });
          if (lecturer.hp <= 0) {
            lecturer.anim = 'POSTURE_BROKEN';
            lecturer.animTimer = 0;
            lecturer.activeMove = 'NONE';
            lecturer.staggerDuration = 2.8;
          } else if (lecturer.anim !== 'POSTURE_BROKEN') {
            lecturer.anim = 'LIGHTNING_STUN';
            lecturer.animTimer = 0;
            lecturer.activeMove = 'NONE';
            lecturer.staggerDuration = 1.85;
          }
        }
      }
    }
  }

  // =========================================================================
  // 6. 講師 AI（第一階段罵人搧巴掌 vs 第二階段完整心中的弦一郎）
  // =========================================================================
  lecturer.animTimer += dt;
  let lecturerAirOffset = 0;

  if (state.phase === 'PHASE1_SCOLD') {
    lecturer.anim = 'SCOLDING';
    const facePlayer = Math.atan2(player.x - lecturer.x, player.z - lecturer.z);
    lecturer.yaw = lerpAngle(lecturer.yaw, facePlayer, dt * 10);
    if (state.phaseTimer >= C.timings.scoldDuration) {
      state.phase = 'PHASE1_FIGHT';
      state.phaseTimer = 0;
      lecturer.anim = 'CHASE';
      lecturer.attackCooldown = 0.85;
    }
  } else if (state.phase === 'PHASE1_FIGHT') {
    const lineIdx = Math.floor(state.elapsed / 3.2) % PHASE1_SCOLD_LINES.length;
    lecturer.scoldLine = PHASE1_SCOLD_LINES[lineIdx];

    const dist = dist2D(lecturer.x, lecturer.z, player.x, player.z);
    const toPlayerYaw = Math.atan2(player.x - lecturer.x, player.z - lecturer.z);
    lecturer.attackCooldown = Math.max(0, lecturer.attackCooldown - dt);

    if (lecturer.anim === 'HITSTUN') {
      if (lecturer.animTimer >= 0.36) {
        lecturer.anim = 'CHASE';
        lecturer.animTimer = 0;
      }
    } else if (lecturer.anim === 'PHASE1_WINDUP') {
      lecturer.yaw = lerpAngle(lecturer.yaw, toPlayerYaw, dt * 6);
      if (lecturer.animTimer >= C.combat.phase1LecturerWindup) {
        lecturer.anim = 'PHASE1_STRIKE';
        lecturer.animTimer = 0;
        lecturer.attackHitApplied = false;
      }
    } else if (lecturer.anim === 'PHASE1_STRIKE') {
      if (!lecturer.attackHitApplied && lecturer.animTimer >= 0.1) {
        lecturer.attackHitApplied = true;
        if (
          dist <= C.combat.phase1LecturerAttackRange + 0.25 &&
          player.action !== 'DODGE' &&
          player.isGrounded
        ) {
          player.hp = Math.max(15, player.hp - C.combat.phase1LecturerDamage);
          player.action = 'HITSTUN';
          player.actionTimer = 0;
          player.actionDuration = 0.22;
          state.cameraShake = 0.2;
          events.push({ type: 'PLAYER_HIT', isSlap: true });
        }
      }
      if (lecturer.animTimer >= 0.38) {
        lecturer.anim = 'CHASE';
        lecturer.animTimer = 0;
        lecturer.attackCooldown = C.combat.phase1LecturerCooldown;
      }
    } else {
      lecturer.yaw = lerpAngle(lecturer.yaw, toPlayerYaw, dt * 7);
      if (dist <= C.combat.phase1LecturerAttackRange && lecturer.attackCooldown <= 0) {
        lecturer.anim = 'PHASE1_WINDUP';
        lecturer.animTimer = 0;
      } else if (dist > 1.05) {
        const lPos: Vec2 = {
          x: lecturer.x + Math.sin(toPlayerYaw) * C.combat.phase1LecturerSpeed * dt,
          z: lecturer.z + Math.cos(toPlayerYaw) * C.combat.phase1LecturerSpeed * dt,
        };
        resolveEntityBounds(lPos, C.characters.lecturerRadius, obstacles);
        lecturer.x = lPos.x;
        lecturer.z = lPos.z;
      }
    }
  } else if (state.phase === 'PHASE1_DEFEATED') {
    lecturer.anim = 'KNOCKED_DOWN';
    let nearDoor = false;
    for (const door of C.doors) {
      if (dist2D(player.x, player.z, door.x, door.z) <= C.exitTriggerRadius) {
        nearDoor = true;
        break;
      }
    }
    state.nearExitDoor = nearDoor;

    if (nearDoor) {
      state.phase = 'PHASE2_CUTSCENE';
      state.phaseTimer = 0;
      state.cutsceneBarTriggered = false;
      state.cutsceneSplitTriggered = false;
      state.cutsceneDrawTriggered = false;
      state.cameraShake = 0.2;
      events.push({ type: 'CUTSCENE_START' });
    }
  } else if (state.phase === 'PHASE2_COMBAT') {
    const toPlayerYaw = Math.atan2(player.x - lecturer.x, player.z - lecturer.z);
    const dist = dist2D(lecturer.x, lecturer.z, player.x, player.z);
    const stage = 4 - lecturer.deathblowsLeft;

    if (lecturer.anim === 'POSTURE_BROKEN') {
      if (lecturer.animTimer >= lecturer.staggerDuration) {
        // 玩家錯過忍殺時間，Boss 回復部分軀幹繼續戰
        lecturer.anim = 'COMBAT_READY';
        lecturer.animTimer = 0;
        lecturer.posture = lecturer.maxPosture * 0.65;
        if (lecturer.hp <= 0) lecturer.hp = Math.round(lecturer.maxHp * 0.12);
        lecturer.aiDecisionTimer = 0.45;
      }
    } else if (lecturer.anim === 'BOSS_STAGGER' || lecturer.anim === 'LIGHTNING_STUN') {
      if (lecturer.animTimer >= lecturer.staggerDuration) {
        lecturer.anim = 'COMBAT_READY';
        lecturer.animTimer = 0;
        lecturer.aiDecisionTimer = 0.4;
      }
    } else if (lecturer.anim === 'BOSS_BLOCK') {
      lecturer.yaw = lerpAngle(lecturer.yaw, toPlayerYaw, dt * 14);
      if (lecturer.animTimer >= 0.32) {
        lecturer.anim = 'COMBAT_READY';
        lecturer.animTimer = 0;
        lecturer.blocksTaken = 0;
      }
    } else if (lecturer.anim === 'BOSS_ATTACK' && lecturer.activeMove !== 'NONE') {
      const move = INNER_GENICHIRO_MOVES[lecturer.activeMove];
      lecturer.moveTimer += dt;

      // 滯空拋物線（櫻舞、空中四連射、跳劈、巴流雷電、反雷的雷反）
      if (move.airborneRange && move.airPeakHeight) {
        const [aStart, aEnd] = move.airborneRange;
        if (lecturer.moveTimer >= aStart && lecturer.moveTimer <= aEnd) {
          const ap = (lecturer.moveTimer - aStart) / Math.max(0.01, aEnd - aStart);
          lecturerAirOffset = Math.sin(ap * Math.PI) * move.airPeakHeight;
        }
      }

      // 轉向追蹤（命中前微幅追尾，出手時鎖定方向方便側閃）
      const nextHit = move.hits[lecturer.moveHitIndex];
      const trackingSpeed = nextHit && nextHit.time - lecturer.moveTimer > 0.14 ? 9 : 2.5;
      lecturer.yaw = lerpAngle(lecturer.yaw, toPlayerYaw, dt * trackingSpeed);

      // 危字信號（紅字「危」）
      if (
        move.perilousSignalAt !== undefined &&
        !lecturer.movePerilousFired &&
        lecturer.moveTimer >= move.perilousSignalAt
      ) {
        lecturer.movePerilousFired = true;
        state.perilousFlashTimer = 0.72;
        state.perilousKind = move.perilousType ?? 'none';
        events.push({ type: 'PERILOUS', kind: state.perilousKind });
      }

      // 招式前衝推進（滑步追斬、渡浮舟、櫻舞、突刺）
      if (nextHit && nextHit.lungeSpeed) {
        const dtToHit = nextHit.time - lecturer.moveTimer;
        if (dtToHit > 0 && dtToHit < 0.24 && dist > 1.1) {
          const lPos: Vec2 = {
            x: lecturer.x + Math.sin(lecturer.yaw) * nextHit.lungeSpeed * dt,
            z: lecturer.z + Math.cos(lecturer.yaw) * nextHit.lungeSpeed * dt,
          };
          resolveEntityBounds(lPos, C.characters.lecturerRadius, obstacles);
          lecturer.x = lPos.x;
          lecturer.z = lPos.z;
        }
      }

      // 依序觸發每個打擊點（近戰揮擊 / 弓箭發射 / 巴流雷波）
      while (
        lecturer.moveHitIndex < move.hits.length &&
        lecturer.moveTimer >= move.hits[lecturer.moveHitIndex].time
      ) {
        const hit = move.hits[lecturer.moveHitIndex];
        lecturer.moveHitIndex += 1;

        if (hit.kind === 'arrow') {
          spawnBossProjectile(state, 'arrow', hit, events);
        } else if (hit.kind === 'lightning_wave') {
          lecturer.activeSlashTimer = 0.28;
          lecturer.activeSlashTilt = 0.1;
          lecturer.activeSlashDir = 1;
          lecturer.activeSlashIsSakura = false;
          lecturer.activeSlashIsLightning = true;
          spawnBossProjectile(state, 'boss_lightning', hit, events);
        } else {
          // 近戰劍氣視覺記錄
          lecturer.activeSlashTimer = 0.22;
          lecturer.activeSlashTilt = hit.slashPlaneTilt ?? -0.25;
          lecturer.activeSlashDir = hit.sweepDir ?? 1;
          lecturer.activeSlashIsSakura = move.id === 'SAKURA_DANCE';
          lecturer.activeSlashIsLightning =
            move.id === 'SAKURA_DANCE' && lecturer.isWayOfTomoe && lecturer.moveHitIndex === 3;

          const curDist = dist2D(lecturer.x, lecturer.z, player.x, player.z);
          if (curDist <= hit.range) {
            const angleToPlayer = Math.abs(
              normalizeAngle(
                Math.atan2(player.x - lecturer.x, player.z - lecturer.z) - lecturer.yaw
              )
            );
            const cone = hit.perilous === 'sweep' || move.id === 'SAKURA_DANCE' ? Math.PI : 1.35;
            if (angleToPlayer <= cone) {
              applyIncomingBossAttackToPlayer(
                state,
                {
                  perilous: hit.perilous,
                  hpDamage: hit.hpDamage,
                  blockChipDamage: hit.blockChipDamage,
                  playerPostureDamage: hit.playerPostureDamage,
                  bossPostureOnDeflect: hit.bossPostureOnDeflect,
                },
                events
              );
            }
          }
        }
      }

      // 心中弦一郎招式派生：
      // 1) 雙箭起手 -> 立刻派生招牌「櫻舞」！
      // 2) 跳劈落地 -> 立刻派生危・突刺（二三階混搭危・下段橫掃）！
      // 3) 渡浮舟中途若玩家拉太遠 -> 取消改射追斬；二三階第 4 刀有機率派生危・下段橫掃！
      if (
        move.id === 'FLOATING_PASSAGE' &&
        lecturer.moveHitIndex === 4 &&
        stage >= 2 &&
        dist < 2.6 &&
        Math.sin(state.elapsed * 31) > 0.45
      ) {
        startBossMove(state, 'PERILOUS_SWEEP');
      } else if (lecturer.moveTimer >= move.duration) {
        if (move.id === 'BOW_DOUBLE_TO_SAKURA') {
          startBossMove(state, 'SAKURA_DANCE');
        } else if (move.id === 'JUMP_SLAM') {
          const pickSweep = stage >= 2 && Math.sin(state.elapsed * 23) > 0;
          startBossMove(state, pickSweep ? 'PERILOUS_SWEEP' : 'PERILOUS_THRUST');
        } else if (move.id === 'DOUBLE_SLASH' && dist < 3.0 && Math.sin(state.elapsed * 17) > 0.1) {
          startBossMove(state, 'FLOATING_PASSAGE');
        } else {
          lecturer.anim = 'COMBAT_READY';
          lecturer.animTimer = 0;
          lecturer.activeMove = 'NONE';
          lecturer.aiDecisionTimer = stage >= 3 ? 0.55 : stage === 2 ? 0.72 : 0.88;
        }
      }
    } else {
      // COMBAT_READY：積極逼近並繞步對峙，時間到就發動下一套心中弦一郎連段
      lecturer.anim = 'COMBAT_READY';
      lecturer.yaw = lerpAngle(lecturer.yaw, toPlayerYaw, dt * 10);
      lecturer.aiDecisionTimer -= dt;

      lecturer.strafeTimer -= dt;
      if (lecturer.strafeTimer <= 0) {
        lecturer.strafeSign *= -1;
        lecturer.strafeTimer = 1.5 + (state.elapsed % 1.2);
      }

      let vx = 0;
      let vz = 0;
      const radialDiff = dist - C.combat.phase2IdealDistance;
      if (Math.abs(radialDiff) > 0.3) {
        const sign = radialDiff > 0 ? 1 : -0.55;
        vx += Math.sin(toPlayerYaw) * sign * C.combat.phase2LecturerSpeed;
        vz += Math.cos(toPlayerYaw) * sign * C.combat.phase2LecturerSpeed;
      }
      const tangentX = Math.cos(toPlayerYaw) * lecturer.strafeSign;
      const tangentZ = -Math.sin(toPlayerYaw) * lecturer.strafeSign;
      vx += tangentX * 0.95;
      vz += tangentZ * 0.95;

      const lPos: Vec2 = {
        x: lecturer.x + vx * dt,
        z: lecturer.z + vz * dt,
      };
      resolveEntityBounds(lPos, C.characters.lecturerRadius, obstacles);
      lecturer.x = lPos.x;
      lecturer.z = lPos.z;

      if (lecturer.aiDecisionTimer <= 0) {
        const nextMove = chooseNextInnerGenichiroMove(state);
        startBossMove(state, nextMove);
      }
    }
  }

  // 角色軟推擠防穿模
  if (state.phase !== 'PHASE1_DEFEATED') {
    const minSep = C.characters.playerRadius + C.characters.lecturerRadius + 0.08;
    const dx = player.x - lecturer.x;
    const dz = player.z - lecturer.z;
    const d = Math.hypot(dx, dz);
    if (d < minSep && d > 1e-4) {
      const push = (minSep - d) * 0.5;
      const nx = dx / d;
      const nz = dz / d;
      player.x += nx * push;
      player.z += nz * push;
      lecturer.x -= nx * push;
      lecturer.z -= nz * push;
      const pCheck: Vec2 = { x: player.x, z: player.z };
      const lCheck: Vec2 = { x: lecturer.x, z: lecturer.z };
      resolveEntityBounds(pCheck, C.characters.playerRadius, obstacles);
      resolveEntityBounds(lCheck, C.characters.lecturerRadius, obstacles);
      player.x = pCheck.x;
      player.z = pCheck.z;
      lecturer.x = lCheck.x;
      lecturer.z = lCheck.z;
    }
  }

  lecturer.y = getFloorHeightAt(lecturer.x, lecturer.z) + lecturerAirOffset;
  return events;
}
