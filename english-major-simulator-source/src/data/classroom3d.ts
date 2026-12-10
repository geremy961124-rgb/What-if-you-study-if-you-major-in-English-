export interface Vec2 {
  x: number;
  z: number;
}

export interface Aabb2D {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface DeskConfig {
  id: string;
  col: number;
  row: number;
  side: 'left' | 'right';
  initialPos: Vec2;
  splitPos: Vec2;
  splitYaw: number;
  isPlayerDesk: boolean;
}

export type BossMoveId =
  | 'NONE'
  | 'DOUBLE_SLASH'
  | 'SAKURA_DANCE'
  | 'FLOATING_PASSAGE'
  | 'CHASING_SLICE'
  | 'BOW_DOUBLE_TO_SAKURA'
  | 'HAWK_SHOT'
  | 'GOURD_PUNISH'
  | 'JUMP_SLAM'
  | 'PERILOUS_THRUST'
  | 'PERILOUS_SWEEP'
  | 'DEFLECT_COUNTER'
  | 'LIGHTNING_SLASH'
  | 'LIGHTNING_BOW'
  | 'COUNTER_LIGHTNING';

export type PerilousKind = 'none' | 'thrust' | 'sweep' | 'lightning';

export interface BossHitEventSpec {
  time: number; // 招式開始後第幾秒判定
  kind: 'melee' | 'arrow' | 'lightning_wave';
  perilous: PerilousKind;
  range: number;
  hpDamage: number;
  blockChipDamage: number;
  playerPostureDamage: number;
  bossPostureOnDeflect: number;
  lungeSpeed?: number;
  slashPlaneTilt?: number;
  sweepDir?: 1 | -1;
}

export interface BossMoveDefinition {
  id: BossMoveId;
  duration: number;
  perilousSignalAt?: number;
  perilousType?: PerilousKind;
  hasHyperArmor: boolean;
  hits: BossHitEventSpec[];
  airborneRange?: [number, number]; // [startSec, endSec]
  airPeakHeight?: number;
}

export const CLASSROOM_CONFIG = {
  // 1 unit = 1 meter（台灣高中標準教室比例）
  width: 8.4,
  depth: 10.0,
  height: 3.3,
  wallMargin: 0.42,

  podium: {
    x: 0,
    z: -4.32,
    width: 3.6,
    depth: 1.36,
    height: 0.18,
  },

  lectern: {
    x: 1.15,
    z: -4.08,
    width: 0.78,
    depth: 0.52,
    height: 0.92,
  },

  doors: [
    { id: 'front_door', x: 4.18, z: -3.2, width: 1.1, height: 2.15 },
    { id: 'back_door', x: 4.18, z: 3.45, width: 1.1, height: 2.15 },
  ],

  exitTriggerRadius: 1.45,

  deskSize: {
    width: 0.68,
    depth: 0.48,
    height: 0.74,
    chairOffsetZ: 0.44,
    colliderHalfW: 0.36,
    colliderHalfD: 0.44,
  },

  characters: {
    playerHeight: 1.74,
    playerRadius: 0.32,
    lecturerHeight: 1.6,
    lecturerRadius: 0.32,
    lecturerName: '黃瀞儀講師',
  },

  playerSpawn: {
    seatPos: { x: -0.78, z: 0.89 },
    standPos: { x: -0.78, z: 1.25 },
    phase2SkipPos: { x: 0, z: 2.35 },
  },

  lecturerSpawn: {
    podiumPos: { x: 0, z: -4.18 },
    phase2DuelPos: { x: 0, z: -2.05 },
  },

  combat: {
    playerMaxHp: 100,
    playerMaxPosture: 100,
    playerHealBottles: 5,
    healAmount: 65,
    healDuration: 0.88,
    walkSpeed: 3.6,
    lockedWalkSpeed: 3.35,
    dodgeSpeed: 8.2,
    dodgeDuration: 0.27,
    dodgeCooldown: 0.44,
    jumpVelocity: 5.8,
    gravity: 16.5,
    deflectWindow: 0.22,
    hitstopPunchSec: 0.055,
    hitstopStickSec: 0.048,
    hitstopDeflectSec: 0.052,
    poopFlightSec: 0.34,

    // 軀幹值（僅第二階段 Boss 戰啟用；累積慢、3.2 秒未累積才開始衰退）
    postureDecayDelaySec: 3.2,
    playerPostureDecayPerSec: 17,
    bossPostureDecayPerSec: 10,

    // 第一階段：簡單互毆（玩家拳頭 vs 講師搧巴掌）
    phase1LecturerMaxHp: 100,
    phase1PunchDamage: 24,
    phase1PunchRange: 1.6,
    phase1PunchDuration: 0.34,
    phase1LecturerSpeed: 1.55,
    phase1LecturerAttackRange: 1.35,
    phase1LecturerWindup: 0.68,
    phase1LecturerDamage: 8,
    phase1LecturerCooldown: 1.55,

    // 第二階段：完整照抄「心中的弦一郎」（3 條血：一階、二階、巴流雷電三階）
    phase2LecturerMaxHp: 280,
    phase2LecturerMaxPosture: 150,
    phase2Deathblows: 3,
    stickDamage: 18,
    stickPostureDamage: 8, // 砍中累積較慢，鼓勵彈反與看破
    stickBlockedPostureDamage: 5,
    stickRange: 2.15,
    stickDuration: 0.36,
    phase2LecturerSpeed: 2.85,
    phase2IdealDistance: 2.25,
    mikiriBossPostureDamage: 36,
    headStompBossPostureDamage: 30,
    lightningReversalHpDamage: 72,
    lightningReversalPostureDamage: 54,
    arrowSpeed: 15.5,
    lightningBoltSpeed: 13.5,
  },

  timings: {
    scoldDuration: 1.25,
    cutsceneRiseEnd: 1.1,
    cutsceneBarEnd: 2.2,
    cutsceneSplitEnd: 3.5,
    cutsceneTotal: 3.95,
  },
} as const;

export const PHASE1_SCOLD_LINES = [
  '同學！上課時間你站起來幹嘛？！',
  '全班只剩你一個人還敢亂跑？坐下！',
  '現在立刻給我回座位上！',
] as const;

export function buildDeskConfigs(): DeskConfig[] {
  const colsX = [-2.32, -0.78, 0.78, 2.32];
  const rowsZ = [-1.55, 0.45, 2.45];
  const splitColsX = [-3.68, -2.96, 2.96, 3.68];

  const desks: DeskConfig[] = [];
  for (let row = 0; row < rowsZ.length; row++) {
    for (let col = 0; col < colsX.length; col++) {
      const side: 'left' | 'right' = col < 2 ? 'left' : 'right';
      const jitterYaw =
        (side === 'left' ? 1 : -1) * (0.06 + ((row * 3 + col) % 3) * 0.045);
      const splitZ = rowsZ[row] + (row - 1) * 0.14;
      desks.push({
        id: `desk_r${row}_c${col}`,
        col,
        row,
        side,
        initialPos: { x: colsX[col], z: rowsZ[row] },
        splitPos: { x: splitColsX[col], z: splitZ },
        splitYaw: jitterYaw,
        isPlayerDesk: row === 1 && col === 1,
      });
    }
  }
  return desks;
}

/**
 * 完整還原「心中的弦一郎」招式節奏表（櫻舞、渡浮舟、射箭追斬、空中四連射、跳劈派生危、喝水懲罰、巴流雷返與反雷的雷反）
 */
export const INNER_GENICHIRO_MOVES: Record<Exclude<BossMoveId, 'NONE'>, BossMoveDefinition> = {
  // 1. 基礎二連進攻（常接渡浮舟）
  DOUBLE_SLASH: {
    id: 'DOUBLE_SLASH',
    duration: 1.05,
    hasHyperArmor: false,
    hits: [
      {
        time: 0.36,
        kind: 'melee',
        perilous: 'none',
        range: 2.25,
        hpDamage: 18,
        blockChipDamage: 0,
        playerPostureDamage: 16,
        bossPostureOnDeflect: 12,
        lungeSpeed: 4.5,
        slashPlaneTilt: -0.35,
        sweepDir: 1,
      },
      {
        time: 0.68,
        kind: 'melee',
        perilous: 'none',
        range: 2.3,
        hpDamage: 20,
        blockChipDamage: 0,
        playerPostureDamage: 18,
        bossPostureOnDeflect: 14,
        lungeSpeed: 4.2,
        slashPlaneTilt: 0.32,
        sweepDir: -1,
      },
    ],
  },

  // 2. 招牌新戰技「櫻舞」（Sakura Dance）：三拍子滯空旋斬「咚、咚、[延遲]咚」，格擋會扣血，完美彈反或鑽過第三下
  SAKURA_DANCE: {
    id: 'SAKURA_DANCE',
    duration: 1.65,
    hasHyperArmor: true,
    airborneRange: [0.34, 1.32],
    airPeakHeight: 1.38,
    hits: [
      {
        time: 0.44,
        kind: 'melee',
        perilous: 'none',
        range: 2.75,
        hpDamage: 22,
        blockChipDamage: 7,
        playerPostureDamage: 20,
        bossPostureOnDeflect: 13,
        lungeSpeed: 5.5,
        slashPlaneTilt: -0.25,
        sweepDir: 1,
      },
      {
        time: 0.72,
        kind: 'melee',
        perilous: 'none',
        range: 2.85,
        hpDamage: 22,
        blockChipDamage: 7,
        playerPostureDamage: 20,
        bossPostureOnDeflect: 14,
        lungeSpeed: 4.0,
        slashPlaneTilt: 0.25,
        sweepDir: -1,
      },
      {
        time: 1.18,
        kind: 'melee',
        perilous: 'none',
        range: 2.95,
        hpDamage: 28,
        blockChipDamage: 10,
        playerPostureDamage: 26,
        bossPostureOnDeflect: 20,
        lungeSpeed: 4.8,
        slashPlaneTilt: -0.42,
        sweepDir: 1,
      },
    ],
  },

  // 3. 經典「渡浮舟 / 渦雲渡」（Floating Passage）：2連 -> 微頓 -> 4連快斬 -> 延遲重斬
  FLOATING_PASSAGE: {
    id: 'FLOATING_PASSAGE',
    duration: 2.55,
    hasHyperArmor: true,
    hits: [
      {
        time: 0.36,
        kind: 'melee',
        perilous: 'none',
        range: 2.35,
        hpDamage: 14,
        blockChipDamage: 0,
        playerPostureDamage: 12,
        bossPostureOnDeflect: 9,
        lungeSpeed: 4.2,
        slashPlaneTilt: -0.3,
        sweepDir: 1,
      },
      {
        time: 0.56,
        kind: 'melee',
        perilous: 'none',
        range: 2.35,
        hpDamage: 14,
        blockChipDamage: 0,
        playerPostureDamage: 12,
        bossPostureOnDeflect: 9,
        lungeSpeed: 3.6,
        slashPlaneTilt: 0.3,
        sweepDir: -1,
      },
      {
        time: 0.96,
        kind: 'melee',
        perilous: 'none',
        range: 2.35,
        hpDamage: 12,
        blockChipDamage: 0,
        playerPostureDamage: 11,
        bossPostureOnDeflect: 8,
        lungeSpeed: 3.8,
        slashPlaneTilt: -0.18,
        sweepDir: 1,
      },
      {
        time: 1.16,
        kind: 'melee',
        perilous: 'none',
        range: 2.35,
        hpDamage: 12,
        blockChipDamage: 0,
        playerPostureDamage: 11,
        bossPostureOnDeflect: 8,
        lungeSpeed: 3.8,
        slashPlaneTilt: 0.18,
        sweepDir: -1,
      },
      {
        time: 1.36,
        kind: 'melee',
        perilous: 'none',
        range: 2.35,
        hpDamage: 12,
        blockChipDamage: 0,
        playerPostureDamage: 11,
        bossPostureOnDeflect: 8,
        lungeSpeed: 3.8,
        slashPlaneTilt: -0.22,
        sweepDir: 1,
      },
      {
        time: 1.56,
        kind: 'melee',
        perilous: 'none',
        range: 2.4,
        hpDamage: 14,
        blockChipDamage: 0,
        playerPostureDamage: 13,
        bossPostureOnDeflect: 10,
        lungeSpeed: 4.0,
        slashPlaneTilt: 0.22,
        sweepDir: -1,
      },
      {
        time: 2.02,
        kind: 'melee',
        perilous: 'none',
        range: 2.55,
        hpDamage: 24,
        blockChipDamage: 0,
        playerPostureDamage: 22,
        bossPostureOnDeflect: 18,
        lungeSpeed: 5.2,
        slashPlaneTilt: -0.45,
        sweepDir: 1,
      },
    ],
  },

  // 4. 射箭接滑步追斬（Chasing Slice）
  CHASING_SLICE: {
    id: 'CHASING_SLICE',
    duration: 1.38,
    hasHyperArmor: false,
    hits: [
      {
        time: 0.36,
        kind: 'arrow',
        perilous: 'none',
        range: 12,
        hpDamage: 15,
        blockChipDamage: 0,
        playerPostureDamage: 14,
        bossPostureOnDeflect: 8,
      },
      {
        time: 0.88,
        kind: 'melee',
        perilous: 'none',
        range: 2.55,
        hpDamage: 24,
        blockChipDamage: 0,
        playerPostureDamage: 22,
        bossPostureOnDeflect: 16,
        lungeSpeed: 10.5,
        slashPlaneTilt: 0.06,
        sweepDir: 1,
      },
    ],
  },

  // 5. 雙箭起手（心中弦一郎標誌性前兆：射兩箭後必接櫻舞！）
  BOW_DOUBLE_TO_SAKURA: {
    id: 'BOW_DOUBLE_TO_SAKURA',
    duration: 0.92,
    hasHyperArmor: false,
    hits: [
      {
        time: 0.32,
        kind: 'arrow',
        perilous: 'none',
        range: 12,
        hpDamage: 14,
        blockChipDamage: 0,
        playerPostureDamage: 13,
        bossPostureOnDeflect: 7,
      },
      {
        time: 0.62,
        kind: 'arrow',
        perilous: 'none',
        range: 12,
        hpDamage: 14,
        blockChipDamage: 0,
        playerPostureDamage: 13,
        bossPostureOnDeflect: 7,
      },
    ],
  },

  // 6. 跳躍空中四連射（Hawk Shot）
  HAWK_SHOT: {
    id: 'HAWK_SHOT',
    duration: 1.4,
    hasHyperArmor: true,
    airborneRange: [0.22, 1.15],
    airPeakHeight: 1.55,
    hits: [
      {
        time: 0.42,
        kind: 'arrow',
        perilous: 'none',
        range: 12,
        hpDamage: 11,
        blockChipDamage: 0,
        playerPostureDamage: 10,
        bossPostureOnDeflect: 6,
      },
      {
        time: 0.58,
        kind: 'arrow',
        perilous: 'none',
        range: 12,
        hpDamage: 11,
        blockChipDamage: 0,
        playerPostureDamage: 10,
        bossPostureOnDeflect: 6,
      },
      {
        time: 0.74,
        kind: 'arrow',
        perilous: 'none',
        range: 12,
        hpDamage: 11,
        blockChipDamage: 0,
        playerPostureDamage: 10,
        bossPostureOnDeflect: 6,
      },
      {
        time: 0.94,
        kind: 'arrow',
        perilous: 'none',
        range: 12,
        hpDamage: 15,
        blockChipDamage: 0,
        playerPostureDamage: 14,
        bossPostureOnDeflect: 9,
      },
    ],
  },

  // 7. 喝血瓶懲罰蓄力強箭（Gourd Punish）
  GOURD_PUNISH: {
    id: 'GOURD_PUNISH',
    duration: 1.05,
    hasHyperArmor: true,
    hits: [
      {
        time: 0.56,
        kind: 'arrow',
        perilous: 'none',
        range: 12,
        hpDamage: 26,
        blockChipDamage: 0,
        playerPostureDamage: 28,
        bossPostureOnDeflect: 14,
      },
    ],
  },

  // 8. 跳躍高空重劈（落地後立即派生危・突刺或危・下段橫掃！）
  JUMP_SLAM: {
    id: 'JUMP_SLAM',
    duration: 0.95,
    hasHyperArmor: true,
    airborneRange: [0.14, 0.64],
    airPeakHeight: 1.65,
    hits: [
      {
        time: 0.64,
        kind: 'melee',
        perilous: 'none',
        range: 2.55,
        hpDamage: 26,
        blockChipDamage: 0,
        playerPostureDamage: 26,
        bossPostureOnDeflect: 16,
        lungeSpeed: 5.5,
        slashPlaneTilt: -0.95,
        sweepDir: 1,
      },
    ],
  },

  // 9. 危・突刺（Perilous Thrust -> Shift 看破 Mikiri Counter！）
  PERILOUS_THRUST: {
    id: 'PERILOUS_THRUST',
    duration: 1.22,
    perilousSignalAt: 0.1,
    perilousType: 'thrust',
    hasHyperArmor: true,
    hits: [
      {
        time: 0.68,
        kind: 'melee',
        perilous: 'thrust',
        range: 3.15,
        hpDamage: 36,
        blockChipDamage: 36,
        playerPostureDamage: 38,
        bossPostureOnDeflect: 26,
        lungeSpeed: 12.5,
      },
    ],
  },

  // 10. 危・下段橫掃（Perilous Sweep -> Space 跳躍＋空中再按 Space 踩頭！）
  PERILOUS_SWEEP: {
    id: 'PERILOUS_SWEEP',
    duration: 1.25,
    perilousSignalAt: 0.1,
    perilousType: 'sweep',
    hasHyperArmor: true,
    hits: [
      {
        time: 0.68,
        kind: 'melee',
        perilous: 'sweep',
        range: 2.85,
        hpDamage: 34,
        blockChipDamage: 34,
        playerPostureDamage: 36,
        bossPostureOnDeflect: 0,
        lungeSpeed: 3.6,
        slashPlaneTilt: 0.02,
        sweepDir: -1,
      },
    ],
  },

  // 11. 拼刀彈反後快速反擊（弦一郎招牌叮叮噹噹節奏）
  DEFLECT_COUNTER: {
    id: 'DEFLECT_COUNTER',
    duration: 0.85,
    hasHyperArmor: false,
    hits: [
      {
        time: 0.34,
        kind: 'melee',
        perilous: 'none',
        range: 2.25,
        hpDamage: 20,
        blockChipDamage: 0,
        playerPostureDamage: 18,
        bossPostureOnDeflect: 15,
        lungeSpeed: 4.5,
        slashPlaneTilt: -0.35,
        sweepDir: 1,
      },
    ],
  },

  // 12. 巴流・雷電橫斬（三階段專屬 -> 跳躍接雷＋空中左鍵雷電奉還！）
  LIGHTNING_SLASH: {
    id: 'LIGHTNING_SLASH',
    duration: 1.68,
    perilousSignalAt: 0.12,
    perilousType: 'lightning',
    hasHyperArmor: true,
    airborneRange: [0.22, 1.28],
    airPeakHeight: 1.72,
    hits: [
      {
        time: 0.86,
        kind: 'lightning_wave',
        perilous: 'lightning',
        range: 9.5,
        hpDamage: 46,
        blockChipDamage: 42,
        playerPostureDamage: 45,
        bossPostureOnDeflect: 0,
      },
    ],
  },

  // 13. 巴流・雷箭（三階段遠距雷電箭）
  LIGHTNING_BOW: {
    id: 'LIGHTNING_BOW',
    duration: 1.65,
    perilousSignalAt: 0.12,
    perilousType: 'lightning',
    hasHyperArmor: true,
    airborneRange: [0.2, 1.24],
    airPeakHeight: 1.65,
    hits: [
      {
        time: 0.84,
        kind: 'lightning_wave',
        perilous: 'lightning',
        range: 12,
        hpDamage: 44,
        blockChipDamage: 40,
        playerPostureDamage: 42,
        bossPostureOnDeflect: 0,
      },
    ],
  },

  // 14. 心中的弦一郎王牌：「反雷的雷反」（接住玩家的雷電奉還再打回來，玩家可二次雷反或側閃！）
  COUNTER_LIGHTNING: {
    id: 'COUNTER_LIGHTNING',
    duration: 1.38,
    perilousSignalAt: 0.05,
    perilousType: 'lightning',
    hasHyperArmor: true,
    airborneRange: [0.05, 1.05],
    airPeakHeight: 1.75,
    hits: [
      {
        time: 0.68,
        kind: 'lightning_wave',
        perilous: 'lightning',
        range: 12,
        hpDamage: 48,
        blockChipDamage: 44,
        playerPostureDamage: 46,
        bossPostureOnDeflect: 0,
      },
    ],
  },
};
