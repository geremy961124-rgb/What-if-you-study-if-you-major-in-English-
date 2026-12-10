import { STAT_MAX, STAT_MIN } from '@/constants/game';
import { CharacterMood, PlayerStats, StatDelta } from '@/types/game';

export function clampStat(val: number): number {
  return Math.max(STAT_MIN, Math.min(STAT_MAX, val));
}

export function applyDelta(stats: PlayerStats, delta: StatDelta): PlayerStats {
  return {
    gpa: clampStat(stats.gpa + (delta.gpa ?? 0)),
    sanity: clampStat(stats.sanity + (delta.sanity ?? 0)),
    stamina: clampStat(stats.stamina + (delta.stamina ?? 0)),
    social: clampStat(stats.social + (delta.social ?? 0)),
  };
}

export function isAnyStatDepleted(stats: PlayerStats): boolean {
  return (
    stats.gpa <= STAT_MIN ||
    stats.sanity <= STAT_MIN ||
    stats.stamina <= STAT_MIN ||
    stats.social <= STAT_MIN
  );
}

export function getPlayerMood(stats: PlayerStats): CharacterMood {
  if (stats.sanity < 30 || stats.stamina < 30) {
    return 'stressed';
  }
  if (stats.gpa >= 75 && stats.sanity >= 65) {
    return 'happy';
  }
  return 'normal';
}
