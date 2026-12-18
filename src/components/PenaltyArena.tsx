import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, Pause, Play, RotateCcw, Sparkles, X } from 'lucide-react';
import {
  CLUB_BALLS,
  CLUB_KITS,
  DIFFICULTY_META,
  STADIUM_OPTIONS,
  type ClubState,
} from '../data/clubData';
import { SoccerBallEmblem } from './ChibiPlayer';
import { soundEngine } from '../utils/sound';

type ArenaPhase = 'PLAYING' | 'PAUSED' | 'GAME_OVER';
type ShotPhase = 'AIM' | 'FLYING' | 'RESULT';
type GoalOutcome = 'top_corner' | 'goal' | 'saved';

const CONFETTI_COLORS = ['#1CE5A0', '#FFD84D', '#FFFFFF', '#FF6B4A', '#FF5AA2'];
const TOP_BIN_BONUS_GP = 3000;
const MATCH_GOAL_GP = 2500;
const TRAINING_GOAL_GP = 1000;

function isTopCornerShot(x: number, y: number): boolean {
  return y <= 38 && (x <= 28 || x >= 72);
}

export function PenaltyArena({
  state,
  isTraining = false,
  isDailyKick = false,
  onReward,
  onExitMenu,
}: {
  state: ClubState;
  isTraining?: boolean;
  isDailyKick?: boolean;
  onReward: (
    gpEarned: number,
    won: boolean,
    goalsScored: number,
    topCornersScored: number,
    isMatchEnd: boolean
  ) => void;
  onExitMenu: () => void;
}) {
  const kit = CLUB_KITS.find((k) => k.id === state.kitId) ?? CLUB_KITS[0];
  const stadium = STADIUM_OPTIONS.find((s) => s.id === state.stadiumId) ?? STADIUM_OPTIONS[0];
  const ball = CLUB_BALLS.find((b) => b.id === state.ballId) ?? CLUB_BALLS[0];
  const diff = DIFFICULTY_META[state.difficulty];
  const totalShots = isTraining ? 99 : isDailyKick ? 1 : 5;

  const [arenaPhase, setArenaPhase] = useState<ArenaPhase>('PLAYING');
  const [shotPhase, setShotPhase] = useState<ShotPhase>('AIM');
  const [aimX, setAimX] = useState(82);
  const [aimY, setAimY] = useState(26);
  const [keeperX, setKeeperX] = useState(50);
  const [keeperY, setKeeperY] = useState(66);
  const [ballTarget, setBallTarget] = useState<{ x: number; y: number } | null>(null);
  const [lastOutcome, setLastOutcome] = useState<GoalOutcome | null>(null);
  const [history, setHistory] = useState<{ scored: boolean; topCorner?: boolean }[]>([]);
  const [gpEarned, setGpEarned] = useState(0);
  const [topCornersHit, setTopCornersHit] = useState(0);
  const [fxSeed, setFxSeed] = useState(0);
  const [shakeClass, setShakeClass] = useState('');

  const timersRef = useRef<number[]>([]);
  const goalBoxRef = useRef<HTMLDivElement | null>(null);

  const goalsScored = history.filter((h) => h.scored).length;
  const savedCount = history.length - goalsScored;
  const hasWon = isDailyKick ? goalsScored >= 1 : goalsScored >= 3;
  const hoveringTopCorner = shotPhase === 'AIM' && isTopCornerShot(aimX, aimY);

  // Precomputed deterministic confetti arrays per burst seed
  const rainPieces = useMemo(
    () =>
      Array.from({ length: 38 }).map((_, i) => ({
        left: 4 + ((i * 2.6 + fxSeed * 7) % 92),
        drift: (i % 2 === 0 ? 1 : -1) * (20 + (i % 5) * 15),
        delay: (i % 7) * 40,
        color: CONFETTI_COLORS[(i + fxSeed) % CONFETTI_COLORS.length],
        round: i % 3 === 0,
        wide: i % 4 === 0,
      })),
    [fxSeed]
  );

  const cannonPieces = useMemo(
    () =>
      Array.from({ length: 32 }).map((_, i) => {
        const fromLeft = i < 16;
        const localIdx = i % 16;
        const tx = (fromLeft ? 1 : -1) * (95 + localIdx * 24);
        const ty = -(130 + (localIdx % 5) * 44);
        return {
          fromLeft,
          tx,
          ty,
          delay: (localIdx % 4) * 32,
          color: CONFETTI_COLORS[(i + fxSeed) % CONFETTI_COLORS.length],
          round: i % 3 === 1,
        };
      }),
    [fxSeed]
  );

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const resetMatch = useCallback(() => {
    clearTimers();
    soundEngine.playWhistle();
    setArenaPhase('PLAYING');
    setShotPhase('AIM');
    setHistory([]);
    setGpEarned(0);
    setTopCornersHit(0);
    setBallTarget(null);
    setLastOutcome(null);
    setShakeClass('');
    setKeeperX(50);
    setKeeperY(66);
  }, [clearTimers]);

  const takeShot = useCallback(
    (tx: number, ty: number) => {
      if (arenaPhase !== 'PLAYING' || shotPhase !== 'AIM') return;
      clearTimers();

      const cx = Math.max(8, Math.min(92, tx));
      const cy = Math.max(14, Math.min(82, ty));
      const topCorner = isTopCornerShot(cx, cy);

      soundEngine.playKick();
      setShotPhase('FLYING');
      setBallTarget({ x: cx, y: cy });
      setShakeClass('');

      // Top corners are significantly harder for the goalkeeper to reach
      const cornerBonus = topCorner ? 0.22 : Math.abs(cx - 50) > 26 ? 0.1 : 0;
      const effectiveSaveChance = isDailyKick
        ? Math.max(0.06, diff.saveChance - 0.15 - cornerBonus)
        : Math.max(0.08, diff.saveChance - cornerBonus);
      const willSave = Math.random() < effectiveSaveChance;

      if (willSave) {
        setKeeperX(cx);
        setKeeperY(Math.max(32, cy));
      } else {
        const goRight = cx < 50 ? true : cx > 50 ? false : Math.random() > 0.5;
        setKeeperX(goRight ? 74 + Math.random() * 12 : 14 + Math.random() * 12);
        setKeeperY(48 + Math.random() * 22);
      }

      const t1 = window.setTimeout(() => {
        const scored = !willSave;
        const outcome: GoalOutcome = scored ? (topCorner ? 'top_corner' : 'goal') : 'saved';
        const shotGp = scored
          ? (isTraining ? TRAINING_GOAL_GP : MATCH_GOAL_GP) + (topCorner ? TOP_BIN_BONUS_GP : 0)
          : 0;
        const nextHistory = [...history, { scored, topCorner: scored && topCorner }];

        setShotPhase('RESULT');
        setLastOutcome(outcome);
        setHistory(nextHistory);

        if (scored) {
          setGpEarned((g) => g + shotGp);
          setFxSeed((s) => s + 1);
          if (topCorner) {
            setTopCornersHit((n) => n + 1);
            soundEngine.playTopCorner();
            setShakeClass('animate-shake-heavy');
          } else {
            soundEngine.playGoal();
            setShakeClass('animate-shake-light');
          }
        } else {
          soundEngine.playSave();
        }

        const t2 = window.setTimeout(() => {
          setShakeClass('');
          if (!isTraining && nextHistory.length >= totalShots) {
            const finalGoals = nextHistory.filter((h) => h.scored).length;
            const finalTopCorners = nextHistory.filter((h) => h.topCorner).length;
            const bonusTop = finalTopCorners * TOP_BIN_BONUS_GP;
            const won = isDailyKick ? finalGoals >= 1 : finalGoals >= 3;
            const totalReward = isDailyKick
              ? finalGoals * MATCH_GOAL_GP + bonusTop + (won ? 5000 : 1500)
              : finalGoals * MATCH_GOAL_GP + bonusTop + (won ? diff.gpBonus + stadium.bonusGp : stadium.bonusGp);
            setGpEarned(totalReward);
            onReward(totalReward, won, finalGoals, finalTopCorners, !isDailyKick);
            soundEngine.playWhistle();
            setArenaPhase('GAME_OVER');
          } else {
            if (isTraining && scored) {
              onReward(shotGp, false, 1, topCorner ? 1 : 0, false);
            }
            setShotPhase('AIM');
            setBallTarget(null);
            setLastOutcome(null);
            setKeeperX(50);
            setKeeperY(66);
          }
        }, topCorner && scored ? 1600 : 1120);
        timersRef.current.push(t2);
      }, 390);
      timersRef.current.push(t1);
    },
    [
      arenaPhase,
      clearTimers,
      diff.gpBonus,
      diff.saveChance,
      history,
      isDailyKick,
      isTraining,
      onReward,
      shotPhase,
      stadium.bonusGp,
      totalShots,
    ]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setArenaPhase((p) => (p === 'PLAYING' ? 'PAUSED' : p === 'PAUSED' ? 'PLAYING' : p));
        return;
      }
      if (arenaPhase !== 'PLAYING' || shotPhase !== 'AIM') return;
      if (e.key === 'ArrowLeft') setAimX((x) => Math.max(10, x - 7));
      else if (e.key === 'ArrowRight') setAimX((x) => Math.min(90, x + 7));
      else if (e.key === 'ArrowUp') setAimY((y) => Math.max(16, y - 8));
      else if (e.key === 'ArrowDown') setAimY((y) => Math.min(80, y + 8));
      else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        takeShot(aimX, aimY);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [aimX, aimY, arenaPhase, shotPhase, takeShot]);

  const handleGoalMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shotPhase !== 'AIM' || !goalBoxRef.current) return;
    const rect = goalBoxRef.current.getBoundingClientRect();
    setAimX(Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100)));
    setAimY(Math.max(14, Math.min(82, ((e.clientY - rect.top) / rect.height) * 100)));
  };

  const handleGoalDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shotPhase !== 'AIM' || !goalBoxRef.current) return;
    const rect = goalBoxRef.current.getBoundingClientRect();
    takeShot(
      ((e.clientX - rect.left) / rect.width) * 100,
      ((e.clientY - rect.top) / rect.height) * 100
    );
  };

  const modeLabel = isTraining ? 'Training' : isDailyKick ? 'Daily Kick' : diff.label;

  return (
    <div
      key={shakeClass ? `shake-${fxSeed}` : 'steady'}
      className={`w-full max-w-5xl mx-auto space-y-3 ${shakeClass}`}
    >
      {/* Top Broadcast Controls Strip */}
      <div className="ef-glass-panel rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onExitMenu();
            }}
            className="ef-btn-ghost px-3 py-1.5 rounded-full font-display font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <span className="text-xs font-display font-bold tracking-wider uppercase text-[#1CE5A0]">
            {modeLabel}
          </span>
          {topCornersHit > 0 && (
            <span className="text-xs font-display font-bold text-[#FFD84D] hidden sm:inline">
              · {topCornersHit} Top Bin
            </span>
          )}
        </div>

        {!isTraining && (
          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalShots }).map((_, i) => {
              const r = history[i];
              return (
                <div
                  key={i}
                  title={r?.topCorner ? 'Top Bin Goal' : r?.scored ? 'Goal' : r ? 'Saved' : 'Upcoming'}
                  className={`w-6 h-6 rounded-lg border flex items-center justify-center ${
                    !r
                      ? 'bg-white/5 border-white/20'
                      : r.topCorner
                        ? 'bg-[#FFD84D] border-[#FFEFC0] text-[#1B0E02]'
                        : r.scored
                          ? 'bg-[#1CE5A0] border-[#9FFFE0] text-[#041D1A]'
                          : 'bg-[#FF5AA2] border-pink-200 text-white'
                  }`}
                >
                  {r?.topCorner ? (
                    <Sparkles className="w-3.5 h-3.5" />
                  ) : r?.scored ? (
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  ) : r ? (
                    <X className="w-3.5 h-3.5 stroke-[3]" />
                  ) : null}
                </div>
              );
            })}
          </div>
        )}

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-black/35 border border-[#FFD84D]/45 font-display font-bold text-xs text-[#FFD84D] tabular-nums whitespace-nowrap">
            +{gpEarned.toLocaleString()} GP
          </span>
          <button
            type="button"
            aria-label="Pause"
            onClick={() => setArenaPhase('PAUSED')}
            className="ef-btn-ghost p-2 rounded-full cursor-pointer"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Penalty Pitch Stage */}
      <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-[#FFD84D]/35 shadow-[0_24px_60px_rgba(0,0,0,0.65)] h-[340px] sm:h-[460px] select-none bg-[#0C0617]">
        {/* Stadium Photo Backdrop */}
        <img
          src={stadium.image}
          alt={stadium.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#180D2C]/82 via-[#25103B]/28 to-[#0C0617]/90" />

        {/* Striped Championship Grass */}
        <div
          className="absolute inset-x-0 bottom-0 h-[44%]"
          style={{
            background:
              'repeating-linear-gradient(90deg, rgba(22,126,68,0.92) 0px, rgba(22,126,68,0.92) 56px, rgba(16,96,52,0.92) 56px, rgba(16,96,52,0.92) 112px)',
            borderTop: '3px solid rgba(255,255,255,0.9)',
          }}
        />
        <div className="absolute left-1/2 bottom-[16%] -translate-x-1/2 w-5 h-2 rounded-full bg-white/90" />

        {/* Top-Corner Flash Wash */}
        {lastOutcome === 'top_corner' && (
          <div
            key={`flash-${fxSeed}`}
            className="animate-flash-wash absolute inset-0 bg-gradient-to-tr from-[#1CE5A0]/55 via-white/35 to-[#FFD84D]/55 pointer-events-none z-20"
          />
        )}

        {/* Interactive Goal Frame */}
        <div
          ref={goalBoxRef}
          onPointerMove={handleGoalMove}
          onPointerDown={handleGoalDown}
          className={`absolute left-1/2 top-[17%] -translate-x-1/2 w-[84%] sm:w-[72%] max-w-[620px] h-[48%] cursor-crosshair z-10 ${
            lastOutcome === 'top_corner' || lastOutcome === 'goal' ? 'animate-net-ripple' : ''
          }`}
        >
          {/* Net & Posts */}
          <div
            className="absolute inset-0 rounded-t-xl border-[9px] border-b-0 border-white shadow-[0_0_32px_rgba(28,229,160,0.24)]"
            style={{
              backgroundColor: 'rgba(12, 6, 23, 0.46)',
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.34) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.34) 1px, transparent 1px)',
              backgroundSize: '26px 26px',
            }}
          />

          {/* Top-Corner Bonus Target Hints */}
          {shotPhase === 'AIM' && (
            <>
              <div
                className={`absolute top-2 left-2 w-[22%] h-[32%] rounded-md border-2 border-dashed flex flex-col items-center justify-center pointer-events-none transition-colors ${
                  aimX <= 28 && aimY <= 38
                    ? 'border-[#FFD84D] bg-[#FFD84D]/25 shadow-[0_0_16px_rgba(255,216,77,0.45)]'
                    : 'border-white/30 bg-white/5'
                }`}
              >
                <span className="font-display font-extrabold text-[9px] sm:text-[10px] tracking-wider text-white/90">
                  TOP BIN
                </span>
                <span className="font-display font-bold text-[10px] sm:text-xs text-[#FFD84D]">
                  +3,000
                </span>
              </div>
              <div
                className={`absolute top-2 right-2 w-[22%] h-[32%] rounded-md border-2 border-dashed flex flex-col items-center justify-center pointer-events-none transition-colors ${
                  aimX >= 72 && aimY <= 38
                    ? 'border-[#FFD84D] bg-[#FFD84D]/25 shadow-[0_0_16px_rgba(255,216,77,0.45)]'
                    : 'border-white/30 bg-white/5'
                }`}
              >
                <span className="font-display font-extrabold text-[9px] sm:text-[10px] tracking-wider text-white/90">
                  TOP BIN
                </span>
                <span className="font-display font-bold text-[10px] sm:text-xs text-[#FFD84D]">
                  +3,000
                </span>
              </div>
            </>
          )}

          {/* Goalkeeper */}
          <div
            className="absolute w-12 h-16 sm:w-20 sm:h-24 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            style={{
              left: `${keeperX}%`,
              top: `${keeperY}%`,
              transition:
                shotPhase === 'FLYING'
                  ? `left ${diff.keeperSpeed}ms cubic-bezier(0.16, 1, 0.3, 1), top ${diff.keeperSpeed}ms cubic-bezier(0.16, 1, 0.3, 1), transform ${diff.keeperSpeed}ms ease`
                  : 'left 240ms ease, top 240ms ease, transform 240ms ease',
              transform: `translate(-50%, -50%) rotate(${
                shotPhase !== 'AIM' ? (keeperX > 54 ? 46 : keeperX < 46 ? -46 : 0) : 0
              }deg)`,
            }}
          >
            <svg viewBox="0 0 80 96" className="w-full h-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.55)]">
              <path d="M12 40L2 24M68 40L78 24" stroke="#FF6B4A" strokeWidth="9" strokeLinecap="round" />
              <circle cx="4" cy="22" r="7" fill="#FFD84D" stroke="#0C0617" strokeWidth="3" />
              <circle cx="76" cy="22" r="7" fill="#FFD84D" stroke="#0C0617" strokeWidth="3" />
              <rect x="26" y="62" width="10" height="24" rx="5" fill="#160D26" stroke="#0C0617" strokeWidth="3" />
              <rect x="44" y="62" width="10" height="24" rx="5" fill="#160D26" stroke="#0C0617" strokeWidth="3" />
              <rect x="20" y="32" width="40" height="34" rx="10" fill="#FF6B4A" stroke="#0C0617" strokeWidth="3.5" />
              <text x="40" y="55" textAnchor="middle" fill="#FFFFFF" fontFamily="Changa, sans-serif" fontSize="18" fontWeight="800">
                1
              </text>
              <circle cx="40" cy="18" r="14" fill="#FDE68A" stroke="#0C0617" strokeWidth="3.5" />
              <path d="M27 14C28 6 52 6 53 14" fill="#0C0617" />
              <circle cx="35" cy="19" r="2.2" fill="#0C0617" />
              <circle cx="45" cy="19" r="2.2" fill="#0C0617" />
            </svg>
          </div>

          {/* Aiming Target Reticle */}
          {state.showAimGuide && shotPhase === 'AIM' && (
            <div
              className="animate-pulse-target absolute w-9 h-9 sm:w-12 sm:h-12 pointer-events-none"
              style={{ left: `${aimX}%`, top: `${aimY}%` }}
            >
              <div
                className={`w-full h-full rounded-full border-[3px] flex items-center justify-center transition-colors ${
                  hoveringTopCorner
                    ? 'border-[#FFD84D] bg-[#FFD84D]/25 shadow-[0_0_22px_rgba(255,216,77,0.8)]'
                    : 'border-[#1CE5A0] bg-[#1CE5A0]/18 shadow-[0_0_16px_rgba(28,229,160,0.65)]'
                }`}
              >
                <div
                  className={`w-2.5 h-2.5 rounded-full ${
                    hoveringTopCorner ? 'bg-[#FFD84D]' : 'bg-[#1CE5A0]'
                  }`}
                />
              </div>
            </div>
          )}

          {/* Impact Shockwave Rings on Goal */}
          {ballTarget && (lastOutcome === 'goal' || lastOutcome === 'top_corner') && (
            <>
              <div
                key={`wave1-${fxSeed}`}
                className={`animate-shockwave absolute w-14 h-14 rounded-full border-4 pointer-events-none ${
                  lastOutcome === 'top_corner' ? 'border-[#FFD84D]' : 'border-[#1CE5A0]'
                }`}
                style={{ left: `${ballTarget.x}%`, top: `${ballTarget.y}%` }}
              />
              {lastOutcome === 'top_corner' && (
                <div
                  key={`wave2-${fxSeed}`}
                  className="animate-shockwave absolute w-14 h-14 rounded-full border-2 border-white pointer-events-none"
                  style={{ left: `${ballTarget.x}%`, top: `${ballTarget.y}%`, animationDelay: '120ms' }}
                />
              )}
            </>
          )}

          {/* Ball at target inside goal */}
          {ballTarget && (
            <div
              className="absolute w-11 h-11 sm:w-12 sm:h-12 -translate-x-1/2 -translate-y-1/2 pointer-events-none animate-pop-in"
              style={{ left: `${ballTarget.x}%`, top: `${ballTarget.y}%` }}
            >
              <SoccerBallEmblem
                primary={ball.primary}
                secondary={ball.secondary}
                ring={ball.ring}
                className="w-full h-full drop-shadow-[0_6px_10px_rgba(0,0,0,0.5)]"
              />
            </div>
          )}
        </div>

        {/* Ball on Penalty Spot */}
        {shotPhase === 'AIM' && (
          <div className="absolute left-1/2 bottom-[16%] sm:bottom-[14%] -translate-x-1/2 w-12 h-12 sm:w-[70px] sm:h-[70px] z-10">
            <button
              type="button"
              onClick={() => takeShot(aimX, aimY)}
              className="w-full h-full cursor-pointer transition-transform hover:scale-110 active:scale-95"
              aria-label="Shoot ball"
            >
              <SoccerBallEmblem
                primary={ball.primary}
                secondary={ball.secondary}
                ring={ball.ring}
                className="w-full h-full drop-shadow-[0_10px_16px_rgba(0,0,0,0.6)]"
              />
            </button>
          </div>
        )}

        {/* Overhead Confetti Rain (All Goals) */}
        {(lastOutcome === 'goal' || lastOutcome === 'top_corner') && (
          <div key={`rain-${fxSeed}`} className="absolute inset-0 pointer-events-none overflow-hidden z-30">
            {rainPieces.map((p, i) => (
              <span
                key={i}
                className={`animate-confetti absolute -top-2 ${
                  p.round ? 'w-2.5 h-2.5 rounded-full' : p.wide ? 'w-3.5 h-2 rounded-[1px]' : 'w-2 h-3 rounded-[1px]'
                }`}
                style={{
                  left: `${p.left}%`,
                  backgroundColor: p.color,
                  animationDelay: `${p.delay}ms`,
                  ['--drift' as string]: `${p.drift}px`,
                }}
              />
            ))}
          </div>
        )}

        {/* Dual Side-Cannon Confetti Blast (TOP BIN EXCLUSIVE) */}
        {lastOutcome === 'top_corner' && (
          <div key={`cannon-${fxSeed}`} className="absolute inset-0 pointer-events-none overflow-hidden z-30">
            {cannonPieces.map((p, i) => (
              <span
                key={i}
                className={`animate-cannon absolute bottom-12 ${
                  p.round ? 'w-3 h-3 rounded-full' : 'w-3.5 h-2 rounded-[1px]'
                }`}
                style={{
                  left: p.fromLeft ? '3%' : '97%',
                  backgroundColor: p.color,
                  animationDelay: `${p.delay}ms`,
                  ['--tx' as string]: `${p.tx}px`,
                  ['--ty' as string]: `${p.ty}px`,
                }}
              />
            ))}
          </div>
        )}

        {/* Goal / Top Bin / Saved Flash Banner */}
        {shotPhase === 'RESULT' && lastOutcome && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-40">
            {lastOutcome === 'top_corner' ? (
              <div className="animate-iconic-flash px-8 sm:px-12 py-4 rounded-2xl bg-[#0C0617]/94 border-2 border-[#FFD84D] shadow-[0_0_54px_rgba(255,216,77,0.5)] text-center">
                <div className="text-xs font-display font-extrabold tracking-widest text-[#1CE5A0]">
                  TOP BIN BONUS · +{TOP_BIN_BONUS_GP.toLocaleString()} GP
                </div>
                <div className="font-display font-extrabold text-4xl sm:text-5xl text-[#FFD84D] leading-tight mt-0.5">
                  TOP BIN!
                </div>
              </div>
            ) : lastOutcome === 'goal' ? (
              <div className="animate-iconic-flash px-10 py-3.5 rounded-2xl bg-[#0C0617]/92 border-2 border-[#1CE5A0] shadow-[0_0_36px_rgba(28,229,160,0.42)] font-display font-extrabold text-4xl sm:text-5xl text-[#1CE5A0]">
                GOAL!
              </div>
            ) : (
              <div className="animate-iconic-flash px-10 py-3.5 rounded-2xl bg-[#0C0617]/92 border-2 border-[#FF5AA2] font-display font-extrabold text-3xl sm:text-4xl text-[#FF5AA2]">
                SAVED
              </div>
            )}
          </div>
        )}

        {/* Bottom Broadcast Scoreboard Bar */}
        <div className="absolute bottom-3 inset-x-3 sm:inset-x-8 z-20 pointer-events-none">
          <div className="max-w-2xl mx-auto rounded-xl overflow-hidden border border-white/20 shadow-[0_10px_28px_rgba(0,0,0,0.65)]">
            <div className="flex items-stretch bg-gradient-to-r from-[#9D174D] via-[#251034] to-[#C2410C] text-white font-display font-extrabold text-xs sm:text-sm">
              <div className="flex-1 px-3 py-1.5 flex items-center justify-end gap-2">
                <span className="truncate">{state.clubName}</span>
                <span
                  className="w-3 h-3 rounded-full border border-white/80 shrink-0"
                  style={{ backgroundColor: kit.primary }}
                />
              </div>
              <div className="px-3.5 py-1.5 bg-[#0C0617] flex items-center gap-2 text-base tabular-nums border-x border-white/20">
                <span className="text-[#1CE5A0]">{goalsScored}</span>
                <span className="text-white/40 text-xs">–</span>
                <span className="text-[#FF6B4A]">{savedCount}</span>
              </div>
              <div className="flex-1 px-3 py-1.5 flex items-center justify-start gap-2">
                <span className="w-3 h-3 rounded-full border border-white/80 bg-[#FF6B4A] shrink-0" />
                <span className="truncate">{isDailyKick ? 'Daily Keeper' : 'All-Stars XI'}</span>
              </div>
            </div>
            <div className="bg-[#160D26]/92 px-3 py-1 flex items-center justify-between text-[10px] sm:text-[11px] text-amber-100/75">
              <span>
                {hoveringTopCorner
                  ? `Top Bin locked · +${TOP_BIN_BONUS_GP.toLocaleString()} GP bonus`
                  : 'Aim inside the dashed upper corners for Top Bin confetti'}
              </span>
              <span className="hidden sm:inline">{stadium.name}</span>
            </div>
          </div>
        </div>

        {/* Paused Modal */}
        {arenaPhase === 'PAUSED' && (
          <div className="absolute inset-0 bg-[#0C0617]/86 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="ef-glass-panel rounded-2xl p-6 w-full max-w-xs text-center space-y-3">
              <h3 className="font-display text-2xl font-extrabold text-white mb-2">PAUSED</h3>
              <button
                type="button"
                onClick={() => setArenaPhase('PLAYING')}
                className="ef-btn-cyan w-full py-2.5 rounded-xl font-display font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-[#041D1A]" />
                Resume Match
              </button>
              <button
                type="button"
                onClick={resetMatch}
                className="ef-btn-gold w-full py-2.5 rounded-xl font-display font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Restart Shootout
              </button>
              <button
                type="button"
                onClick={onExitMenu}
                className="ef-btn-ghost w-full py-2.5 rounded-xl font-display font-bold text-sm cursor-pointer"
              >
                Home
              </button>
            </div>
          </div>
        )}

        {/* Full Time / Game Over Modal */}
        {arenaPhase === 'GAME_OVER' && (
          <div className="absolute inset-0 bg-[#0C0617]/88 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="ef-glass-panel rounded-3xl p-6 w-full max-w-sm text-center space-y-5">
              <div>
                <div className="text-xs font-display font-bold tracking-widest text-[#1CE5A0]">
                  {isDailyKick ? 'DAILY KICK COMPLETE' : 'FULL TIME'}
                </div>
                <h3 className="font-display text-3xl font-extrabold text-white mt-1">
                  {hasWon ? 'VICTORY!' : 'MATCH OVER'}
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-black/35 border border-white/15 rounded-2xl p-3">
                  <div className="text-xs text-amber-100/65">Goals</div>
                  <div className="font-display font-extrabold text-2xl text-white tabular-nums mt-0.5">
                    {goalsScored} / {totalShots}
                  </div>
                </div>
                <div className="bg-black/35 border border-[#FFD84D]/35 rounded-2xl p-3">
                  <div className="text-xs text-[#FFD84D]">Top Bin</div>
                  <div className="font-display font-extrabold text-2xl text-[#FFD84D] tabular-nums mt-0.5">
                    {topCornersHit}
                  </div>
                </div>
              </div>
              <div className="bg-black/40 border border-[#1CE5A0]/45 rounded-2xl py-3 font-display font-extrabold text-2xl text-[#1CE5A0] tabular-nums">
                +{gpEarned.toLocaleString()} GP
              </div>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={resetMatch}
                  className="ef-btn-cyan flex-1 py-2.5 rounded-xl font-display font-extrabold text-sm cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  Play Again
                </button>
                <button
                  type="button"
                  onClick={onExitMenu}
                  className="ef-btn-ghost px-5 py-2.5 rounded-xl font-display font-bold text-sm cursor-pointer"
                >
                  Home
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
