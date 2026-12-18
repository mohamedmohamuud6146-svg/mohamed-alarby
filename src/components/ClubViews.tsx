import { useState } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  Coins,
  Copy,
  Flag,
  Gift,
  Link2,
  Mic,
  Monitor,
  Move,
  Play,
  RotateCcw,
  ShieldCheck,
  Shirt,
  Star,
  Target,
  User,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CLUB_BALLS,
  CLUB_KITS,
  COIN_TOPUP_PACKS,
  DAILY_LAP_REWARDS,
  DIFFICULTY_META,
  FORMATIONS,
  MISSIONS_LIST,
  PACK_OFFERS,
  PACK_POOL,
  STADIUM_OPTIONS,
  calculateCollectiveStrength,
  getMissionMetricValue,
  type BallSkinId,
  type ClubState,
  type CommentaryLang,
  type Difficulty,
  type FormationId,
  type GraphicsQuality,
  type LinkedAccountType,
  type PackCategory,
  type PlayerCard,
  type Rarity,
} from '../data/clubData';
import {
  ChibiPortrait,
  ClubCrestBadge,
  NationFlag,
  PackArtSvg,
  SoccerBallEmblem,
} from './ChibiPlayer';
import { soundEngine } from '../utils/sound';

const CARD_STYLE: Record<Rarity, string> = {
  standard: 'neon-card-standard',
  gold: 'neon-card-gold',
  elite: 'neon-card-elite',
  legend: 'neon-card-legend',
};

function BackButton({ onBack, label = 'Back' }: { onBack: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        soundEngine.playClick();
        onBack();
      }}
      className="ef-btn-ghost px-4 py-1.5 rounded-full font-display font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
    >
      <ArrowLeft className="w-3.5 h-3.5" />
      {label}
    </button>
  );
}

/* CONTRACTS (10 Dark Neon Packs with Category Filters) */
export function ContractsView({
  state,
  onBuyPack,
  onBack,
}: {
  state: ClubState;
  onBuyPack: (packKey: string) => void;
  onBack: () => void;
}) {
  const [cat, setCat] = useState<'all' | PackCategory>('all');
  const activeKit = CLUB_KITS.find((k) => k.id === state.kitId) ?? CLUB_KITS[0];

  const categories: { id: 'all' | PackCategory; label: string }[] = [
    { id: 'all', label: `All (${PACK_OFFERS.length})` },
    { id: 'showtime', label: 'Show Time' },
    { id: 'epic', label: 'Epic' },
    { id: 'league', label: 'League' },
    { id: 'special', label: 'Special' },
  ];

  const visiblePacks =
    cat === 'all' ? PACK_OFFERS : PACK_OFFERS.filter((p) => p.category === cat);

  return (
    <div className="w-full max-w-5xl mx-auto space-y-3.5 sm:space-y-4 animate-pop-in">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-extrabold text-xl sm:text-3xl text-white">Contracts</h2>
          <p className="text-[11px] sm:text-xs text-amber-100/75">
            {PACK_OFFERS.length} special packs available — draw stars using GP.
          </p>
        </div>
        <BackButton onBack={onBack} />
      </div>

      {/* Category Filter Pill Row */}
      <div className="ef-pill-bar rounded-full p-1 flex items-center gap-1 overflow-x-auto no-scrollbar">
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setCat(c.id);
            }}
            className={`px-3 sm:px-4 py-1.5 rounded-full font-display font-bold text-[11px] sm:text-xs whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              cat === c.id ? 'ef-pill-active' : 'text-amber-50/75 hover:text-white'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
        {visiblePacks.map((pack) => {
          const canAfford = state.gp >= pack.cost;
          const star = pack.featuredPlayer
            ? PACK_POOL.find((p) => p.name === pack.featuredPlayer)
            : undefined;
          return (
            <button
              key={pack.packKey}
              type="button"
              disabled={!canAfford}
              onMouseEnter={() => soundEngine.playHover()}
              onClick={() => {
                if (!canAfford) return;
                soundEngine.playConfirm();
                onBuyPack(pack.packKey);
              }}
              className={`rounded-2xl p-2.5 sm:p-3 flex flex-col justify-between text-left gap-2 min-h-[210px] sm:min-h-[238px] transition-transform ${
                CARD_STYLE[pack.id]
              } ${canAfford ? 'cursor-pointer hover:-translate-y-1' : 'opacity-50 cursor-not-allowed'}`}
            >
              <div className="flex items-center justify-between w-full text-[9px] sm:text-[10px] font-display font-bold tracking-wide text-white/85">
                <span className="truncate">{pack.tag}</span>
                <span className="tabular-nums shrink-0 ml-1">
                  {pack.minOvr}–{pack.maxOvr}
                </span>
              </div>

              <div className="relative flex items-center justify-center my-0.5">
                {star ? (
                  <ChibiPortrait
                    player={star}
                    kitPrimary={activeKit.primary}
                    className="w-16 h-16 sm:w-20 sm:h-20"
                  />
                ) : (
                  <PackArtSvg rarity={pack.id} className="w-16 h-14 sm:w-20 sm:h-16" />
                )}
              </div>

              <div className="space-y-0.5">
                <h3 className="font-display font-extrabold text-xs sm:text-sm text-white leading-tight line-clamp-2">
                  {pack.title}
                </h3>
                <p className="text-[9px] sm:text-[10px] text-white/65 line-clamp-1">{pack.oddsText}</p>
              </div>

              <div className="w-full bg-black/65 border border-white/15 rounded-xl py-1.5 px-2 flex items-center justify-between font-display font-extrabold text-[10px] sm:text-xs tabular-nums">
                <span className="text-white/70">SIGN</span>
                <span className="text-[#FFD84D]">{pack.cost.toLocaleString()}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* MY TEAM (Authentic eFootball Royal-Blue Game Plan Pitch + Side Icon Rail + Roster) */
export function MyTeamView({
  state,
  onSelectPlayer,
  onChangeFormation,
  onChangeKit,
  onBack,
}: {
  state: ClubState;
  onSelectPlayer: (p: PlayerCard) => void;
  onChangeFormation: (f: FormationId) => void;
  onChangeKit: (kitId: string) => void;
  onBack: () => void;
}) {
  const [subTab, setSubTab] = useState<'plan' | 'players' | 'kits'>('plan');
  const activeKit = CLUB_KITS.find((k) => k.id === state.kitId) ?? CLUB_KITS[0];
  const formation = FORMATIONS[state.formation];
  const collective = calculateCollectiveStrength(state);
  const sortedRoster = [...state.roster].sort((a, b) => b.ovr - a.ovr);

  const starters = formation.slots.map((slot) => {
    const player =
      state.roster.find((r) => r.id === state.lineupIds[slot.slotIndex]) ??
      state.roster[slot.slotIndex % state.roster.length];
    return { slot, player };
  });

  const cycleFormation = () => {
    const order: FormationId[] = ['5-2-1-2', '4-3-3', '4-4-2', '3-5-2'];
    const idx = order.indexOf(state.formation);
    soundEngine.playConfirm();
    onChangeFormation(order[(idx + 1) % order.length]);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-4 animate-pop-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="ef-pill-bar rounded-full p-1 flex items-center gap-1">
          {[
            { id: 'plan' as const, label: 'Game Plan' },
            { id: 'players' as const, label: `Players (${state.roster.length})` },
            { id: 'kits' as const, label: 'Team Strip' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSubTab(t.id);
              }}
              className={`px-4 py-1.5 rounded-full font-display font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap transition-colors ${
                subTab === t.id ? 'ef-pill-active' : 'text-white/75 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <BackButton onBack={onBack} />
      </div>

      {subTab === 'plan' && (
        <div className="grid grid-cols-1 lg:grid-cols-[72px_1fr_240px] gap-3.5 items-stretch">
          {/* Left vertical icon rail matching bottom-left screenshot */}
          <div className="ef-glass-panel rounded-2xl p-2 flex lg:flex-col items-center justify-center lg:justify-start gap-3">
            <div className="w-12 h-12 rounded-xl bg-black/50 border border-[#00E5FF]/50 overflow-hidden">
              <ChibiPortrait
                player={{ skinTone: '#D49E75', hairStyle: 'slick', hairColor: '#1E1A18', beard: true, position: 'AMF' }}
                kitPrimary="#1E293B"
                className="w-full h-full"
              />
            </div>
            <ClubCrestBadge primary={activeKit.primary} className="w-11 h-11" />
            <button
              type="button"
              aria-label="Team Strip"
              onClick={() => {
                soundEngine.playClick();
                setSubTab('kits');
              }}
              className="w-11 h-11 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer text-white"
            >
              <Shirt className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="All Players"
              onClick={() => {
                soundEngine.playClick();
                setSubTab('players');
              }}
              className="w-11 h-11 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer text-white"
            >
              <User className="w-5 h-5" />
            </button>
          </div>

          {/* Twilight Emerald-Slate Tactical Pitch with Dark Neon Player Cards */}
          <div
            className="relative rounded-2xl border border-[#FFD84D]/40 min-h-[340px] sm:min-h-[430px] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
            style={{
              background: 'linear-gradient(180deg, #163834 0%, #0E262B 55%, #0A1721 100%)',
            }}
          >
            {/* Pitch Lines */}
            <svg
              viewBox="0 0 800 500"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
              aria-hidden="true"
            >
              <rect x="30" y="18" width="740" height="464" fill="none" stroke="#FBBF24" strokeWidth="2.5" />
              <line x1="30" y1="250" x2="770" y2="250" stroke="#FBBF24" strokeWidth="2" />
              <circle cx="400" cy="250" r="76" fill="none" stroke="#FBBF24" strokeWidth="2" />
              <rect x="220" y="388" width="360" height="94" fill="none" stroke="#FBBF24" strokeWidth="2" />
              <rect x="220" y="18" width="360" height="94" fill="none" stroke="#FBBF24" strokeWidth="2" />
            </svg>

            {/* Dark Neon Cards positioned across formation */}
            {starters.map(({ slot, player }) => (
              <button
                key={slot.slotIndex}
                type="button"
                onMouseEnter={() => soundEngine.playHover()}
                onClick={() => {
                  soundEngine.playClick();
                  onSelectPlayer(player);
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-[54px] sm:w-[78px] rounded-lg sm:rounded-xl p-1 sm:p-1.5 flex flex-col items-center cursor-pointer transition-transform hover:scale-110 hover:z-30 ${CARD_STYLE[player.rarity]}`}
                style={{ left: `${slot.x}%`, top: `${slot.y}%`, zIndex: Math.round(slot.y) }}
              >
                <div className="w-full flex items-center justify-between text-[8px] sm:text-[10px] font-display font-extrabold leading-none">
                  <span className="text-[#1CE5A0]">{player.position}</span>
                  <span className="text-white tabular-nums text-[9px] sm:text-[12px]">{player.ovr}</span>
                </div>
                <div className="w-8 h-8 sm:w-12 sm:h-12 -my-0.5">
                  <ChibiPortrait player={player} kitPrimary={activeKit.primary} className="w-full h-full" />
                </div>
                <div className="w-full bg-black/70 rounded px-0.5 sm:px-1 py-0.5 text-[7px] sm:text-[9px] font-display font-bold text-white truncate text-center">
                  {player.name}
                </div>
              </button>
            ))}

            {/* 3 Circular Action Buttons floating at bottom of pitch */}
            <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-center gap-3 pointer-events-none">
              <button
                type="button"
                title="Cycle Formation"
                onClick={cycleFormation}
                className="pointer-events-auto w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/15 hover:bg-white/30 border border-white/50 text-white flex items-center justify-center cursor-pointer"
              >
                <Move className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button
                type="button"
                title="View Squad List"
                onClick={() => {
                  soundEngine.playClick();
                  setSubTab('players');
                }}
                className="pointer-events-auto w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/15 hover:bg-white/30 border border-white/50 text-white flex items-center justify-center cursor-pointer"
              >
                <User className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
          </div>

          {/* Right Collective Strength Panel */}
          <div className="ef-glass-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 sm:gap-4 text-center">
            <div className="space-y-1">
              <div className="text-[11px] sm:text-xs font-display text-amber-100/70">Collective Strength</div>
              <div className="font-display font-extrabold text-3xl sm:text-5xl text-[#FFD84D] tabular-nums leading-none">
                {collective}
              </div>
            </div>

            <div className="space-y-3 border-y border-white/12 py-4">
              <div>
                <div className="text-[11px] font-display text-blue-100/65">Team Playstyle</div>
                <div className="font-display font-bold text-base text-white">{formation.style}</div>
              </div>
              <div>
                <div className="text-[11px] font-display text-blue-100/65">Formation</div>
                <button
                  type="button"
                  onClick={cycleFormation}
                  className="font-display font-extrabold text-2xl text-[#00E5FF] hover:text-white cursor-pointer tabular-nums"
                >
                  {state.formation}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={cycleFormation}
              className="ef-btn-cyan w-full py-2.5 rounded-xl font-display font-extrabold text-xs cursor-pointer"
            >
              Switch Formation
            </button>
          </div>
        </div>
      )}

      {subTab === 'players' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
          {sortedRoster.map((player) => {
            const isStarter = state.lineupIds.includes(player.id);
            return (
              <button
                key={player.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSelectPlayer(player);
                }}
                className={`rounded-2xl p-3 text-left flex flex-col justify-between cursor-pointer transition-transform hover:-translate-y-1 ${CARD_STYLE[player.rarity]}`}
              >
                <div className="flex items-start justify-between">
                  <div className="leading-none">
                    <div className="font-display font-extrabold text-2xl text-white tabular-nums">
                      {player.ovr}
                    </div>
                    <div className="font-display font-bold text-[11px] text-[#00E5FF]">
                      {player.position}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <NationFlag code={player.nation} className="w-6 h-4" />
                    {isStarter && (
                      <span className="text-[10px] font-display font-bold text-[#A7E918]">XI</span>
                    )}
                  </div>
                </div>
                <div className="w-24 h-28 mx-auto">
                  <ChibiPortrait player={player} kitPrimary={activeKit.primary} className="w-full h-full" />
                </div>
                <div className="bg-black/65 rounded-xl px-2.5 py-1.5 border border-white/12 flex items-center justify-between">
                  <span className="font-display font-bold text-xs text-white truncate">{player.name}</span>
                  <span className="flex items-center gap-0.5 text-[10px] text-[#FFD026] tabular-nums">
                    <Star className="w-3 h-3 fill-[#FFD026]" />
                    {player.stars}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {subTab === 'kits' && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
          {CLUB_KITS.map((kit) => {
            const active = state.kitId === kit.id;
            return (
              <button
                key={kit.id}
                type="button"
                onClick={() => {
                  soundEngine.playConfirm();
                  onChangeKit(kit.id);
                }}
                className={`ef-glass-panel rounded-2xl p-4 flex flex-col items-center gap-3 cursor-pointer ${
                  active ? 'border-[#00E5FF]' : ''
                }`}
              >
                <div
                  className="w-16 h-16 rounded-2xl border border-white/30 flex items-center justify-center font-display font-extrabold text-xl"
                  style={{
                    backgroundColor: kit.primary,
                    color: kit.secondary === '#0F172A' ? '#0F172A' : kit.secondary,
                  }}
                >
                  10
                </div>
                <div className="font-display font-bold text-xs text-white">{kit.name}</div>
                {active && <Check className="w-4 h-4 text-[#A7E918]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* MISSIONS (Claimable objectives with live progress bars) */
export function MissionsView({
  state,
  onClaimMission,
  onBack,
}: {
  state: ClubState;
  onClaimMission: (missionId: string, coins: number, gp: number) => void;
  onBack: () => void;
}) {
  return (
    <div className="w-full max-w-4xl mx-auto space-y-4 animate-pop-in">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">Missions</h2>
          <p className="text-xs sm:text-sm text-blue-100/70">
            Complete objectives to earn eFootball Coins and GP.
          </p>
        </div>
        <BackButton onBack={onBack} />
      </div>

      <div className="space-y-3">
        {MISSIONS_LIST.map((m) => {
          const value = getMissionMetricValue(state, m.metric);
          const progress = Math.min(m.target, value);
          const pct = Math.min(100, Math.round((progress / m.target) * 100));
          const claimed = state.claimedMissionIds.includes(m.id);
          const ready = progress >= m.target && !claimed;

          return (
            <div
              key={m.id}
              className={`ef-glass-panel rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 ${
                ready ? 'border-[#A7E918]' : ''
              }`}
            >
              <div className="flex items-start gap-3.5 flex-1 min-w-[220px]">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    claimed ? 'bg-white/10 text-white/40' : ready ? 'ef-tile-missions text-[#092100]' : 'bg-white/10 text-[#00E5FF]'
                  }`}
                >
                  <Award className="w-5 h-5" />
                </div>
                <div className="flex-1 space-y-1.5">
                  <div className="font-display font-extrabold text-base text-white">{m.title}</div>
                  <div className="text-xs text-blue-100/70">{m.description}</div>
                  <div className="flex items-center gap-3 pt-0.5">
                    <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden max-w-[220px]">
                      <div
                        className="h-full bg-[#A7E918] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-display font-bold text-white tabular-nums">
                      {progress} / {m.target}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right text-xs font-display font-bold tabular-nums">
                  <div className="text-[#FFD026]">+{m.rewardCoins} Coins</div>
                  <div className="text-[#00E5FF]">+{m.rewardGp.toLocaleString()} GP</div>
                </div>
                <button
                  type="button"
                  disabled={!ready}
                  onClick={() => {
                    if (!ready) return;
                    soundEngine.playCoin();
                    onClaimMission(m.id, m.rewardCoins, m.rewardGp);
                  }}
                  className={`px-4 py-2 rounded-xl font-display font-extrabold text-xs whitespace-nowrap ${
                    claimed
                      ? 'bg-white/10 text-white/40 cursor-not-allowed'
                      : ready
                        ? 'ef-btn-gold cursor-pointer'
                        : 'bg-white/10 text-white/45 cursor-not-allowed'
                  }`}
                >
                  {claimed ? 'Claimed' : ready ? 'Claim' : 'In Progress'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* DAILY GAME (7-Step Lap Reward Track + Daily Bonus Kick) */
export function DailyGameView({
  state,
  onPlayDailyKick,
  onClaimStep,
  onBack,
}: {
  state: ClubState;
  onPlayDailyKick: () => void;
  onClaimStep: () => void;
  onBack: () => void;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const canKickBonus = state.dailyLastKickDate !== today;

  return (
    <div className="w-full max-w-4xl mx-auto space-y-5 animate-pop-in">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">Daily Game</h2>
          <p className="text-xs sm:text-sm text-blue-100/70">
            Advance along the 7-day penalty reward lap to unlock massive Coins & GP.
          </p>
        </div>
        <BackButton onBack={onBack} />
      </div>

      <div className="ef-glass-panel rounded-2xl p-5 sm:p-6 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {DAILY_LAP_REWARDS.map((r, idx) => {
            const done = idx < state.dailyLapStep;
            const current = idx === state.dailyLapStep;
            return (
              <div
                key={r.step}
                className={`rounded-xl p-3 text-center border flex flex-col items-center gap-1.5 ${
                  done
                    ? 'bg-emerald-500/20 border-[#A7E918]'
                    : current
                      ? 'bg-[#FFD026]/20 border-[#FFD026] shadow-[0_0_16px_rgba(255,208,38,0.28)]'
                      : 'bg-white/5 border-white/12'
                }`}
              >
                <span className="text-[11px] font-display text-white/65">Lap {r.step}</span>
                {done ? (
                  <Check className="w-5 h-5 text-[#A7E918] stroke-[3]" />
                ) : (
                  <Flag className={`w-5 h-5 ${current ? 'text-[#FFD026]' : 'text-white/40'}`} />
                )}
                <span className="text-xs font-display font-extrabold text-white leading-tight">
                  {r.label}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/12">
          <div className="text-sm text-blue-100/80">
            Next reward:{' '}
            <strong className="text-[#FFD026]">
              {DAILY_LAP_REWARDS[state.dailyLapStep % DAILY_LAP_REWARDS.length].label}
            </strong>
          </div>
          <div className="flex items-center gap-2.5">
            {canKickBonus && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playCoin();
                  onClaimStep();
                }}
                className="ef-btn-gold px-5 py-2.5 rounded-xl font-display font-extrabold text-sm cursor-pointer flex items-center gap-1.5"
              >
                <Gift className="w-4 h-4" />
                Claim Daily Step
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                soundEngine.playWhistle();
                onPlayDailyKick();
              }}
              className="ef-btn-cyan px-6 py-2.5 rounded-xl font-display font-extrabold text-sm cursor-pointer flex items-center gap-1.5"
            >
              <Play className="w-4 h-4 fill-[#03132B]" />
              Take Penalty Kick
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* SHOP (Coin Top-Up Recharge, Daily Gift, Coin→GP Exchange, Match Balls) */
export function ShopView({
  state,
  onClaimDaily,
  onTopUpCoins,
  onExchangeCoins,
  onBuyBall,
  onBack,
}: {
  state: ClubState;
  onClaimDaily: () => void;
  onTopUpCoins: (coinsGain: number) => void;
  onExchangeCoins: (coinsCost: number, gpGain: number) => void;
  onBuyBall: (ballId: BallSkinId, cost: number) => void;
  onBack: () => void;
}) {
  const [tab, setTab] = useState<'coins' | 'exchange' | 'balls'>('coins');
  const today = new Date().toISOString().slice(0, 10);
  const dailyReady = state.dailyClaimedDate !== today;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-3.5 sm:space-y-4 animate-pop-in">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-extrabold text-xl sm:text-3xl text-white">Shop</h2>
          <p className="text-[11px] sm:text-xs text-amber-100/75">
            Top up Coins, claim daily bonuses, exchange for GP, and unlock balls.
          </p>
        </div>
        <BackButton onBack={onBack} />
      </div>

      {/* Shop Tabs */}
      <div className="ef-pill-bar rounded-full p-1 grid grid-cols-3 gap-1">
        {[
          { id: 'coins' as const, label: 'Coin Top-Up' },
          { id: 'exchange' as const, label: 'Exchange GP' },
          { id: 'balls' as const, label: 'Match Balls' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setTab(t.id);
            }}
            className={`py-1.5 rounded-full font-display font-bold text-[11px] sm:text-sm cursor-pointer whitespace-nowrap transition-colors ${
              tab === t.id ? 'ef-pill-active' : 'text-amber-50/75 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'coins' && (
        <div className="space-y-3.5">
          {/* Daily Free Bonus */}
          <div className="ef-glass-panel rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl ef-tile-daily text-[#1B0E02] flex items-center justify-center shrink-0">
                <Gift className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display font-extrabold text-sm sm:text-base text-white">Daily Free Bonus</h3>
                <p className="text-[11px] text-amber-100/75 tabular-nums">+100 Coins · +25,000 GP</p>
              </div>
            </div>
            <button
              type="button"
              disabled={!dailyReady}
              onClick={() => {
                if (!dailyReady) return;
                soundEngine.playCoin();
                onClaimDaily();
              }}
              className={`px-4 py-2 rounded-xl font-display font-extrabold text-xs whitespace-nowrap shrink-0 ${
                dailyReady ? 'ef-btn-gold cursor-pointer' : 'bg-white/10 text-white/40 cursor-not-allowed'
              }`}
            >
              {dailyReady ? 'Claim' : 'Claimed'}
            </button>
          </div>

          {/* Coin Recharge Grid */}
          <div className="ef-glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-extrabold text-sm sm:text-base text-white flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-[#FFD84D]" />
                Recharge Coins
              </h3>
              <span className="text-[10px] font-display text-amber-100/65">Instant in-game demo</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
              {COIN_TOPUP_PACKS.map((bundle) => {
                const total = bundle.coins + bundle.bonus;
                return (
                  <button
                    key={bundle.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playCoin();
                      onTopUpCoins(total);
                    }}
                    className="relative rounded-2xl p-3 sm:p-4 neon-card-gold flex flex-col items-center text-center gap-1.5 cursor-pointer transition-transform hover:-translate-y-1 active:scale-95"
                  >
                    {bundle.badge && (
                      <span className="absolute -top-2 right-2 px-2 py-0.5 rounded-full bg-[#FF4D94] text-white font-display font-extrabold text-[9px] shadow">
                        {bundle.badge}
                      </span>
                    )}
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-[#FFE484] to-[#D97706] border border-[#FFF3B0] flex items-center justify-center font-display font-extrabold text-sm text-[#3B2300]">
                      C
                    </div>
                    <div className="font-display font-extrabold text-base sm:text-lg text-white tabular-nums leading-tight">
                      {bundle.coins.toLocaleString()}
                    </div>
                    <div className="text-[10px] font-display font-bold text-[#1CE5A0] h-3.5 tabular-nums">
                      {bundle.bonus > 0 ? `+${bundle.bonus.toLocaleString()} Bonus` : ''}
                    </div>
                    <div className="w-full py-1.5 rounded-xl ef-btn-gold font-display font-extrabold text-[11px]">
                      Top Up
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'exchange' && (
        <div className="ef-glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
          <h3 className="font-display font-extrabold text-sm sm:text-base text-white">Exchange Coins → GP</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
            {[
              { coins: 100, gp: 25000 },
              { coins: 250, gp: 70000 },
              { coins: 500, gp: 160000 },
              { coins: 1000, gp: 360000 },
              { coins: 2000, gp: 800000 },
              { coins: 4000, gp: 1800000 },
            ].map((b) => {
              const ok = state.coins >= b.coins;
              return (
                <button
                  key={b.coins}
                  type="button"
                  disabled={!ok}
                  onClick={() => {
                    if (!ok) return;
                    soundEngine.playCoin();
                    onExchangeCoins(b.coins, b.gp);
                  }}
                  className={`rounded-xl p-3 border text-center tabular-nums ${
                    ok
                      ? 'bg-white/8 hover:bg-[#1CE5A0]/20 border-[#1CE5A0]/45 cursor-pointer'
                      : 'bg-white/5 border-white/10 opacity-45 cursor-not-allowed'
                  }`}
                >
                  <div className="font-display font-extrabold text-sm text-[#1CE5A0]">
                    +{b.gp.toLocaleString()} GP
                  </div>
                  <div className="text-xs font-bold text-[#FFD84D] mt-1">{b.coins.toLocaleString()} Coins</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'balls' && (
        <div className="ef-glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
          <h3 className="font-display font-extrabold text-sm sm:text-base text-white">Match Balls</h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3">
            {CLUB_BALLS.map((ball) => {
              const owned = state.unlockedBalls.includes(ball.id);
              const active = state.ballId === ball.id;
              const canBuy = state.gp >= ball.price;
              return (
                <button
                  key={ball.id}
                  type="button"
                  disabled={!owned && !canBuy}
                  onClick={() => {
                    soundEngine.playCoin();
                    onBuyBall(ball.id, owned ? 0 : ball.price);
                  }}
                  className={`rounded-xl p-3 border flex flex-col items-center gap-2 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#1CE5A0]/20 border-[#1CE5A0]'
                      : 'bg-white/6 hover:bg-white/12 border-white/12'
                  }`}
                >
                  <SoccerBallEmblem
                    primary={ball.primary}
                    secondary={ball.secondary}
                    ring={ball.ring}
                    className="w-9 h-9 sm:w-10 sm:h-10"
                  />
                  <div className="font-display font-bold text-[11px] sm:text-xs text-white truncate">{ball.name}</div>
                  <div className="text-[10px] sm:text-[11px] font-display font-bold text-[#FFD84D] tabular-nums">
                    {active ? 'Equipped' : owned ? 'Equip' : `${ball.price.toLocaleString()} GP`}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* FRIEND MATCH (Create / Join Private Room) */
export function FriendMatchView({
  state,
  onStartFriendMatch,
  onUpdate,
  onBack,
}: {
  state: ClubState;
  onStartFriendMatch: () => void;
  onUpdate: (patch: Partial<ClubState>) => void;
  onBack: () => void;
}) {
  const [roomCode, setRoomCode] = useState(() =>
    Math.random().toString(36).substring(2, 8).toUpperCase()
  );
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    try {
      navigator.clipboard.writeText(roomCode);
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    soundEngine.playClick();
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-3.5 sm:space-y-4 animate-pop-in">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-extrabold text-xl sm:text-3xl text-white">Friend Match</h2>
          <p className="text-[11px] sm:text-xs text-amber-100/75">
            Create or join a private penalty shootout room with your friend.
          </p>
        </div>
        <BackButton onBack={onBack} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {/* Create Room */}
        <div className="ef-glass-panel rounded-2xl p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl ef-tile-team text-[#042419] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-extrabold text-sm sm:text-base text-white">Create Match Room</h3>
              <p className="text-[11px] text-amber-100/70">Share this code with your opponent</p>
            </div>
          </div>

          <div className="bg-black/45 border border-[#1CE5A0]/45 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span className="font-display font-extrabold text-xl sm:text-2xl tracking-[0.22em] text-[#1CE5A0] tabular-nums">
              {roomCode}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopy}
                className="ef-btn-ghost px-2.5 py-1.5 rounded-lg text-[11px] font-display font-bold flex items-center gap-1 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#1CE5A0]" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                aria-label="New code"
                onClick={() => {
                  soundEngine.playClick();
                  setRoomCode(Math.random().toString(36).substring(2, 8).toUpperCase());
                }}
                className="ef-btn-ghost p-1.5 rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-amber-100/75 font-display">Keeper Level</span>
            <div className="flex items-center gap-1.5">
              {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onUpdate({ difficulty: d });
                  }}
                  className={`px-2.5 py-1 rounded-lg font-display font-bold text-[10px] cursor-pointer ${
                    state.difficulty === d ? 'ef-btn-cyan' : 'ef-btn-ghost'
                  }`}
                >
                  {DIFFICULTY_META[d].label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playWhistle();
              onStartFriendMatch();
            }}
            className="ef-btn-cyan w-full py-2.5 rounded-xl font-display font-extrabold text-sm cursor-pointer flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 fill-[#041D1A]" />
            Start Friend Match
          </button>
        </div>

        {/* Join Room */}
        <div className="ef-glass-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3.5">
          <div className="space-y-3">
            <h3 className="font-display font-extrabold text-sm sm:text-base text-white">Join Room Code</h3>
            <p className="text-[11px] text-amber-100/70">
              Enter your friend’s 6-character code to launch a head-to-head shootout (local practice AI simulates opponent).
            </p>
            <input
              type="text"
              maxLength={6}
              value={joinCode}
              placeholder="e.g. AB12CD"
              onChange={(e) => setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
              className="w-full bg-black/45 border border-white/20 rounded-xl px-3.5 py-2.5 font-display font-extrabold text-center text-lg tracking-[0.25em] text-white uppercase focus:outline-none focus:border-[#FFD84D]"
            />
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={joinCode.length < 4}
              onClick={() => {
                soundEngine.playWhistle();
                onStartFriendMatch();
              }}
              className={`w-full py-2.5 rounded-xl font-display font-extrabold text-sm flex items-center justify-center gap-2 ${
                joinCode.length >= 4 ? 'ef-btn-gold cursor-pointer' : 'bg-white/10 text-white/40 cursor-not-allowed'
              }`}
            >
              <Play className="w-4 h-4 fill-current" />
              Join & Kick Off
            </button>
            <div className="flex items-center justify-between text-[11px] text-amber-100/70 pt-2 border-t border-white/10">
              <span>Friend Matches Played</span>
              <strong className="text-[#FFD84D] font-display tabular-nums">
                {state.friendMatchesPlayed}
              </strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ACADEMY (Training Drills) */
export function AcademyView({
  onStartTraining,
  onBack,
}: {
  onStartTraining: () => void;
  onBack: () => void;
}) {
  return (
    <div className="w-full max-w-4xl mx-auto space-y-5 animate-pop-in">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">Academy</h2>
          <p className="text-xs sm:text-sm text-blue-100/70">
            Practice precision shooting and master Top-Bin penalty celebrations.
          </p>
        </div>
        <BackButton onBack={onBack} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="ef-glass-panel rounded-2xl p-6 space-y-4">
          <div className="w-12 h-12 rounded-xl ef-tile-match text-[#042429] flex items-center justify-center">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="font-display font-extrabold text-xl text-white">Free Penalty Practice</h3>
          <p className="text-sm text-blue-100/75 leading-relaxed">
            Take unlimited kicks with mouse, touch, or arrow keys. Hit the glowing upper corners for bonus GP, confetti cannons, and heavy screen shake.
          </p>
          <button
            type="button"
            onClick={() => {
              soundEngine.playWhistle();
              onStartTraining();
            }}
            className="ef-btn-cyan w-full py-3 rounded-xl font-display font-extrabold text-sm cursor-pointer flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 fill-[#03132B]" />
            Enter Training Pitch
          </button>
        </div>

        <div className="ef-glass-panel rounded-2xl p-6 space-y-3">
          <h3 className="font-display font-extrabold text-lg text-white">Quick Controls</h3>
          <ul className="space-y-2.5 text-sm text-blue-100/80">
            <li>• Click or tap anywhere inside the goal frame to shoot.</li>
            <li>• Use Arrow Keys + Spacebar for keyboard precision.</li>
            <li>• Aim for the dashed upper corners to score a Top Bin (+3,000 GP).</li>
            <li>• Progress counts directly toward your Missions rewards.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

/* EXTRAS (General, Graphics, Commentary & Audio, Account Link) */
export function ExtrasView({
  state,
  onUpdate,
  onReset,
  onBack,
}: {
  state: ClubState;
  onUpdate: (patch: Partial<ClubState>) => void;
  onReset: () => void;
  onBack: () => void;
}) {
  const [tab, setTab] = useState<'general' | 'graphics' | 'commentary' | 'account'>('general');
  const [confirmReset, setConfirmReset] = useState(false);
  const [idCopied, setIdCopied] = useState(false);

  const linkAccount = (type: LinkedAccountType) => {
    soundEngine.playConfirm();
    onUpdate({ linkedAccountType: state.linkedAccountType === type ? 'none' : type });
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-3.5 sm:space-y-4 animate-pop-in">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display font-extrabold text-xl sm:text-3xl text-white">Extras</h2>
        <BackButton onBack={onBack} />
      </div>

      {/* Extras Tabs */}
      <div className="ef-pill-bar rounded-full p-1 grid grid-cols-4 gap-1">
        {[
          { id: 'general' as const, label: 'General' },
          { id: 'graphics' as const, label: 'Graphics' },
          { id: 'commentary' as const, label: 'Commentary' },
          { id: 'account' as const, label: 'Account' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setTab(t.id);
            }}
            className={`py-1.5 rounded-full font-display font-bold text-[10px] sm:text-xs cursor-pointer whitespace-nowrap transition-colors ${
              tab === t.id ? 'ef-pill-active' : 'text-amber-50/75 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'general' && (
        <div className="ef-glass-panel rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="text-[11px] font-display text-amber-100/70">Manager Name</span>
              <input
                type="text"
                value={state.managerName}
                maxLength={18}
                onChange={(e) => onUpdate({ managerName: e.target.value || 'Mohamed' })}
                className="w-full bg-black/40 border border-white/15 px-3 py-2 text-sm font-display font-bold text-white rounded-xl focus:outline-none focus:border-[#FFD84D]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-display text-amber-100/70">Club Name</span>
              <input
                type="text"
                value={state.clubName}
                maxLength={20}
                onChange={(e) => onUpdate({ clubName: e.target.value || 'Madrid Stars' })}
                className="w-full bg-black/40 border border-white/15 px-3 py-2 text-sm font-display font-bold text-white rounded-xl focus:outline-none focus:border-[#FFD84D]"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {STADIUM_OPTIONS.map((s) => {
              const active = state.stadiumId === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playConfirm();
                    onUpdate({ stadiumId: s.id });
                  }}
                  className={`rounded-xl overflow-hidden border text-left cursor-pointer ${
                    active ? 'border-[#1CE5A0]' : 'border-white/12'
                  }`}
                >
                  <div className="aspect-[16/9] w-full overflow-hidden">
                    <img
                      src={s.image}
                      alt={s.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-1.5 sm:p-2 bg-black/40 flex items-center justify-between gap-1">
                    <span className="font-display font-bold text-[10px] sm:text-xs text-white truncate">{s.name}</span>
                    {active && <Check className="w-3 h-3 text-[#1CE5A0] shrink-0" />}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="border-t border-white/12 pt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="font-display font-bold text-xs sm:text-sm text-white">AI Difficulty</span>
            <div className="flex items-center gap-1.5">
              {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onUpdate({ difficulty: d });
                  }}
                  className={`px-3 py-1.5 rounded-xl font-display font-bold text-[11px] cursor-pointer ${
                    state.difficulty === d ? 'ef-btn-cyan' : 'ef-btn-ghost'
                  }`}
                >
                  {DIFFICULTY_META[d].label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-white/12 pt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-amber-100/75">Reset all club data</span>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="ef-btn-ghost px-3.5 py-1.5 rounded-xl text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSave();
                    onReset();
                    setConfirmReset(false);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-[#FF2A4B] text-white text-xs font-display font-bold cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="ef-btn-ghost px-3 py-1.5 rounded-xl text-xs font-display font-bold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'graphics' && (
        <div className="ef-glass-panel rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2 font-display font-extrabold text-sm sm:text-base text-white">
            <Monitor className="w-4 h-4 text-[#1CE5A0]" />
            Display & Graphics
          </div>

          <div className="space-y-2">
            <div className="text-xs text-amber-100/75 font-display">Graphics Quality</div>
            <div className="grid grid-cols-4 gap-2">
              {(['low', 'medium', 'high', 'ultra'] as GraphicsQuality[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onUpdate({ graphicsQuality: q });
                  }}
                  className={`py-2 rounded-xl font-display font-bold text-xs capitalize cursor-pointer ${
                    state.graphicsQuality === q ? 'ef-btn-cyan' : 'ef-btn-ghost'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-white/12 pt-3 flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-display font-bold text-white">Frame Rate</span>
            <div className="flex items-center gap-2">
              {([30, 60] as const).map((fps) => (
                <button
                  key={fps}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onUpdate({ frameRate: fps });
                  }}
                  className={`px-4 py-1.5 rounded-xl font-display font-bold text-xs cursor-pointer tabular-nums ${
                    state.frameRate === fps ? 'ef-btn-gold' : 'ef-btn-ghost'
                  }`}
                >
                  {fps} FPS
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-white/12 pt-3 flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-display font-bold text-white">Pitch & Stadium Shadows</span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onUpdate({ pitchShadows: !state.pitchShadows });
              }}
              className={`px-4 py-1.5 rounded-xl font-display font-bold text-xs cursor-pointer ${
                state.pitchShadows ? 'ef-btn-cyan' : 'ef-btn-ghost'
              }`}
            >
              {state.pitchShadows ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>
      )}

      {tab === 'commentary' && (
        <div className="ef-glass-panel rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-display font-extrabold text-sm sm:text-base text-white">
              <Mic className="w-4 h-4 text-[#FFD84D]" />
              Commentary & Audio
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !state.soundEnabled;
                onUpdate({ soundEnabled: next });
                if (next) setTimeout(() => soundEngine.playTopCorner(), 40);
              }}
              className={`px-3.5 py-1.5 rounded-xl font-display font-bold text-xs cursor-pointer flex items-center gap-1.5 ${
                state.soundEnabled ? 'ef-btn-cyan' : 'ef-btn-ghost'
              }`}
            >
              {state.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              {state.soundEnabled ? 'Audio ON' : 'Muted'}
            </button>
          </div>

          <div className="space-y-2">
            <div className="text-xs text-amber-100/75 font-display">Commentary Language</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {([
                { id: 'en', label: 'English' },
                { id: 'ar', label: 'العربية' },
                { id: 'es', label: 'Español' },
                { id: 'off', label: 'Off' },
              ] as { id: CommentaryLang; label: string }[]).map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onUpdate({ commentaryLang: l.id });
                  }}
                  className={`py-2 rounded-xl font-display font-bold text-xs cursor-pointer ${
                    state.commentaryLang === l.id ? 'ef-btn-gold' : 'ef-btn-ghost'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 border-t border-white/12 pt-3">
            <div className="flex items-center gap-3">
              <span className="text-[11px] sm:text-xs text-amber-100/75 w-24 shrink-0">Commentary</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(state.commentaryVolume * 100)}
                onChange={(e) => onUpdate({ commentaryVolume: Number(e.target.value) / 100 })}
                className="flex-1 accent-[#FFD84D] cursor-pointer"
              />
              <span className="text-xs font-display font-bold tabular-nums w-9 text-right">
                {Math.round(state.commentaryVolume * 100)}%
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] sm:text-xs text-amber-100/75 w-24 shrink-0">SFX Volume</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(state.sfxVolume * 100)}
                onChange={(e) => onUpdate({ sfxVolume: Number(e.target.value) / 100 })}
                className="flex-1 accent-[#1CE5A0] cursor-pointer"
              />
              <span className="text-xs font-display font-bold tabular-nums w-9 text-right">
                {Math.round(state.sfxVolume * 100)}%
              </span>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs sm:text-sm font-display font-bold text-white">Stadium Crowd Chants</span>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onUpdate({ crowdEnabled: !state.crowdEnabled });
                }}
                className={`px-4 py-1.5 rounded-xl font-display font-bold text-xs cursor-pointer ${
                  state.crowdEnabled ? 'ef-btn-cyan' : 'ef-btn-ghost'
                }`}
              >
                {state.crowdEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'account' && (
        <div className="ef-glass-panel rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-display font-extrabold text-sm sm:text-base text-white">
              <Link2 className="w-4 h-4 text-[#56D5FF]" />
              Data Transfer & Account Link
            </div>
            <span
              className={`text-[10px] font-display font-extrabold px-2.5 py-0.5 rounded-full ${
                state.linkedAccountType !== 'none'
                  ? 'bg-[#1CE5A0]/20 text-[#1CE5A0] border border-[#1CE5A0]/45'
                  : 'bg-white/10 text-white/65 border border-white/15'
              }`}
            >
              {state.linkedAccountType !== 'none' ? 'LINKED' : 'UNLINKED'}
            </span>
          </div>

          <div className="bg-black/45 border border-white/15 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-display text-amber-100/65">Player ID</div>
              <div className="font-display font-extrabold text-sm sm:text-base text-white tabular-nums">
                {state.playerId}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                try {
                  navigator.clipboard.writeText(state.playerId);
                } catch {
                  // Ignore clipboard failure
                }
                soundEngine.playClick();
                setIdCopied(true);
                window.setTimeout(() => setIdCopied(false), 1800);
              }}
              className="ef-btn-ghost px-3 py-1.5 rounded-lg text-[11px] font-display font-bold flex items-center gap-1 cursor-pointer"
            >
              {idCopied ? <Check className="w-3.5 h-3.5 text-[#1CE5A0]" /> : <Copy className="w-3.5 h-3.5" />}
              {idCopied ? 'Copied' : 'Copy ID'}
            </button>
          </div>

          <label className="block space-y-1">
            <span className="text-[11px] font-display text-amber-100/75">Backup Email (saved locally)</span>
            <input
              type="email"
              value={state.linkedEmail}
              placeholder="manager@example.com"
              onChange={(e) => onUpdate({ linkedEmail: e.target.value })}
              className="w-full bg-black/40 border border-white/15 px-3 py-2 text-xs sm:text-sm text-white rounded-xl focus:outline-none focus:border-[#56D5FF]"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {([
              { id: 'club_id', label: 'Club ID Link' },
              { id: 'google', label: 'Google Play Link' },
              { id: 'email', label: 'Email Backup' },
            ] as { id: LinkedAccountType; label: string }[]).map((opt) => {
              const linked = state.linkedAccountType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => linkAccount(opt.id)}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    linked
                      ? 'bg-[#1CE5A0]/18 border-[#1CE5A0] text-[#1CE5A0]'
                      : 'bg-white/6 hover:bg-white/12 border-white/15 text-white'
                  }`}
                >
                  <span className="font-display font-bold text-xs flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    {opt.label}
                  </span>
                  <span className="text-[10px] font-display font-extrabold">
                    {linked ? 'Linked' : 'Link'}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[10px] text-amber-100/55">
            Account link settings are saved locally in this browser for demo purposes.
          </p>
        </div>
      )}
    </div>
  );
}
