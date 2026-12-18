import { Sparkles, Star } from 'lucide-react';
import type { PlayerCard } from '../data/clubData';
import { ChibiPortrait, NationFlag } from './ChibiPlayer';
import { soundEngine } from '../utils/sound';

const CARD_STYLE: Record<PlayerCard['rarity'], string> = {
  standard: 'neon-card-standard',
  gold: 'neon-card-gold',
  elite: 'neon-card-elite',
  legend: 'neon-card-legend',
};

const RARITY_TITLE: Record<PlayerCard['rarity'], { label: string; color: string }> = {
  standard: { label: 'HIGHLIGHT STAR', color: '#00E5FF' },
  gold: { label: 'GOLD BALL STAR', color: '#FFD026' },
  elite: { label: 'SHOW TIME', color: '#E879F9' },
  legend: { label: 'EPIC LEGEND', color: '#FF2E88' },
};

export function PackOpeningModal({
  player,
  kitPrimary,
  onClose,
  onInspect,
  onOpenAnother,
  canOpenAnother,
}: {
  player: PlayerCard;
  kitPrimary: string;
  onClose: () => void;
  onInspect: (player: PlayerCard) => void;
  onOpenAnother: () => void;
  canOpenAnother: boolean;
}) {
  const meta = RARITY_TITLE[player.rarity];

  return (
    <div className="fixed inset-0 z-50 bg-[#020510]/92 backdrop-blur-md flex items-center justify-center p-4">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 24 }).map((_, i) => (
          <span
            key={i}
            className="animate-confetti absolute -top-2 w-2.5 h-2.5 rounded-sm"
            style={{
              left: `${6 + ((i * 3.9) % 88)}%`,
              backgroundColor: ['#00E5FF', '#FF2E88', '#FFD026', '#A3FF12'][i % 4],
              animationDelay: `${(i % 6) * 55}ms`,
              ['--drift' as string]: `${(i % 2 === 0 ? 1 : -1) * 32}px`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex flex-col items-center gap-5 max-w-sm w-full animate-iconic-flash">
        <div
          className="flex items-center gap-2 font-display font-extrabold text-sm tracking-widest"
          style={{ color: meta.color }}
        >
          <Sparkles className="w-4 h-4" />
          <span>{meta.label}</span>
        </div>

        <div className={`w-60 rounded-2xl p-3.5 relative overflow-hidden ${CARD_STYLE[player.rarity]}`}>
          <div className="flex items-start justify-between">
            <div className="leading-none">
              <div className="font-display font-extrabold text-4xl text-white tabular-nums">
                {player.ovr}
              </div>
              <div className="font-display font-bold text-xs tracking-wider mt-0.5" style={{ color: meta.color }}>
                {player.position}
              </div>
            </div>
            <NationFlag code={player.nation} className="w-7 h-4 mt-1" />
          </div>

          <div className="w-40 h-44 mx-auto -mt-1">
            <ChibiPortrait
              player={player}
              kitPrimary={kitPrimary}
              className="w-full h-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.6)]"
            />
          </div>

          <div className="bg-black/65 border border-white/15 rounded-xl py-2.5 px-3 text-center">
            <div className="font-display font-extrabold text-xl text-white">{player.name}</div>
            <div className="flex items-center justify-center gap-0.5 mt-1">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  className={`w-3.5 h-3.5 ${
                    idx < player.stars ? 'fill-[#FFD026] text-[#FFD026]' : 'text-white/20'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <p className="text-xs text-blue-100/75 text-center">
          Added <strong className="text-white">{player.name}</strong> to My Team squad.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2.5 w-full">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onInspect(player);
            }}
            className="ef-btn-ghost px-4 py-2.5 rounded-xl font-display font-bold text-sm cursor-pointer whitespace-nowrap"
          >
            Details
          </button>
          {canOpenAnother && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playConfirm();
                onOpenAnother();
              }}
              className="ef-btn-gold px-5 py-2.5 rounded-xl font-display font-extrabold text-sm cursor-pointer whitespace-nowrap"
            >
              Sign Again
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="ef-btn-cyan px-6 py-2.5 rounded-xl font-display font-extrabold text-sm cursor-pointer whitespace-nowrap"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
