import { ArrowUpRight, Check, Repeat, Star, X } from 'lucide-react';
import type { PlayerCard } from '../data/clubData';
import { ChibiPortrait, NationFlag } from './ChibiPlayer';
import { soundEngine } from '../utils/sound';

const CARD_STYLE: Record<PlayerCard['rarity'], string> = {
  standard: 'neon-card-standard',
  gold: 'neon-card-gold',
  elite: 'neon-card-elite',
  legend: 'neon-card-legend',
};

export function PlayerDetailModal({
  player,
  kitPrimary,
  gp,
  isStarter,
  starters,
  onUpgrade,
  onSwapIntoSlot,
  onClose,
}: {
  player: PlayerCard;
  kitPrimary: string;
  gp: number;
  isStarter: boolean;
  starters: { slotIndex: number; player: PlayerCard }[];
  onUpgrade: (playerId: string, cost: number) => void;
  onSwapIntoSlot: (slotIndex: number, playerId: string) => void;
  onClose: () => void;
}) {
  const upgradeCost = 4000 + player.level * 2500;
  const canUpgrade = gp >= upgradeCost && player.level < 10;

  const statRows = [
    { label: 'Speed', value: player.stats.pace },
    { label: 'Finishing', value: player.stats.shooting },
    { label: 'Passing', value: player.stats.passing },
    { label: 'Dribbling', value: player.stats.dribbling },
    { label: 'Defending', value: player.stats.defending },
    { label: 'Physical', value: player.stats.physical },
  ];

  const getStatColor = (val: number) => {
    if (val >= 95) return '#00E5FF';
    if (val >= 88) return '#A7E918';
    if (val >= 78) return '#FFD026';
    return '#FF5277';
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#020510]/86 backdrop-blur-md flex items-center justify-center p-4">
      <div className="ef-glass-panel w-full max-w-2xl rounded-2xl overflow-hidden animate-pop-in">
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <span className="font-display font-extrabold text-lg text-white">Player Details</span>
            <span className="text-xs font-display text-[#00E5FF] tabular-nums">
              Lv. {player.level} / 10
            </span>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-white/8 hover:bg-white/16 text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-6 items-start">
          <div className="flex flex-col items-center gap-3">
            <div className={`w-48 rounded-2xl p-3 overflow-hidden ${CARD_STYLE[player.rarity]}`}>
              <div className="flex items-start justify-between">
                <div className="leading-none">
                  <div className="font-display font-extrabold text-3xl text-white tabular-nums">
                    {player.ovr}
                  </div>
                  <div className="font-display font-bold text-xs text-[#00E5FF]">{player.position}</div>
                </div>
                <NationFlag code={player.nation} className="w-6 h-4 mt-1" />
              </div>
              <div className="w-32 h-36 mx-auto">
                <ChibiPortrait player={player} kitPrimary={kitPrimary} className="w-full h-full" />
              </div>
              <div className="bg-black/65 rounded-xl py-2 px-2 text-center border border-white/12">
                <div className="font-display font-extrabold text-sm text-white">{player.name}</div>
                <div className="flex justify-center gap-0.5 mt-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3 h-3 ${
                        i < player.stars ? 'fill-[#FFD026] text-[#FFD026]' : 'text-white/20'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {isStarter && (
              <div className="flex items-center gap-1.5 text-xs font-display font-bold text-[#A7E918]">
                <Check className="w-4 h-4" />
                In Starting XI
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-x-5 gap-y-3">
              {statRows.map((s) => {
                const col = getStatColor(s.value);
                return (
                  <div key={s.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-blue-100/75 font-medium">{s.label}</span>
                      <span className="font-display font-extrabold text-sm tabular-nums" style={{ color: col }}>
                        {s.value}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(99, s.value)}%`, backgroundColor: col }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              disabled={!canUpgrade}
              onClick={() => {
                if (!canUpgrade) return;
                soundEngine.playCoin();
                onUpgrade(player.id, upgradeCost);
              }}
              className={`w-full py-3 px-4 rounded-xl font-display font-extrabold text-sm flex items-center justify-between ${
                canUpgrade
                  ? 'ef-btn-cyan cursor-pointer'
                  : 'bg-white/8 text-white/35 border border-white/10 cursor-not-allowed'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <ArrowUpRight className="w-4 h-4" />
                {player.level >= 10 ? 'Max Level Reached' : 'Level Up (+1 OVR)'}
              </span>
              {player.level < 10 && <span className="tabular-nums">{upgradeCost.toLocaleString()} GP</span>}
            </button>

            {!isStarter && (
              <div className="pt-3 border-t border-white/10 space-y-2.5">
                <div className="text-xs font-display font-bold text-blue-100/75 flex items-center gap-1.5">
                  <Repeat className="w-3.5 h-3.5 text-[#00E5FF]" />
                  Swap into Starting XI
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {starters.map((slot) => (
                    <button
                      key={slot.slotIndex}
                      type="button"
                      onClick={() => {
                        soundEngine.playConfirm();
                        onSwapIntoSlot(slot.slotIndex, player.id);
                      }}
                      className="px-2.5 py-2 rounded-xl bg-white/6 hover:bg-[#00E5FF] hover:text-[#03132B] border border-white/12 text-left cursor-pointer transition-colors"
                    >
                      <div className="text-[11px] font-display font-bold truncate">{slot.player.name}</div>
                      <div className="text-[10px] opacity-75 tabular-nums">
                        {slot.player.position} · {slot.player.ovr}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
