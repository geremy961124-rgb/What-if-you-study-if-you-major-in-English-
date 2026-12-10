import { useCallback, useEffect, useState } from 'react';
import { EventCard } from '@/components/game/EventCard';
import { HudBar } from '@/components/game/HudBar';
import { QuizCard } from '@/components/game/QuizCard';
import { CourseGuideModal } from '@/components/modals/CourseGuideModal';
import { PauseModal } from '@/components/modals/PauseModal';
import { EndScreen } from '@/components/screens/EndScreen';
import { PracticeArena } from '@/components/screens/PracticeArena';
import { TitleScreen } from '@/components/screens/TitleScreen';
import { Classroom3DScreen } from '@/components/classroom3d/Classroom3DScreen';
import { useGameSession } from '@/hooks/useGameSession';
import { GamePhase } from '@/types/game';
import { sound } from '@/utils/sound';

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [muted, setMuted] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  const handleStartPlaying = useCallback(() => setPhase('PLAYING'), []);
  const handleGameOver = useCallback(() => setPhase('GAME_OVER'), []);

  const session = useGameSession({
    onStartPlaying: handleStartPlaying,
    onGameOver: handleGameOver,
  });

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      sound.setMuted(next);
      return next;
    });
  }, []);

  const handlePracticeSound = useCallback((type: 'success' | 'fail' | 'flip') => {
    if (type === 'success') sound.playSuccess();
    else if (type === 'fail') sound.playFail();
    else sound.playCardFlip();
  }, []);

  // Global Esc shortcut for Pause / Resume / Close modal
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (guideOpen) {
        setGuideOpen(false);
        return;
      }
      if (phase === 'PLAYING') {
        setPhase('PAUSED');
      } else if (phase === 'PAUSED') {
        setPhase('PLAYING');
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [phase, guideOpen]);

  return (
    <div className="min-h-screen w-full bg-[#111520] text-slate-100">
      {phase === 'TITLE_MENU' && (
        <TitleScreen
          onStartSurvival={session.startNewSemester}
          onStartPractice={() => {
            sound.playSelect();
            setPhase('PRACTICE');
          }}
          onStartClassroom3D={() => {
            sound.playSelect();
            setPhase('CLASSROOM_3D');
          }}
          onOpenGuide={() => {
            sound.playSelect();
            setGuideOpen(true);
          }}
          muted={muted}
          onToggleMute={toggleMute}
          disabled={guideOpen}
        />
      )}

      {(phase === 'PLAYING' || phase === 'PAUSED') && (
        <div className="min-h-screen w-full flex flex-col justify-between bg-[#111520]">
          {/* Atmospheric desk glow */}
          <div
            className="pointer-events-none fixed inset-0 opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 45%, rgba(245, 158, 11, 0.15), transparent 60%)',
            }}
          />

          <div className="relative z-10">
            <HudBar
              week={session.week}
              maxWeeks={session.maxWeeks}
              stats={session.stats}
              lastDelta={session.lastDelta}
              muted={muted}
              onToggleMute={toggleMute}
              onPause={() => setPhase('PAUSED')}
            />
          </div>

          <main className="relative z-10 flex-1 flex flex-col items-center justify-center py-6">
            {session.currentEvent && (
              <EventCard
                event={session.currentEvent}
                stats={session.stats}
                onChoose={session.handleChooseOption}
                onAdvance={session.advanceTurn}
                selectedOutcome={session.selectedOutcome}
                disabled={phase === 'PAUSED' || guideOpen}
              />
            )}

            {session.currentQuiz && (
              <QuizCard
                quiz={session.currentQuiz}
                modeLabel={`第 ${session.week} 週 · 教授突襲小考`}
                onAnswer={session.handleQuizAnswer}
                onContinue={session.advanceTurn}
                continueLabel={
                  session.week >= session.maxWeeks ? '查看學期成績單' : '進入下一週'
                }
                disabled={phase === 'PAUSED' || guideOpen}
              />
            )}
          </main>

          <footer className="relative z-10 pb-4 px-4 text-center text-xs text-slate-500">
            按 1 · 2 · 3 快速選擇　·　Enter / Space 前進下一週　·　Esc 暫停或查閱課程圖鑑
          </footer>

          <PauseModal
            open={phase === 'PAUSED'}
            week={session.week}
            onResume={() => setPhase('PLAYING')}
            onRestart={session.startNewSemester}
            onOpenGuide={() => setGuideOpen(true)}
            onQuitToTitle={() => setPhase('TITLE_MENU')}
          />
        </div>
      )}

      {phase === 'PRACTICE' && (
        <PracticeArena
          onBackToTitle={() => setPhase('TITLE_MENU')}
          muted={muted}
          onToggleMute={toggleMute}
          onPlaySound={handlePracticeSound}
        />
      )}

      {phase === 'CLASSROOM_3D' && (
        <Classroom3DScreen
          onBackToTitle={() => setPhase('TITLE_MENU')}
          muted={muted}
          onToggleMute={toggleMute}
        />
      )}

      {phase === 'GAME_OVER' && session.ending && (
        <EndScreen
          ending={session.ending}
          weekReached={Math.min(session.week, session.maxWeeks)}
          stats={session.stats}
          traits={session.traits}
          quizzesCorrect={session.quizzesCorrect}
          quizzesTotal={session.quizzesTotal}
          onRestart={session.startNewSemester}
          onBackToTitle={() => setPhase('TITLE_MENU')}
          onOpenGuide={() => setGuideOpen(true)}
        />
      )}

      <CourseGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}
