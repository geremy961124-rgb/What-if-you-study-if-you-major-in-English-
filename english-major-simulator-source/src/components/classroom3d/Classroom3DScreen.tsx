import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  FlaskConical,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CLASSROOM_CONFIG,
  INNER_GENICHIRO_MOVES,
  PerilousKind,
} from '@/data/classroom3d';
import {
  ClassroomAudioVfxEvent,
  ClassroomPhase,
  ClassroomWorldState,
  createInitialClassroomState,
  stepClassroomEngine,
  toggleLockOn,
} from '@/engine/classroom3dEngine';
import {
  ClassroomAssetRegistry,
  LecturerModel,
  PlayerModel,
  createClassroomAssetRegistry,
} from '@/components/classroom3d/models';

interface Classroom3DScreenProps {
  onBackToTitle: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

interface HudSnapshot {
  phase: ClassroomPhase;
  bossBarReveal: number;
  perilousAlpha: number;
  perilousKind: PerilousKind;
  playerHp: number;
  playerMaxHp: number;
  playerPosture: number;
  playerMaxPosture: number;
  healBottles: number;
  lightningCharged: boolean;
  lecturerHp: number;
  lecturerHpTrail: number;
  lecturerMaxHp: number;
  lecturerPosture: number;
  lecturerMaxPosture: number;
  lecturerDeathblows: number;
  lecturerMaxDeathblows: number;
  lecturerHpJolt: number;
  bossDeathblowReady: boolean;
  overheadPos: { x: number; y: number; visible: boolean };
  lockReticlePos: { x: number; y: number; visible: boolean };
}

// ============================================================================
// Web Audio 隻狼打鐵 / 危字 / 雷電 / 拳擊音效合成器
// ============================================================================
class ClassroomSfx {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume = 0.12
  ): void {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(25, freqEnd), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  public noiseBurst(duration: number, volume = 0.14): void {
    const ctx = this.getCtx();
    if (!ctx) return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  public playBossGong(): void {
    this.tone(130, 52, 0.95, 'sawtooth', 0.14);
    this.tone(260, 118, 0.75, 'triangle', 0.12);
  }

  public playDeskSplit(): void {
    this.tone(180, 46, 0.6, 'sawtooth', 0.15);
    this.noiseBurst(0.32, 0.14);
  }

  public playStickSwing(comboStep: number): void {
    this.tone(440 + comboStep * 60, 130, 0.13, 'triangle', 0.1);
    this.noiseBurst(0.09, 0.08);
  }

  public playStickHit(): void {
    this.tone(620, 175, 0.13, 'triangle', 0.18);
    this.noiseBurst(0.08, 0.15);
  }

  // 隻狼招牌高頻清脆「叮！」彈反打鐵聲
  public playDeflectClang(bright = true): void {
    this.tone(bright ? 2150 : 1450, bright ? 1680 : 980, 0.18, 'sine', 0.17);
    this.tone(bright ? 3180 : 2100, bright ? 2450 : 1500, 0.12, 'triangle', 0.12);
    this.noiseBurst(0.045, 0.14);
  }

  public playBlockThud(): void {
    this.tone(680, 260, 0.09, 'triangle', 0.14);
    this.noiseBurst(0.05, 0.12);
  }

  // 經典「危」字不協和警示音
  public playPerilousWarning(): void {
    this.tone(587, 540, 0.36, 'sawtooth', 0.13);
    this.tone(830, 784, 0.34, 'triangle', 0.12);
    this.tone(220, 150, 0.32, 'sine', 0.14);
  }

  public playMikiri(): void {
    this.tone(140, 42, 0.25, 'sine', 0.26);
    this.playDeflectClang(true);
  }

  public playLightning(): void {
    this.noiseBurst(0.24, 0.22);
    this.tone(1480, 320, 0.28, 'sawtooth', 0.13);
    this.tone(260, 88, 0.35, 'triangle', 0.16);
  }

  public playPunchHit(): void {
    this.tone(180, 42, 0.17, 'sine', 0.26);
    this.tone(320, 95, 0.09, 'triangle', 0.15);
    this.noiseBurst(0.085, 0.2);
  }

  public playSlapHit(): void {
    this.noiseBurst(0.095, 0.28);
    this.tone(920, 240, 0.08, 'triangle', 0.16);
  }

  public playPoopSplat(): void {
    this.tone(240, 75, 0.18, 'sawtooth', 0.15);
    this.noiseBurst(0.14, 0.18);
  }

  public playHeal(): void {
    this.tone(440, 740, 0.25, 'sine', 0.11);
  }
}

// ============================================================================
// 人物 3D 骨架動作：修正直拳軌跡 + ZYX 精準平面揮劍 + 完整心中弦一郎招式動作
// ============================================================================
function applyPlayerPose(model: PlayerModel, state: ClassroomWorldState): void {
  const p = state.player;
  const t = state.elapsed;

  model.root.position.set(p.x, p.y, p.z);
  model.root.rotation.y = p.yaw;

  model.woodenStick.visible = p.weapon === 'WOODEN_STICK';
  model.woodenStick.rotation.set(Math.PI * 0.96, 0, 0);
  model.healBottle.visible = p.action === 'HEAL';
  model.slashArc.visible = false;

  const basePelvisY = 0.84 * (CLASSROOM_CONFIG.characters.playerHeight / 1.7);
  model.pelvis.position.set(0, basePelvisY, 0);
  model.pelvis.rotation.set(0, 0, 0);
  model.torso.rotation.set(0, 0, 0);
  model.head.rotation.set(0, 0, 0);
  model.leftArm.rotation.set(0, 0, 0.12);
  model.leftForearm.rotation.set(-0.22, 0, 0);
  model.rightArm.rotation.set(0, 0, -0.12);
  model.rightForearm.rotation.set(-0.22, 0, 0);
  model.leftLeg.rotation.set(0, 0, 0);
  model.leftShin.rotation.set(0, 0, 0);
  model.rightLeg.rotation.set(0, 0, 0);
  model.rightShin.rotation.set(0, 0, 0);

  // 1) 開局坐姿（右鍵丟大便時右手前甩）
  if (p.action === 'SEATED') {
    model.pelvis.position.y = 0.49;
    model.leftLeg.rotation.x = -1.48;
    model.leftShin.rotation.x = 1.48;
    model.rightLeg.rotation.x = -1.48;
    model.rightShin.rotation.x = 1.48;
    model.leftArm.rotation.set(-0.68, 0, 0.14);
    model.leftForearm.rotation.x = -0.65;
    if (state.poop.active) {
      const throwCurve = Math.sin(Math.min(1, state.poop.progress * 1.8) * Math.PI);
      model.rightArm.rotation.set(-1.9 * throwCurve - 0.5, 0, 0);
      model.rightForearm.rotation.x = -0.12;
    } else {
      model.rightArm.rotation.set(-0.68, 0, -0.14);
      model.rightForearm.rotation.x = -0.65;
    }
    model.head.rotation.x = -0.05 + Math.sin(t * 1.4) * 0.03;
    return;
  }

  // 2) 空中跳躍 vs 地面步伐
  if (!p.isGrounded) {
    model.torso.rotation.x = 0.14;
    model.leftLeg.rotation.x = -0.78;
    model.leftShin.rotation.x = 1.15;
    model.rightLeg.rotation.x = -0.32;
    model.rightShin.rotation.x = 0.72;
    if (p.lightningChargeTimer > 0) {
      // 空中接雷高舉木棍蓄雷姿勢！
      model.rightArm.rotation.set(-2.65, 0, 0);
      model.rightForearm.rotation.set(-0.1, 0, 0);
      model.leftArm.rotation.set(-2.35, 0, 0);
    } else {
      model.leftArm.rotation.set(-0.45, 0, 0.35);
      model.rightArm.rotation.set(-0.45, 0, -0.35);
    }
  } else if (p.moveSpeedNorm > 0.08 && p.action !== 'DODGE') {
    const stride = Math.sin(t * 11) * 0.58 * p.moveSpeedNorm;
    model.leftLeg.rotation.x = stride;
    model.rightLeg.rotation.x = -stride;
    model.leftShin.rotation.x = Math.max(0, -stride * 0.7);
    model.rightShin.rotation.x = Math.max(0, stride * 0.7);
    model.leftArm.rotation.x = -stride * 0.55;
    model.rightArm.rotation.x = stride * 0.45;
    model.pelvis.position.y = basePelvisY + Math.abs(Math.sin(t * 11)) * 0.035;
  } else {
    model.pelvis.position.y = basePelvisY + Math.sin(t * 2.6) * 0.014;
  }

  // 3) 持木棍待機中段架勢（右手持棍朝前斜舉，像隻狼楔丸）
  if (
    p.weapon === 'WOODEN_STICK' &&
    p.isGrounded &&
    (p.action === 'IDLE' || p.action === 'MOVE')
  ) {
    model.torso.rotation.y = -0.22;
    model.rightArm.rotation.set(-0.85, -0.28, -0.18);
    model.rightForearm.rotation.set(-0.52, 0, 0);
    model.leftArm.rotation.set(-0.72, 0.35, 0.15);
    model.leftForearm.rotation.set(-0.78, 0, 0);
  }

  // 4) 一階段右鍵丟大便
  if (p.action === 'THROW_POOP') {
    const prog = Math.min(1, p.actionTimer / Math.max(0.01, p.actionDuration));
    model.torso.rotation.y = THREE.MathUtils.lerp(-0.45, 0.55, prog);
    model.rightArm.rotation.set(THREE.MathUtils.lerp(-2.5, -0.75, prog), 0, 0);
    model.rightForearm.rotation.set(-0.15, 0, 0);
  }
  // 5) 修正後的第一階段直拳（乾淨俐落往前直線出拳，零奇怪擺臂）
  else if (p.action === 'PUNCH') {
    const prog = Math.min(1, p.actionTimer / Math.max(0.01, p.actionDuration));
    const useRight = p.comboStep % 2 === 1;
    const sign = useRight ? 1 : -1;

    // 0~0.20 拳頭緊收肩前蓄力 -> 0.20~0.52 筆直向前衝出直拳 -> 0.52~1.0 收回架勢
    let ext = 0;
    if (prog < 0.2) {
      ext = 0;
    } else if (prog < 0.52) {
      const k = (prog - 0.2) / 0.32;
      ext = 1 - Math.pow(1 - k, 3);
    } else {
      ext = 1 - (prog - 0.52) / 0.48;
    }

    model.torso.rotation.x = 0.15 * ext;
    model.torso.rotation.y = sign * THREE.MathUtils.lerp(-0.34, 0.52, ext);

    if (useRight) {
      // 右手 (-X)：不加 Z 亂擺，純粹沿 +Z 筆直打出直拳
      model.rightArm.rotation.set(THREE.MathUtils.lerp(-0.38, -1.56, ext), 0.08 * ext, 0);
      model.rightForearm.rotation.set(THREE.MathUtils.lerp(-1.9, -0.04, ext), 0, 0);
      // 左手緊收胸前護顎
      model.leftArm.rotation.set(-0.92, -0.25, 0.15);
      model.leftForearm.rotation.set(-1.55, 0, 0);
    } else {
      // 左手 (+X)：完全鏡像直拳
      model.leftArm.rotation.set(THREE.MathUtils.lerp(-0.38, -1.56, ext), -0.08 * ext, 0);
      model.leftForearm.rotation.set(THREE.MathUtils.lerp(-1.9, -0.04, ext), 0, 0);
      model.rightArm.rotation.set(-0.92, 0.25, -0.15);
      model.rightForearm.rotation.set(-1.55, 0, 0);
    }
  }
  // 6) 修正後的第二階段「精準平面揮劍」三連斬（ZYX 順序：手臂、木棍、劍氣 1:1 完全共面）
  else if (p.action === 'STICK_SWING') {
    const prog = Math.min(1, p.actionTimer / Math.max(0.01, p.actionDuration));
    const swingT =
      prog < 0.16
        ? 0
        : prog < 0.58
          ? 1 - Math.pow(1 - (prog - 0.16) / 0.42, 3)
          : 1;

    // 定義每段斬擊的精確平面傾角 (tilt) 與掃掠起訖角 (sweepStart -> sweepEnd)
    // -X 為右手側 (sweep < 0)，+X 為左手側 (sweep > 0)
    let tilt = -0.42;
    let sweepStart = -1.25;
    let sweepEnd = 1.25;
    let torsoStart = -0.58;
    let torsoEnd = 0.68;

    if (p.comboStep === 2) {
      // 第二斬：左下反撩至右上（同傾角反向掃出）
      tilt = -0.38;
      sweepStart = 1.25;
      sweepEnd = -1.25;
      torsoStart = 0.62;
      torsoEnd = -0.62;
    } else if (p.comboStep === 3) {
      // 第三斬：大幅水平全展橫斬
      tilt = 0.02;
      sweepStart = -1.38;
      sweepEnd = 1.38;
      torsoStart = -0.75;
      torsoEnd = 0.85;
    }

    const sweep = THREE.MathUtils.lerp(sweepStart, sweepEnd, swingT);
    model.torso.rotation.x = 0.16;
    model.torso.rotation.y = THREE.MathUtils.lerp(torsoStart, torsoEnd, swingT);

    // ZYX 順序：先 Rx(-PI/2) 向前伸直，再 Ry(sweep) 水平掃掠，最後 Rz(tilt) 傾斜整個斬擊平面！
    model.rightArm.rotation.set(-Math.PI / 2, sweep, tilt);
    model.rightForearm.rotation.set(-0.06, 0, 0);
    model.leftArm.rotation.set(-0.75, 0.35, 0.25);
    model.leftForearm.rotation.set(-0.95, 0, 0);

    // 3D 劍氣弧線鎖定在完全相同的 Rz(tilt) 平面內！
    if (prog >= 0.16 && prog <= 0.68) {
      const arcAlpha = Math.sin(((prog - 0.16) / 0.52) * Math.PI) * 0.72;
      model.slashArc.visible = true;
      (model.slashArc.material as THREE.MeshBasicMaterial).opacity = arcAlpha;
      model.slashArc.rotation.order = 'ZYX';
      model.slashArc.rotation.set(Math.PI / 2, 0, tilt);
      const scale = p.comboStep === 3 ? 1.15 : 1.02;
      model.slashArc.scale.set(scale, scale, 1);
    }
  }
  // 7) 隻狼舉棍格擋／彈反架勢
  else if (p.action === 'BLOCK') {
    model.torso.rotation.y = 0.18;
    model.rightArm.rotation.set(-1.35, 0.55, 0.42);
    model.rightForearm.rotation.set(-0.68, 0, 0);
    model.leftArm.rotation.set(-1.05, -0.35, 0.2);
    model.leftForearm.rotation.set(-0.95, 0, 0);
  }
  // 8) 看破 Mikiri Counter 踩刀架勢！
  else if (p.action === 'MIKIRI') {
    model.pelvis.position.y = basePelvisY - 0.18;
    model.torso.rotation.x = 0.28;
    model.rightLeg.rotation.x = -0.85;
    model.rightShin.rotation.x = 0.85;
    model.leftLeg.rotation.x = 0.52;
    model.rightArm.rotation.set(-0.95, -0.45, -0.2);
  }
  // 9) Shift 閃身墊步
  else if (p.action === 'DODGE') {
    model.pelvis.position.y = basePelvisY - 0.14;
    model.torso.rotation.x = 0.4;
    model.leftLeg.rotation.x = -0.58;
    model.rightLeg.rotation.x = 0.52;
  }
  // 10) 喝血瓶
  else if (p.action === 'HEAL') {
    const prog = Math.sin((p.actionTimer / Math.max(0.01, p.actionDuration)) * Math.PI);
    model.leftArm.rotation.set(-1.55 * prog, -0.35 * prog, 0.15);
    model.leftForearm.rotation.set(-1.05 * prog, 0, 0);
    model.head.rotation.x = -0.22 * prog;
  }
  // 11) 架勢崩潰 / 受擊
  else if (p.action === 'GUARD_BROKEN') {
    model.torso.rotation.x = -0.38;
    model.rightArm.rotation.set(-0.4, -0.6, -0.85);
    model.leftArm.rotation.set(-0.4, 0.6, 0.85);
  } else if (p.action === 'HITSTUN') {
    model.torso.rotation.x = -0.26;
  }
}

function applyLecturerPose(model: LecturerModel, state: ClassroomWorldState): void {
  const l = state.lecturer;
  const t = state.elapsed;

  model.root.position.set(l.x, l.y, l.z);
  model.root.rotation.y = l.yaw;
  model.setHitFlash(l.hitFlashTimer / 0.14);

  const inBossPhase =
    state.phase === 'PHASE2_COMBAT' ||
    (state.phase === 'PHASE2_CUTSCENE' && state.cutsceneDrawTriggered);

  const isBowMove =
    l.anim === 'BOSS_ATTACK' &&
    (l.activeMove === 'BOW_DOUBLE_TO_SAKURA' ||
      l.activeMove === 'HAWK_SHOT' ||
      l.activeMove === 'GOURD_PUNISH' ||
      (l.activeMove === 'CHASING_SLICE' && l.moveTimer < 0.48) ||
      (l.activeMove === 'LIGHTNING_BOW' && l.moveTimer < 0.95));

  model.bossKatana.visible = inBossPhase && !isBowMove;
  model.bossBow.visible = inBossPhase && isBowMove;
  model.pointingFinger.visible = false;

  // Boss 劍氣／櫻舞花嵐／巴流雷電弧線
  if (l.activeSlashTimer > 0) {
    model.bossSlashArc.visible = true;
    const mat = model.bossSlashArc.material as THREE.MeshBasicMaterial;
    mat.opacity = Math.min(0.82, l.activeSlashTimer * 4);
    mat.color.setHex(
      l.activeSlashIsLightning ? 0x38bdf8 : l.activeSlashIsSakura ? 0xfb7185 : 0xf1f5f9
    );
    model.bossSlashArc.rotation.order = 'ZYX';
    model.bossSlashArc.rotation.set(Math.PI / 2, 0, l.activeSlashTilt);
    const s = l.activeSlashIsSakura ? 1.28 : 1.08;
    model.bossSlashArc.scale.set(s, s, 1);
  } else {
    model.bossSlashArc.visible = false;
  }

  // 第三條血巴流雷電環繞光環
  model.tomoeAura.visible = l.isWayOfTomoe && state.phase === 'PHASE2_COMBAT';
  if (model.tomoeAura.visible) {
    model.tomoeAura.rotation.y = t * 5.5;
  }

  const basePelvisY = 0.84 * (CLASSROOM_CONFIG.characters.lecturerHeight / 1.7);
  model.pelvis.position.set(0, basePelvisY, 0);
  model.pelvis.rotation.set(0, 0, 0);
  model.torso.rotation.set(0, 0, 0);
  model.head.rotation.set(0, 0, 0);
  model.leftArm.rotation.set(0, 0, 0.12);
  model.leftForearm.rotation.set(-0.2, 0, 0);
  model.rightArm.rotation.set(0, 0, -0.12);
  model.rightForearm.rotation.set(-0.2, 0, 0);
  model.leftLeg.rotation.set(0, 0, 0);
  model.leftShin.rotation.set(0, 0, 0);
  model.rightLeg.rotation.set(0, 0, 0);
  model.rightShin.rotation.set(0, 0, 0);

  const auraMat = model.auraRing.material as THREE.MeshBasicMaterial;
  if (state.phase === 'PHASE2_CUTSCENE' || state.phase === 'PHASE2_COMBAT') {
    auraMat.color.setHex(l.isWayOfTomoe ? 0x38bdf8 : 0xdc2626);
    const pulse = 0.42 + Math.sin(t * 5.2) * 0.18;
    auraMat.opacity = state.phase === 'PHASE2_CUTSCENE' ? 0.82 : pulse;
    const scale = 1.0 + Math.sin(t * 4.5) * 0.12;
    model.auraRing.scale.set(scale, scale, 1);
  } else {
    auraMat.opacity = 0;
  }

  switch (l.anim) {
    case 'LECTURING': {
      const cycle = t * 1.9;
      model.torso.rotation.y = Math.sin(cycle * 0.65) * 0.24;
      model.head.rotation.y = Math.sin(cycle * 0.9) * 0.18;
      model.head.rotation.x = Math.sin(cycle * 2.1) * 0.06;
      model.rightArm.rotation.set(-0.85 + Math.sin(cycle * 1.6) * 0.26, 0, -0.15);
      model.rightForearm.rotation.set(-0.62 + Math.cos(cycle * 1.6) * 0.22, 0, 0);
      model.leftArm.rotation.set(-0.48, 0, 0.16);
      model.leftForearm.rotation.set(-0.75, 0, 0);
      break;
    }
    case 'SCOLDING': {
      model.pointingFinger.visible = true;
      model.torso.rotation.x = 0.1;
      model.head.rotation.x = -0.06 + Math.sin(t * 14) * 0.05;
      model.rightArm.rotation.set(-1.52 + Math.sin(t * 13) * 0.08, 0, 0);
      model.rightForearm.rotation.set(-0.08, 0, 0);
      model.leftArm.rotation.set(-0.35, 0, 0.42);
      model.leftForearm.rotation.set(-0.95, 0, 0);
      break;
    }
    case 'CHASE': {
      const stride = Math.sin(t * 8.5) * 0.45;
      model.leftLeg.rotation.x = stride;
      model.rightLeg.rotation.x = -stride;
      model.leftArm.rotation.set(-0.45 - stride * 0.4, 0, 0.18);
      model.rightArm.rotation.set(-0.65 + stride * 0.4, 0, -0.18);
      model.rightForearm.rotation.x = -0.55;
      model.leftForearm.rotation.x = -0.55;
      break;
    }
    case 'PHASE1_WINDUP': {
      // 講師搧巴掌蓄力：身體右轉、右手大幅向外張開拉滿
      const w = Math.min(1, l.animTimer / CLASSROOM_CONFIG.combat.phase1LecturerWindup);
      model.torso.rotation.y = -0.78 * w;
      model.rightArm.rotation.set(-Math.PI / 2, -1.32 * w, 0.08);
      model.rightForearm.rotation.set(-0.1, 0, 0);
      model.leftArm.rotation.set(-0.35, 0, 0.35);
      break;
    }
    case 'PHASE1_STRIKE': {
      // 講師猛力橫揮搧巴掌：右手從右外大弧橫甩過臉前到左側
      const s = Math.min(1, l.animTimer / 0.18);
      const snap = 1 - Math.pow(1 - s, 3);
      model.torso.rotation.x = 0.15 * snap;
      model.torso.rotation.y = THREE.MathUtils.lerp(-0.78, 0.88, snap);
      model.rightArm.rotation.set(
        -Math.PI / 2,
        THREE.MathUtils.lerp(-1.32, 1.22, snap),
        0.05
      );
      model.rightForearm.rotation.set(-0.05, 0, 0);
      break;
    }
    case 'HITSTUN': {
      const recoil = Math.max(0, 1 - l.animTimer / 0.36);
      model.torso.rotation.x = -0.52 * recoil;
      model.torso.rotation.y = 0.28 * recoil;
      model.head.rotation.x = -0.38 * recoil;
      model.leftArm.rotation.set(-0.6 * recoil, 0, 0.78 * recoil);
      model.rightArm.rotation.set(-0.6 * recoil, 0, -0.78 * recoil);
      break;
    }
    case 'KNOCKED_DOWN': {
      model.pelvis.position.y = 0.34;
      model.pelvis.rotation.x = 0.28;
      model.torso.rotation.x = 0.62;
      model.head.rotation.x = 0.35;
      model.leftLeg.rotation.x = -1.25;
      model.leftShin.rotation.x = 1.95;
      model.rightLeg.rotation.x = -1.25;
      model.rightShin.rotation.x = 1.95;
      model.leftArm.rotation.set(-0.75, 0, 0.32);
      model.rightArm.rotation.set(-0.75, 0, -0.32);
      break;
    }
    case 'CUTSCENE_RISE': {
      const p = Math.min(1, state.phaseTimer / CLASSROOM_CONFIG.timings.cutsceneRiseEnd);
      model.pelvis.position.y = THREE.MathUtils.lerp(0.36, basePelvisY, p);
      model.torso.rotation.x = THREE.MathUtils.lerp(0.55, -0.06, p);
      model.head.rotation.x = THREE.MathUtils.lerp(0.3, -0.08, p);
      model.leftArm.rotation.set(-0.35 * p, 0, 0.25 + 0.2 * p);
      model.rightArm.rotation.set(-0.35 * p, 0, -0.25 - 0.2 * p);
      break;
    }
    case 'CUTSCENE_SPLIT': {
      const p = Math.min(1, state.deskSplitProgress * 1.4);
      model.torso.rotation.x = -0.1;
      model.leftArm.rotation.set(-1.1, 0, 0.25 + p * 1.35);
      model.rightArm.rotation.set(-1.1, 0, -0.25 - p * 1.35);
      model.leftForearm.rotation.x = -0.25;
      model.rightForearm.rotation.x = -0.25;
      break;
    }
    case 'BOSS_BLOCK': {
      model.torso.rotation.y = 0.2;
      model.rightArm.rotation.set(-1.32, 0.52, 0.4);
      model.rightForearm.rotation.set(-0.65, 0, 0);
      model.leftArm.rotation.set(-0.95, -0.3, 0.2);
      break;
    }
    case 'BOSS_STAGGER': {
      model.torso.rotation.x = -0.4;
      model.rightArm.rotation.set(-0.5, -0.8, -0.5);
      model.leftArm.rotation.set(-0.5, 0.8, 0.5);
      break;
    }
    case 'POSTURE_BROKEN': {
      // 破防單膝跪地等待忍殺！
      model.pelvis.position.y = 0.48;
      model.torso.rotation.x = 0.46;
      model.head.rotation.x = 0.32;
      model.rightLeg.rotation.x = -1.25;
      model.rightShin.rotation.x = 1.65;
      model.leftLeg.rotation.x = -0.75;
      model.leftShin.rotation.x = 1.25;
      model.rightArm.rotation.set(-0.35, -0.45, -0.35);
      break;
    }
    case 'LIGHTNING_STUN': {
      // 二次雷反命中：全身觸電劇烈抽搐！
      model.torso.rotation.x = -0.22 + Math.sin(t * 55) * 0.14;
      model.torso.rotation.y = Math.cos(t * 48) * 0.22;
      model.rightArm.rotation.set(-1.2, -0.8, -0.9 + Math.sin(t * 60) * 0.25);
      model.leftArm.rotation.set(-1.2, 0.8, 0.9 - Math.sin(t * 60) * 0.25);
      break;
    }
    case 'BOSS_ATTACK': {
      if (l.activeMove === 'NONE') break;
      const move = INNER_GENICHIRO_MOVES[l.activeMove];
      const mt = l.moveTimer;

      if (isBowMove) {
        // 弓箭拉滿瞄準姿勢
        model.torso.rotation.y = -0.85;
        model.leftArm.rotation.set(-Math.PI / 2, 0.82, 0);
        model.leftForearm.rotation.set(-0.06, 0, 0);
        model.rightArm.rotation.set(-Math.PI / 2, 0.35, 0);
        model.rightForearm.rotation.set(-1.72, 0, 0);
      } else if (l.activeMove === 'SAKURA_DANCE') {
        // 招牌「櫻舞」三段滯空旋身大斬！
        if (mt < 0.32) {
          model.pelvis.position.y = basePelvisY - 0.18;
          model.torso.rotation.x = 0.28;
          model.rightArm.rotation.set(-Math.PI / 2, -1.35, -0.35);
        } else {
          const spinPhase = (mt - 0.32) / 1.1;
          model.root.rotation.y = l.yaw + spinPhase * Math.PI * 4;
          const tilt = mt < 0.68 ? -0.25 : mt < 1.05 ? 0.28 : -0.44;
          model.rightArm.rotation.set(-Math.PI / 2, -0.35 + Math.sin(mt * 18) * 1.15, tilt);
          model.rightForearm.rotation.set(-0.04, 0, 0);
          model.leftLeg.rotation.x = -0.65;
          model.rightLeg.rotation.x = 0.45;
        }
      } else if (l.activeMove === 'PERILOUS_THRUST') {
        // 危・突刺：低身蓄勢 -> 太刀筆直刺穿！
        const thrustT = mt < 0.5 ? 0 : Math.min(1, (mt - 0.5) / 0.22);
        model.pelvis.position.y = basePelvisY - 0.14;
        model.torso.rotation.x = 0.24;
        model.torso.rotation.y = THREE.MathUtils.lerp(-0.45, 0.45, thrustT);
        model.rightArm.rotation.set(-Math.PI / 2, THREE.MathUtils.lerp(-0.35, 0.05, thrustT), 0);
        model.rightForearm.rotation.set(THREE.MathUtils.lerp(-1.45, 0, thrustT), 0, 0);
      } else if (l.activeMove === 'PERILOUS_SWEEP') {
        // 危・下段橫掃：壓低重心 360 度低空橫掃！
        const swT = mt < 0.5 ? 0 : Math.min(1, (mt - 0.5) / 0.28);
        model.pelvis.position.y = basePelvisY - 0.28;
        model.torso.rotation.x = 0.34;
        model.root.rotation.y = l.yaw - swT * Math.PI * 2;
        model.rightArm.rotation.set(-1.28, THREE.MathUtils.lerp(1.2, -1.35, swT), 0.04);
        model.rightForearm.rotation.set(-0.04, 0, 0);
      } else if (l.activeMove === 'JUMP_SLAM') {
        // 高空舉刀重劈
        const slamT = mt < 0.5 ? 0 : Math.min(1, (mt - 0.5) / 0.18);
        model.rightArm.rotation.set(THREE.MathUtils.lerp(-2.85, -0.75, slamT), 0, 0);
        model.rightForearm.rotation.set(-0.06, 0, 0);
        model.leftArm.rotation.set(THREE.MathUtils.lerp(-2.6, -0.95, slamT), 0, 0);
      } else if (
        l.activeMove === 'LIGHTNING_SLASH' ||
        l.activeMove === 'COUNTER_LIGHTNING'
      ) {
        // 巴流雷電斬 / 反雷的雷反：空中高舉引雷 -> 大弧揮出雷波！
        const strikeAt = move.hits[0]?.time ?? 0.8;
        const releaseT = mt < strikeAt - 0.14 ? 0 : Math.min(1, (mt - (strikeAt - 0.14)) / 0.22);
        model.torso.rotation.y = THREE.MathUtils.lerp(-0.75, 0.85, releaseT);
        model.rightArm.rotation.set(
          -Math.PI / 2,
          THREE.MathUtils.lerp(-1.35, 1.35, releaseT),
          -0.25
        );
        model.rightForearm.rotation.set(-0.04, 0, 0);
        model.leftLeg.rotation.x = -0.6;
        model.rightLeg.rotation.x = -0.3;
      } else {
        // 渡浮舟 / 基礎二連 / 追斬 / 彈反反擊：依據最近一刀精準沿平面揮出！
        const idx = Math.min(l.moveHitIndex, move.hits.length - 1);
        const refHit = move.hits[Math.max(0, idx)];
        const prevTime = idx > 0 ? move.hits[idx - 1].time : 0;
        const span = Math.max(0.18, refHit.time - prevTime);
        const localP = THREE.MathUtils.clamp((mt - prevTime) / span, 0, 1);
        const swingT = localP < 0.55 ? 0 : Math.min(1, (localP - 0.55) / 0.45);
        const dir = refHit.sweepDir ?? 1;
        const tilt = refHit.slashPlaneTilt ?? -0.3;
        model.torso.rotation.x = 0.16;
        model.torso.rotation.y = THREE.MathUtils.lerp(-0.65 * dir, 0.72 * dir, swingT);
        model.rightArm.rotation.set(
          -Math.PI / 2,
          THREE.MathUtils.lerp(-1.28 * dir, 1.28 * dir, swingT),
          tilt
        );
        model.rightForearm.rotation.set(-0.04, 0, 0);
      }
      break;
    }
    case 'COMBAT_READY': {
      const bob = Math.sin(t * 3.8) * 0.025;
      model.pelvis.position.y = basePelvisY - 0.06 + bob;
      model.torso.rotation.y = -0.26;
      model.torso.rotation.x = 0.08;
      model.leftLeg.rotation.x = -0.22;
      model.leftShin.rotation.x = 0.32;
      model.rightLeg.rotation.x = 0.26;
      model.rightShin.rotation.x = 0.2;
      model.rightArm.rotation.set(-0.92, -0.32, -0.2);
      model.rightForearm.rotation.set(-0.52, 0, 0);
      model.leftArm.rotation.set(-0.85, 0.32, 0.18);
      model.leftForearm.rotation.set(-0.78, 0, 0);
      break;
    }
  }
}

// ============================================================================
// 主畫面元件（零提示字極簡隻狼介面）
// ============================================================================
export const Classroom3DScreen: React.FC<Classroom3DScreenProps> = ({
  onBackToTitle,
  muted,
  onToggleMute,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<ClassroomWorldState>(createInitialClassroomState());
  const assetsRef = useRef<ClassroomAssetRegistry | null>(null);
  const sfxRef = useRef<ClassroomSfx>(new ClassroomSfx());
  const pausedRef = useRef<boolean>(false);

  const [paused, setPaused] = useState(false);
  const [hud, setHud] = useState<HudSnapshot>(() => ({
    phase: 'SEATED',
    bossBarReveal: 0,
    perilousAlpha: 0,
    perilousKind: 'none',
    playerHp: CLASSROOM_CONFIG.combat.playerMaxHp,
    playerMaxHp: CLASSROOM_CONFIG.combat.playerMaxHp,
    playerPosture: 0,
    playerMaxPosture: CLASSROOM_CONFIG.combat.playerMaxPosture,
    healBottles: CLASSROOM_CONFIG.combat.playerHealBottles,
    lightningCharged: false,
    lecturerHp: CLASSROOM_CONFIG.combat.phase1LecturerMaxHp,
    lecturerHpTrail: CLASSROOM_CONFIG.combat.phase1LecturerMaxHp,
    lecturerMaxHp: CLASSROOM_CONFIG.combat.phase1LecturerMaxHp,
    lecturerPosture: 0,
    lecturerMaxPosture: CLASSROOM_CONFIG.combat.phase2LecturerMaxPosture,
    lecturerDeathblows: CLASSROOM_CONFIG.combat.phase2Deathblows,
    lecturerMaxDeathblows: CLASSROOM_CONFIG.combat.phase2Deathblows,
    lecturerHpJolt: 0,
    bossDeathblowReady: false,
    overheadPos: { x: 0, y: 0, visible: false },
    lockReticlePos: { x: 0, y: 0, visible: false },
  }));

  useEffect(() => {
    sfxRef.current.muted = muted;
  }, [muted]);

  useEffect(() => {
    pausedRef.current = paused;
    if (paused && document.pointerLockElement) {
      document.exitPointerLock();
    }
  }, [paused]);

  const handleEvents = useCallback((events: ClassroomAudioVfxEvent[]) => {
    const assets = assetsRef.current;
    const sfx = sfxRef.current;
    const state = stateRef.current;

    for (const ev of events) {
      switch (ev.type) {
        case 'STAND_UP':
          sfx.tone(240, 420, 0.14, 'triangle', 0.11);
          break;
        case 'JUMP':
          sfx.tone(220, 380, 0.1, 'sine', 0.08);
          break;
        case 'POOP_THROW':
          sfx.tone(320, 560, 0.12, 'triangle', 0.11);
          break;
        case 'POOP_HIT':
          sfx.playPoopSplat();
          assets?.vfx.spawnBurst(ev.x, ev.y, ev.z, 0x784924, 18, 4.2);
          break;
        case 'PUNCH_SWING':
          sfx.tone(280, 120, 0.09, 'sine', 0.09);
          break;
        case 'PUNCH_HIT':
          sfx.playPunchHit();
          assets?.vfx.spawnBurst(ev.x, ev.y, ev.z, 0xfef08a, 16, 4.4);
          assets?.vfx.spawnBurst(ev.x, ev.y, ev.z, 0xf97316, 8, 3.2);
          break;
        case 'PLAYER_HIT':
          if (ev.isSlap) {
            sfx.playSlapHit();
          } else {
            sfx.tone(145, 58, 0.18, 'sawtooth', 0.18);
            sfx.noiseBurst(0.08, 0.15);
          }
          assets?.vfx.spawnBurst(
            state.player.x,
            state.player.y + 1.35,
            state.player.z,
            0xf87171,
            12,
            3.4
          );
          break;
        case 'PHASE1_KO':
          sfx.tone(220, 58, 0.5, 'triangle', 0.18);
          assets?.vfx.triggerShockwave(state.lecturer.x, state.lecturer.z, 0xfef08a);
          break;
        case 'CUTSCENE_START':
          sfx.tone(165, 72, 0.65, 'sawtooth', 0.12);
          break;
        case 'BOSS_BAR_SHOW':
          sfx.playBossGong();
          assets?.vfx.triggerShockwave(state.lecturer.x, state.lecturer.z, 0xdc2626);
          break;
        case 'DESKS_SPLIT':
          sfx.playDeskSplit();
          assets?.vfx.triggerShockwave(state.lecturer.x, state.lecturer.z, 0xf59e0b);
          for (const d of state.desks) {
            assets?.vfx.spawnBurst(
              d.config.initialPos.x,
              0.65,
              d.config.initialPos.z,
              0xb98b56,
              5,
              5.2
            );
          }
          break;
        case 'DRAW_STICK':
          sfx.playStickHit();
          break;
        case 'STICK_SWING':
          sfx.playStickSwing(ev.comboStep);
          break;
        case 'STICK_HIT':
          sfx.playStickHit();
          assets?.vfx.spawnBurst(ev.x, ev.y, ev.z, 0xfbbf24, 16, 4.2);
          break;
        case 'BOSS_BLOCK':
          sfx.playBlockThud();
          assets?.vfx.spawnBurst(ev.x, ev.y, ev.z, 0xfde68a, 10, 3.2);
          break;
        case 'BOSS_DEFLECT':
          sfx.playDeflectClang(false);
          assets?.vfx.spawnBurst(ev.x, ev.y, ev.z, 0xf97316, 18, 4.8);
          break;
        case 'PLAYER_DEFLECT':
          sfx.playDeflectClang(true);
          assets?.vfx.spawnBurst(ev.x, ev.y, ev.z, 0xfef08a, 22, 5.2);
          assets?.vfx.spawnBurst(ev.x, ev.y, ev.z, 0xf97316, 10, 4.0);
          break;
        case 'PLAYER_BLOCK':
          sfx.playBlockThud();
          assets?.vfx.spawnBurst(ev.x, ev.y, ev.z, 0xe2e8f0, 8, 2.8);
          break;
        case 'GUARD_BREAK':
          sfx.tone(180, 52, 0.35, 'sawtooth', 0.2);
          sfx.noiseBurst(0.14, 0.2);
          break;
        case 'PERILOUS':
          sfx.playPerilousWarning();
          break;
        case 'MIKIRI_COUNTER':
          sfx.playMikiri();
          assets?.vfx.triggerShockwave(ev.x, ev.z, 0xf59e0b);
          assets?.vfx.spawnBurst(ev.x, ev.y, ev.z, 0xfef08a, 22, 5.0);
          break;
        case 'HEAD_STOMP':
          sfx.playPunchHit();
          assets?.vfx.spawnBurst(ev.x, ev.y, ev.z, 0xfde047, 14, 3.8);
          break;
        case 'ARROW_FIRE':
          sfx.tone(680, 290, 0.08, 'triangle', 0.1);
          break;
        case 'LIGHTNING_CAST':
          sfx.playLightning();
          assets?.vfx.spawnBurst(ev.x, ev.y, ev.z, 0x38bdf8, 16, 4.5);
          break;
        case 'LIGHTNING_CATCH':
          sfx.playLightning();
          assets?.vfx.spawnBurst(
            state.player.x,
            state.player.y + 1.4,
            state.player.z,
            0x7dd3fc,
            18,
            4.0
          );
          break;
        case 'LIGHTNING_REVERSE':
          sfx.playLightning();
          assets?.vfx.spawnBurst(ev.x, ev.y, ev.z, 0xfef08a, 20, 5.2);
          break;
        case 'LIGHTNING_COUNTER_BOSS':
          sfx.playLightning();
          assets?.vfx.triggerShockwave(ev.x, ev.z, 0x38bdf8);
          assets?.vfx.spawnBurst(ev.x, ev.y, ev.z, 0x38bdf8, 20, 5.0);
          break;
        case 'LIGHTNING_SHOCK_BOSS':
          sfx.playLightning();
          sfx.playBossGong();
          assets?.vfx.triggerShockwave(ev.x, ev.z, 0xfef08a);
          assets?.vfx.spawnBurst(ev.x, ev.y, ev.z, 0x7dd3fc, 28, 5.5);
          break;
        case 'TOMOE_AWAKEN':
          sfx.playLightning();
          sfx.playBossGong();
          assets?.vfx.triggerShockwave(ev.x, ev.z, 0x38bdf8);
          assets?.vfx.spawnBurst(ev.x, ev.y, ev.z, 0x38bdf8, 30, 5.8);
          break;
        case 'GUARD_RAISE':
          sfx.tone(620, 880, 0.06, 'sine', 0.07);
          break;
        case 'DODGE':
          sfx.tone(300, 170, 0.09, 'sine', 0.08);
          break;
        case 'HEAL_DRINK':
          sfx.playHeal();
          assets?.vfx.spawnBurst(
            state.player.x,
            state.player.y + 1.15,
            state.player.z,
            0x4ade80,
            12,
            2.2
          );
          break;
        case 'DEATHBLOW':
          sfx.playBossGong();
          assets?.vfx.triggerShockwave(ev.x, ev.z, 0xef4444);
          assets?.vfx.spawnBurst(ev.x, ev.y, ev.z, 0xef4444, 28, 5.2);
          break;
        case 'SECRET_SKIP':
          sfx.playBossGong();
          assets?.vfx.triggerShockwave(state.lecturer.x, state.lecturer.z, 0xef4444);
          break;
      }
    }
  }, []);

  const handleReset = useCallback(() => {
    stateRef.current = createInitialClassroomState();
    setPaused(false);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1b2029);

    const camera = new THREE.PerspectiveCamera(
      58,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      45
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.BasicShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const hemiLight = new THREE.HemisphereLight(0xf8faf5, 0x7c857e, 0.95);
    scene.add(hemiLight);

    const windowSun = new THREE.DirectionalLight(0xfff6e5, 1.15);
    windowSun.position.set(-5.5, 4.8, 1.4);
    windowSun.castShadow = true;
    windowSun.shadow.mapSize.set(1024, 1024);
    windowSun.shadow.camera.near = 0.5;
    windowSun.shadow.camera.far = 18;
    windowSun.shadow.camera.left = -6.5;
    windowSun.shadow.camera.right = 6.5;
    windowSun.shadow.camera.top = 6.5;
    windowSun.shadow.camera.bottom = -6.5;
    windowSun.shadow.bias = -0.0015;
    scene.add(windowSun);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.35);
    fillLight.position.set(4.0, 2.8, -3.0);
    scene.add(fillLight);

    const assets = createClassroomAssetRegistry(
      stateRef.current.desks.map((d) => d.config)
    );
    assetsRef.current = assets;
    scene.add(assets.root);

    const keys = new Set<string>();
    const pendingInput = {
      attackPressed: false,
      blockHeld: false,
      blockJustPressed: false,
      throwPoopPressed: false,
      dodgePressed: false,
      jumpPressed: false,
      healPressed: false,
    };

    let camYaw = 0.14;
    let camPitch = 0.18;
    const camPosCurrent = new THREE.Vector3(-0.32, 1.42, 2.25);
    const camLookCurrent = new THREE.Vector3(-0.25, 1.15, -2.5);
    let draggingMouse = false;
    let pointerLocked = false;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        setPaused((prev) => !prev);
        return;
      }
      if (pausedRef.current) return;

      keys.add(e.code);
      if (e.code === 'KeyF') {
        toggleLockOn(stateRef.current);
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        if (stateRef.current.phase !== 'SEATED') {
          e.preventDefault();
          pendingInput.dodgePressed = true;
        }
      } else if (e.code === 'Space') {
        if (stateRef.current.phase !== 'SEATED') {
          e.preventDefault();
          pendingInput.jumpPressed = true;
        }
      } else if (e.code === 'KeyR') {
        pendingInput.healPressed = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.code);
    };

    const onPointerLockChange = () => {
      pointerLocked = document.pointerLockElement === renderer.domElement;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (pausedRef.current) return;
      if (!pointerLocked && !draggingMouse) return;
      const sens = 0.0026;
      camYaw -= e.movementX * sens;
      camPitch = THREE.MathUtils.clamp(camPitch + e.movementY * sens, -0.25, 0.72);
    };

    const onMouseDown = (e: MouseEvent) => {
      if (pausedRef.current) return;
      if (e.target !== renderer.domElement) return;

      if (e.button === 1) {
        e.preventDefault();
        toggleLockOn(stateRef.current);
        return;
      }

      if (!pointerLocked && renderer.domElement.requestPointerLock) {
        renderer.domElement.requestPointerLock();
      }

      const phase = stateRef.current.phase;
      if (e.button === 0) {
        draggingMouse = true;
        if (
          phase === 'PHASE1_SCOLD' ||
          phase === 'PHASE1_FIGHT' ||
          phase === 'PHASE2_COMBAT'
        ) {
          pendingInput.attackPressed = true;
        }
      } else if (e.button === 2) {
        if (phase === 'SEATED' || phase === 'PHASE1_SCOLD' || phase === 'PHASE1_FIGHT') {
          pendingInput.throwPoopPressed = true;
        } else if (phase === 'PHASE2_COMBAT') {
          pendingInput.blockHeld = true;
          pendingInput.blockJustPressed = true;
        }
      }
    };

    const onMouseUp = (e: MouseEvent) => {
      if (e.button === 0) draggingMouse = false;
      if (e.button === 2) pendingInput.blockHeld = false;
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('resize', onResize);
    document.addEventListener('pointerlockchange', onPointerLockChange);
    renderer.domElement.addEventListener('contextmenu', onContextMenu);

    let rafId = 0;
    let lastTime = performance.now();
    let hudSyncAccum = 0;
    const projVec = new THREE.Vector3();
    const lockVec = new THREE.Vector3();
    const C = CLASSROOM_CONFIG;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const rawDt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const state = stateRef.current;

      if (!pausedRef.current) {
        const moveForward =
          (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
          (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
        const moveRight =
          (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
          (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);

        const events = stepClassroomEngine(
          state,
          {
            moveForward,
            moveRight,
            cameraYaw: camYaw,
            attackPressed: pendingInput.attackPressed,
            blockHeld: pendingInput.blockHeld,
            blockJustPressed: pendingInput.blockJustPressed,
            throwPoopPressed: pendingInput.throwPoopPressed,
            dodgePressed: pendingInput.dodgePressed,
            jumpPressed: pendingInput.jumpPressed,
            healPressed: pendingInput.healPressed,
          },
          rawDt
        );
        pendingInput.attackPressed = false;
        pendingInput.blockJustPressed = false;
        pendingInput.throwPoopPressed = false;
        pendingInput.dodgePressed = false;
        pendingInput.jumpPressed = false;
        pendingInput.healPressed = false;

        if (events.length > 0) handleEvents(events);
        assets.vfx.update(rawDt);
      }

      // 第二階段課桌直接碎在教室周圍不擋路
      assets.deskDebris.visible = state.desksShattered;
      for (let i = 0; i < state.desks.length; i++) {
        const modelDesk = assets.desks[i];
        if (!modelDesk) continue;
        modelDesk.group.visible = !state.desksShattered;
      }

      // 同步大便投擲物
      assets.poopProjectile.visible = state.poop.active;
      if (state.poop.active) {
        assets.poopProjectile.position.set(state.poop.x, state.poop.y, state.poop.z);
        assets.poopProjectile.rotation.x += rawDt * 14;
        assets.poopProjectile.rotation.z += rawDt * 11;
      }

      // 同步弓箭與巴流雷電投射物
      assets.projectiles.sync(state.projectiles, state.elapsed);

      // 骨架動作更新
      applyPlayerPose(assets.player, state);
      applyLecturerPose(assets.lecturer, state);

      // 第三人稱相機更新
      const desiredPos = new THREE.Vector3();
      const desiredLook = new THREE.Vector3();

      if (state.phase === 'SEATED') {
        const lookOffsetX = Math.sin(camYaw) * 1.1;
        desiredPos.set(
          state.player.x + 0.56 - lookOffsetX * 0.35,
          1.46 + camPitch * 0.45,
          state.player.z + 1.48
        );
        desiredLook.set(
          state.lecturer.x * 0.65 + state.player.x * 0.35 - lookOffsetX,
          1.28 - camPitch * 0.6,
          state.lecturer.z * 0.72
        );
      } else if (state.phase === 'PHASE2_CUTSCENE') {
        const p = Math.min(1, state.phaseTimer / C.timings.cutsceneTotal);
        if (p < 0.55) {
          desiredPos.set(
            state.lecturer.x + 0.85,
            1.45,
            Math.min(C.depth / 2 - 0.6, state.lecturer.z + 2.85)
          );
          desiredLook.set(state.lecturer.x, state.lecturer.y + 1.25, state.lecturer.z);
        } else {
          desiredPos.set(0, 2.35, 3.65);
          desiredLook.set(state.lecturer.x, 1.15, state.lecturer.z + 0.4);
        }
      } else if (state.lockedOn) {
        const dx = state.lecturer.x - state.player.x;
        const dz = state.lecturer.z - state.player.z;
        const targetCamYaw = Math.atan2(-dx, -dz);
        let diff = targetCamYaw - camYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        camYaw += diff * Math.min(1, rawDt * 8);

        const distBack = 2.7;
        const rightOffset = 0.42;
        desiredPos.set(
          state.player.x + Math.sin(camYaw) * distBack + Math.cos(camYaw) * rightOffset,
          state.player.y + 1.88,
          state.player.z + Math.cos(camYaw) * distBack - Math.sin(camYaw) * rightOffset
        );
        desiredLook.set(
          THREE.MathUtils.lerp(state.player.x, state.lecturer.x, 0.72),
          THREE.MathUtils.lerp(state.player.y + 1.35, state.lecturer.y + 1.2, 0.72),
          THREE.MathUtils.lerp(state.player.z, state.lecturer.z, 0.72)
        );
      } else {
        const dist = 2.7;
        const horiz = Math.cos(camPitch) * dist;
        desiredPos.set(
          state.player.x + Math.sin(camYaw) * horiz,
          state.player.y + 1.48 + Math.sin(camPitch) * dist,
          state.player.z + Math.cos(camYaw) * horiz
        );
        desiredLook.set(
          state.player.x - Math.sin(camYaw) * 1.2,
          state.player.y + 1.36 - camPitch * 0.4,
          state.player.z - Math.cos(camYaw) * 1.2
        );
      }

      desiredPos.x = THREE.MathUtils.clamp(
        desiredPos.x,
        -C.width / 2 + 0.32,
        C.width / 2 - 0.32
      );
      desiredPos.z = THREE.MathUtils.clamp(
        desiredPos.z,
        -C.depth / 2 + 0.32,
        C.depth / 2 - 0.32
      );
      desiredPos.y = THREE.MathUtils.clamp(desiredPos.y, 0.45, C.height - 0.28);

      const camSmooth = Math.min(1, rawDt * 9);
      camPosCurrent.lerp(desiredPos, camSmooth);
      camLookCurrent.lerp(desiredLook, camSmooth);

      camera.position.copy(camPosCurrent);
      if (state.cameraShake > 0.005) {
        const s = state.cameraShake * 0.22;
        camera.position.x += (Math.random() - 0.5) * s;
        camera.position.y += (Math.random() - 0.5) * s;
      }
      camera.lookAt(camLookCurrent);

      renderer.render(scene, camera);

      hudSyncAccum += rawDt;
      if (hudSyncAccum >= 0.024) {
        hudSyncAccum = 0;
        const w = container.clientWidth;
        const h = container.clientHeight;

        projVec.set(
          state.lecturer.x,
          state.lecturer.y + C.characters.lecturerHeight + 0.26,
          state.lecturer.z
        );
        projVec.project(camera);
        const overheadVisible =
          projVec.z < 1 &&
          (state.phase === 'PHASE1_SCOLD' || state.phase === 'PHASE1_FIGHT');

        lockVec.set(state.lecturer.x, state.lecturer.y + 1.05, state.lecturer.z);
        lockVec.project(camera);
        const lockVisible = lockVec.z < 1 && (state.lockedOn || state.lecturer.anim === 'POSTURE_BROKEN');

        setHud({
          phase: state.phase,
          bossBarReveal: state.bossBarReveal,
          perilousAlpha: Math.min(1, state.perilousFlashTimer / 0.35),
          perilousKind: state.perilousKind,
          playerHp: state.player.hp,
          playerMaxHp: state.player.maxHp,
          playerPosture: state.player.posture,
          playerMaxPosture: state.player.maxPosture,
          healBottles: state.player.healBottles,
          lightningCharged: state.player.lightningChargeTimer > 0,
          lecturerHp: state.lecturer.hp,
          lecturerHpTrail: state.lecturer.hpTrail,
          lecturerMaxHp: state.lecturer.maxHp,
          lecturerPosture: state.lecturer.posture,
          lecturerMaxPosture: state.lecturer.maxPosture,
          lecturerDeathblows: state.lecturer.deathblowsLeft,
          lecturerMaxDeathblows: state.lecturer.maxDeathblows,
          lecturerHpJolt: state.lecturer.hpHitJolt,
          bossDeathblowReady: state.lecturer.anim === 'POSTURE_BROKEN',
          overheadPos: {
            x: (projVec.x * 0.5 + 0.5) * w,
            y: (-projVec.y * 0.5 + 0.5) * h,
            visible: overheadVisible,
          },
          lockReticlePos: {
            x: (lockVec.x * 0.5 + 0.5) * w,
            y: (-lockVec.y * 0.5 + 0.5) * h,
            visible: lockVisible,
          },
        });
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      renderer.domElement.removeEventListener('contextmenu', onContextMenu);
      if (document.pointerLockElement === renderer.domElement) {
        document.exitPointerLock();
      }
      assets.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [handleEvents]);

  const showFormalBossBar =
    hud.phase === 'PHASE2_COMBAT' ||
    (hud.phase === 'PHASE2_CUTSCENE' && hud.bossBarReveal > 0.01);

  const isBossCombat = hud.phase === 'PHASE2_COMBAT';
  const joltOffsetX =
    hud.lecturerHpJolt > 0.05
      ? Math.sin(hud.lecturerHpJolt * 28) * 5 * hud.lecturerHpJolt
      : 0;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#111520] select-none">
      {/* Three.js 3D Viewport */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* 空中接雷成功：邊緣青藍電光提示（無字） */}
      {hud.lightningCharged && (
        <div
          className="pointer-events-none fixed inset-0 z-20"
          style={{
            boxShadow: 'inset 0 0 85px rgba(56, 189, 248, 0.72)',
          }}
        />
      )}

      {/* 過場純黑邊 */}
      {hud.phase === 'PHASE2_CUTSCENE' && (
        <>
          <div className="pointer-events-none fixed top-0 left-0 right-0 h-14 bg-black/85 z-20" />
          <div className="pointer-events-none fixed bottom-0 left-0 right-0 h-14 bg-black/85 z-20" />
        </>
      )}

      {/* 左上角純圖示控制 */}
      <div className="fixed top-4 left-4 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label="暫停"
          className="w-9 h-9 rounded-lg bg-slate-950/65 hover:bg-slate-900 text-slate-200 border border-slate-700/70 flex items-center justify-center cursor-pointer"
        >
          <Pause className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          aria-label="靜音切換"
          className="w-9 h-9 rounded-lg bg-slate-950/65 hover:bg-slate-900 text-slate-200 border border-slate-700/70 flex items-center justify-center cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      {/* 隻狼鎖定白點 ／ 破防紅點忍殺標記 */}
      {hud.lockReticlePos.visible && (
        <div
          className="pointer-events-none fixed z-20 -translate-x-1/2 -translate-y-1/2"
          style={{ left: hud.lockReticlePos.x, top: hud.lockReticlePos.y }}
        >
          {hud.bossDeathblowReady ? (
            <div className="w-9 h-9 rounded-full bg-rose-600/90 border-2 border-rose-100 shadow-[0_0_24px_rgba(244,63,94,1)] animate-ping" />
          ) : (
            <div className="w-3 h-3 rotate-45 border-2 border-white bg-white/85 shadow-[0_0_10px_rgba(255,255,255,0.9)]" />
          )}
        </div>
      )}

      {/* 隻狼經典紅字「危」 */}
      {hud.perilousAlpha > 0.02 && (
        <div
          className="pointer-events-none fixed top-[28%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-30"
          style={{
            opacity: hud.perilousAlpha,
            transform: `translate(-50%, -50%) scale(${0.85 + hud.perilousAlpha * 0.25})`,
          }}
        >
          <span
            className="text-7xl sm:text-8xl font-black text-red-600 drop-shadow-[0_0_24px_rgba(239,68,68,0.95)]"
            style={{ fontFamily: 'serif' }}
          >
            危
          </span>
        </div>
      )}

      {/* 第一階段：講師頭頂懸浮血條 */}
      {hud.overheadPos.visible && (
        <div
          className="pointer-events-none fixed z-20 -translate-x-1/2 -translate-y-full"
          style={{
            left: hud.overheadPos.x + joltOffsetX,
            top: hud.overheadPos.y,
          }}
        >
          <div className="w-40 bg-slate-950/90 p-1 rounded border border-slate-600/90 shadow-xl">
            <div className="relative h-2.5 w-full bg-slate-900 overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-amber-200/90"
                style={{
                  width: `${Math.max(0, (hud.lecturerHpTrail / hud.lecturerMaxHp) * 100)}%`,
                }}
              />
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-red-700 to-rose-500"
                style={{
                  width: `${Math.max(0, (hud.lecturerHp / hud.lecturerMaxHp) * 100)}%`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* 第二階段：正規大型隻狼 Boss 名牌、3 顆忍殺珠、血條與軀幹值 */}
      {showFormalBossBar && (
        <div
          className="pointer-events-none fixed top-14 left-1/2 -translate-x-1/2 z-30 w-[min(92vw,540px)] flex flex-col items-center gap-1.5"
          style={{
            opacity: hud.bossBarReveal,
            transform: `translate(calc(-50% + ${joltOffsetX}px), ${(1 - hud.bossBarReveal) * -10}px)`,
          }}
        >
          <div className="w-full flex items-center gap-2.5 px-1">
            <div className="flex items-center gap-1.5">
              {Array.from({ length: hud.lecturerMaxDeathblows }).map((_, idx) => {
                const active = idx < hud.lecturerDeathblows;
                return (
                  <span
                    key={idx}
                    className={`w-3.5 h-3.5 rounded-full border ${
                      active
                        ? 'bg-rose-600 border-rose-200 shadow-[0_0_8px_rgba(244,63,94,0.9)]'
                        : 'bg-slate-900/80 border-slate-600'
                    }`}
                  />
                );
              })}
            </div>
            <h2
              className="text-xl sm:text-2xl font-black tracking-widest text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {CLASSROOM_CONFIG.characters.lecturerName}
            </h2>
          </div>

          <div className="w-full h-3.5 bg-slate-950/90 border border-amber-200/50 p-0.5 shadow-xl">
            <div className="relative h-full w-full overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-amber-100/85"
                style={{
                  width: `${
                    Math.max(0, (hud.lecturerHpTrail / hud.lecturerMaxHp) * 100) *
                    hud.bossBarReveal
                  }%`,
                }}
              />
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-red-800 via-rose-600 to-rose-500"
                style={{
                  width: `${
                    Math.max(0, (hud.lecturerHp / hud.lecturerMaxHp) * 100) *
                    hud.bossBarReveal
                  }%`,
                }}
              />
            </div>
          </div>

          {/* Boss 軀幹值 */}
          <div className="w-4/5 h-2 bg-slate-950/85 border border-amber-400/40 relative overflow-hidden">
            <div
              className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500"
              style={{
                width: `${Math.min(
                  100,
                  (hud.lecturerPosture / hud.lecturerMaxPosture) * 100
                )}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* 玩家極簡 HUD：一階段僅血條；二階段 Boss 戰血條 + 軀幹值 + 血瓶 */}
      {(hud.phase === 'PHASE1_FIGHT' ||
        hud.phase === 'PHASE1_SCOLD' ||
        hud.phase === 'PHASE1_DEFEATED' ||
        isBossCombat) && (
        <div className="pointer-events-none fixed bottom-5 left-5 right-5 z-20 flex items-end justify-between gap-4">
          <div className="w-56 sm:w-64 space-y-1.5">
            <div className="h-2.5 w-full bg-slate-950/85 border border-slate-600/80 p-0.5 shadow-lg">
              <div
                className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-100"
                style={{ width: `${(hud.playerHp / hud.playerMaxHp) * 100}%` }}
              />
            </div>

            {isBossCombat && (
              <div className="h-2 w-full bg-slate-950/85 border border-amber-400/40 relative overflow-hidden">
                <div
                  className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500"
                  style={{
                    width: `${(hud.playerPosture / hud.playerMaxPosture) * 100}%`,
                  }}
                />
              </div>
            )}
          </div>

          {isBossCombat && (
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-950/85 border border-emerald-500/50 shadow-lg">
              <FlaskConical
                className={`w-5 h-5 ${
                  hud.healBottles > 0 ? 'text-emerald-400' : 'text-slate-600'
                }`}
              />
              <span className="text-lg font-black font-mono text-white leading-none">
                {hud.healBottles}
              </span>
            </div>
          )}
        </div>
      )}

      {/* 極簡暫停／勝負選單 */}
      {(paused || hud.phase === 'VICTORY' || hud.phase === 'DEFEAT') && (
        <div className="fixed inset-0 z-40 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xs rounded-2xl bg-[#181D2B] border border-slate-700 p-6 shadow-2xl space-y-4 text-center">
            <h3
              className="text-3xl font-black text-white tracking-widest"
              style={{ fontFamily: 'serif' }}
            >
              {hud.phase === 'VICTORY'
                ? '忍殺'
                : hud.phase === 'DEFEAT'
                  ? '死'
                  : '暫停'}
            </h3>
            <div className="flex flex-col gap-2.5">
              {paused && hud.phase !== 'VICTORY' && hud.phase !== 'DEFEAT' && (
                <button
                  type="button"
                  onClick={() => setPaused(false)}
                  className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm cursor-pointer"
                >
                  繼續
                </button>
              )}
              <button
                type="button"
                onClick={handleReset}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-sm border border-slate-700 cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>重來</span>
              </button>
              <button
                type="button"
                onClick={onBackToTitle}
                className="w-full py-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/70 text-sm cursor-pointer"
              >
                返回主畫面
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
