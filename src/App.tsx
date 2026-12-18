import { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Bell,
  ChevronLeft,
  ChevronRight,
  Flag,
  Gift,
  Info,
  Maximize2,
  Minimize2,
  Play,
  Shield,
  Sparkles,
  User,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CLUB_KITS,
  DAILY_LAP_REWARDS,
  DEFAULT_CLUB_STATE,
  FORMATIONS,
  MISSIONS_LIST,
  PACK_OFFERS,
  PACK_POOL,
  STADIUM_OPTIONS,
  calculateCollectiveStrength,
  drawPlayerFromPack,
  getClaimableMissionsCount,
  getMissionMetricValue,
  loadClubState,
  persistClubState,
  type AppScreen,
  type BallSkinId,
  type ClubState,
  type PlayerCard,
  type Rarity,
} from './data/clubData';
import { ChibiPortrait } from './components/ChibiPlayer';
import {
  AcademyView,
  ContractsView,
  DailyGameView,
  ExtrasView,
  FriendMatchView,
  MissionsView,
  MyTeamView,
  ShopView,
} from './components/ClubViews';
import { PackOpeningModal } from './components/PackOpeningModal';
import { PlayerDetailModal } from './components/PlayerDetailModal';
import { PenaltyArena } from './components/PenaltyArena';
import { soundEngine } from './utils/sound';
import {
  buildMatchPayload,
  emitGameEvent,
  isEmbedMode,
  subscribeHostCommands,
  toggleFullscreen,
} from './utils/gameBridge';

const AUTO_ROTATE_MS = 5000;

const CARD_CLASS: Record<Rarity, string> = {
  standard: 'neon-card-standard',
  gold: 'neon-card-gold',
  elite: 'neon-card-elite',
  legend: 'neon-card-legend',
};

interface EventSlide {
  id: string;
  title: string;
  series: string;
  endsIn: string;
  description: string;
  footnote: string;
  titleColor: string;
  previewPlayers: PlayerCard[];
  action: () => void;
}

function SoccerTileIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-6 h-6 sm:w-9 sm:h-9 drop-shadow-[0_2px_4px_rgba(0,0,0,0.2)]" aria-hidden="true">
      <circle cx="24" cy="24" r="19" fill="#FFFFFF" />
      <polygon points="24,15 31,20 28,28 20,28 17,20" fill="#DC263E" />
      <path d="M24 5V15M31 20L41 16M28 28L35 38M20 28L13 38M17 20L7 16" stroke="#DC263E" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

function makePreviewCard(name: string, idx: number): PlayerCard {
  const fromPool = PACK_POOL.find((p) => p.name === name);
  if (fromPool) {
    return { ...fromPool, id: `preview_${idx}_${name}`, level: 1 };
  }
  const fallback = PACK_POOL[idx % PACK_POOL.length];
  return { ...fallback, id: `preview_${idx}_${fallback.name}`, level: 1 };
}

export default function App() {
  const [state, setState] = useState<ClubState>(() => loadClubState());
  const [screen, setScreen] = useState<AppScreen>('HOME');
  const [isDailyKickMatch, setIsDailyKickMatch] = useState(false);
  const [activePlayerId, setActivePlayerId] = useState<string | null>(null);
  const [revealedPack, setRevealedPack] = useState<{ player: PlayerCard; packKey: string } | null>(null);
  const [eventIdx, setEventIdx] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [showNotices, setShowNotices] = useState(false);
  const [showMatchPicker, setShowMatchPicker] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [embedMode] = useState(() => isEmbedMode());
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    soundEngine.configure(state.soundEnabled, state.sfxVolume);
    persistClubState(state);
    emitGameEvent('HUB_STATE_UPDATED', {
      coins: state.coins,
      gp: state.gp,
      collectiveStrength: calculateCollectiveStrength(state),
      lineupIds: state.lineupIds,
      rosterCount: state.roster.length,
    });
  }, [state]);

  // Notify host browser game when hub is ready & listen for host commands
  useEffect(() => {
    emitGameEvent('HUB_READY', {
      version: '2027',
      playerId: state.playerId,
      clubName: state.clubName,
      embedMode,
    });

    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);

    const unsubscribe = subscribeHostCommands({
      onSetCurrency: ({ coins, gp }) => {
        setState((prev) => ({
          ...prev,
          coins: typeof coins === 'number' ? coins : prev.coins,
          gp: typeof gp === 'number' ? gp : prev.gp,
        }));
      },
      onMatchResult: ({ gpEarned = 0, won = false, goals = 0, topCorners = 0 }) => {
        setState((prev) => ({
          ...prev,
          gp: prev.gp + gpEarned,
          wins: prev.wins + (won ? 1 : 0),
          goals: prev.goals + goals,
          topCornersTotal: prev.topCornersTotal + topCorners,
        }));
      },
      onOpenScreen: (targetScreen) => setScreen(targetScreen),
    });

    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    emitGameEvent('HUB_SCREEN_CHANGED', { screen });
  }, [screen]);

  // Keyboard Escape: close open overlays or return to HOME from sub-screens
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showMatchPicker) {
        setShowMatchPicker(false);
      } else if (showInfo) {
        setShowInfo(false);
      } else if (showNotices) {
        setShowNotices(false);
      } else if (activePlayerId) {
        setActivePlayerId(null);
      } else if (revealedPack) {
        setRevealedPack(null);
      } else if (screen !== 'HOME' && screen !== 'MATCH' && screen !== 'TRAINING') {
        setScreen('HOME');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePlayerId, revealedPack, screen, showInfo, showMatchPicker, showNotices]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const updateState = useCallback((patch: Partial<ClubState>) => {
    setState((prev) => {
      const next = { ...prev, ...patch };
      if (
        'graphicsQuality' in patch ||
        'frameRate' in patch ||
        'pitchShadows' in patch ||
        'commentaryLang' in patch ||
        'commentaryVolume' in patch ||
        'sfxVolume' in patch ||
        'crowdEnabled' in patch ||
        'soundEnabled' in patch
      ) {
        emitGameEvent('HUB_SETTINGS_CHANGED', {
          graphicsQuality: next.graphicsQuality,
          frameRate: next.frameRate,
          pitchShadows: next.pitchShadows,
          commentaryLang: next.commentaryLang,
          commentaryVolume: next.commentaryVolume,
          sfxVolume: next.sfxVolume,
          crowdEnabled: next.crowdEnabled,
          soundEnabled: next.soundEnabled,
        });
      }
      return next;
    });
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  const handleBuyPack = useCallback((packKey: string) => {
    const offer = PACK_OFFERS.find((p) => p.packKey === packKey);
    if (!offer) return;
    setState((prev) => {
      if (prev.gp < offer.cost) return prev;
      const newPlayer = drawPlayerFromPack(offer.id);
      setRevealedPack({ player: newPlayer, packKey: offer.packKey });
      soundEngine.playTopCorner();
      return {
        ...prev,
        gp: prev.gp - offer.cost,
        contractsOpened: prev.contractsOpened + 1,
        roster: [newPlayer, ...prev.roster],
      };
    });
  }, []);

  const handleTopUpCoins = useCallback(
    (coinsGain: number) => {
      setState((prev) => ({ ...prev, coins: prev.coins + coinsGain }));
      showToast(`Recharged +${coinsGain.toLocaleString()} Coins`);
    },
    [showToast]
  );

  const handleUpgradePlayer = useCallback(
    (playerId: string, cost: number) => {
      setState((prev) => {
        if (prev.gp < cost) return prev;
        return {
          ...prev,
          gp: prev.gp - cost,
          upgradesDone: prev.upgradesDone + 1,
          roster: prev.roster.map((p) => {
            if (p.id !== playerId || p.level >= 10) return p;
            return {
              ...p,
              level: p.level + 1,
              ovr: Math.min(109, p.ovr + 1),
              stats: {
                pace: Math.min(99, p.stats.pace + 1),
                shooting: Math.min(99, p.stats.shooting + 1),
                passing: Math.min(99, p.stats.passing + 1),
                dribbling: Math.min(99, p.stats.dribbling + 1),
                defending: Math.min(99, p.stats.defending + 1),
                physical: Math.min(99, p.stats.physical + 1),
              },
            };
          }),
        };
      });
      showToast('Player leveled up (+1 OVR)');
    },
    [showToast]
  );

  const handleSwapIntoSlot = useCallback(
    (slotIndex: number, newPlayerId: string) => {
      setState((prev) => {
        const next = [...prev.lineupIds];
        const existingIdx = next.indexOf(newPlayerId);
        if (existingIdx !== -1) {
          const tmp = next[slotIndex];
          next[slotIndex] = newPlayerId;
          next[existingIdx] = tmp;
        } else {
          next[slotIndex] = newPlayerId;
        }
        return { ...prev, lineupIds: next };
      });
      setActivePlayerId(null);
      showToast('Starting XI updated');
    },
    [showToast]
  );

  const handleClaimDailyShop = useCallback(() => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      if (prev.dailyClaimedDate === today) return prev;
      return {
        ...prev,
        coins: prev.coins + 100,
        gp: prev.gp + 25000,
        dailyClaimedDate: today,
      };
    });
    showToast('Claimed +100 Coins & +25,000 GP');
  }, [showToast]);

  const handleClaimDailyStep = useCallback(() => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      if (prev.dailyLastKickDate === today) return prev;
      const stepReward = DAILY_LAP_REWARDS[prev.dailyLapStep % DAILY_LAP_REWARDS.length];
      showToast(`Lap ${stepReward.step} reward: ${stepReward.label}`);
      return {
        ...prev,
        coins: prev.coins + stepReward.coins,
        gp: prev.gp + stepReward.gp,
        dailyLapStep: (prev.dailyLapStep + 1) % DAILY_LAP_REWARDS.length,
        dailyLastKickDate: today,
      };
    });
  }, [showToast]);

  const handleClaimMission = useCallback(
    (missionId: string) => {
      const mission = MISSIONS_LIST.find((m) => m.id === missionId);
      if (!mission) return;
      setState((prev) => {
        if (prev.claimedMissionIds.includes(missionId)) return prev;
        if (getMissionMetricValue(prev, mission.metric) < mission.target) return prev;
        return {
          ...prev,
          coins: prev.coins + mission.rewardCoins,
          gp: prev.gp + mission.rewardGp,
          claimedMissionIds: [...prev.claimedMissionIds, missionId],
        };
      });
      showToast(`Mission claimed: +${mission.rewardCoins} Coins`);
    },
    [showToast]
  );

  const handleExchangeCoins = useCallback(
    (coinsCost: number, gpGain: number) => {
      setState((prev) => {
        if (prev.coins < coinsCost) return prev;
        return {
          ...prev,
          coins: prev.coins - coinsCost,
          gp: prev.gp + gpGain,
        };
      });
      showToast(`Exchanged for +${gpGain.toLocaleString()} GP`);
    },
    [showToast]
  );

  const handleBuyBall = useCallback(
    (ballId: BallSkinId, cost: number) => {
      setState((prev) => {
        if (prev.unlockedBalls.includes(ballId)) return { ...prev, ballId };
        if (prev.gp < cost) return prev;
        return {
          ...prev,
          gp: prev.gp - cost,
          unlockedBalls: [...prev.unlockedBalls, ballId],
          ballId,
        };
      });
    },
    []
  );

  const handleMatchReward = useCallback(
    (
      gpEarned: number,
      won: boolean,
      goalsScored: number,
      topCornersScored: number,
      isMatchEnd: boolean
    ) => {
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) => {
        let extraCoins = 0;
        let extraGp = 0;
        let nextLapStep = prev.dailyLapStep;
        let nextDailyKickDate = prev.dailyLastKickDate;

        if (isDailyKickMatch && prev.dailyLastKickDate !== today) {
          const stepReward = DAILY_LAP_REWARDS[prev.dailyLapStep % DAILY_LAP_REWARDS.length];
          extraCoins = stepReward.coins;
          extraGp = stepReward.gp;
          nextLapStep = (prev.dailyLapStep + 1) % DAILY_LAP_REWARDS.length;
          nextDailyKickDate = today;
        }

        return {
          ...prev,
          coins: prev.coins + extraCoins,
          gp: prev.gp + gpEarned + extraGp,
          wins: prev.wins + (isMatchEnd && won ? 1 : 0),
          goals: prev.goals + goalsScored,
          topCornersTotal: prev.topCornersTotal + topCornersScored,
          dailyLapStep: nextLapStep,
          dailyLastKickDate: nextDailyKickDate,
        };
      });
    },
    [isDailyKickMatch]
  );

  const activeKit = CLUB_KITS.find((k) => k.id === state.kitId) ?? CLUB_KITS[0];
  const activeStadium = STADIUM_OPTIONS.find((s) => s.id === state.stadiumId) ?? STADIUM_OPTIONS[0];
  const formation = FORMATIONS[state.formation];
  const collectiveStrength = calculateCollectiveStrength(state);

  const starters = formation.slots.map((slot) => {
    const p =
      state.roster.find((r) => r.id === state.lineupIds[slot.slotIndex]) ??
      state.roster[slot.slotIndex % state.roster.length];
    return { slot, player: p };
  });

  const activePlayer = activePlayerId
    ? state.roster.find((p) => p.id === activePlayerId) ?? null
    : null;

  const canAffordRevealedPack = revealedPack
    ? state.gp >= (PACK_OFFERS.find((p) => p.packKey === revealedPack.packKey)?.cost ?? 9999999)
    : false;

  const today = new Date().toISOString().slice(0, 10);
  const dailyShopReady = state.dailyClaimedDate !== today;
  const dailyKickReady = state.dailyLastKickDate !== today;
  const claimableMissions = getClaimableMissionsCount(state);
  const affordablePacksCount = PACK_OFFERS.filter((p) => state.gp >= p.cost).length;

  const openContracts = useCallback(() => {
    soundEngine.playClick();
    setScreen('CONTRACTS');
  }, []);

  const launchMatch = useCallback(
    (dailyKick = false, mode: 'quick' | 'daily' | 'training' | 'friend' = dailyKick ? 'daily' : 'quick') => {
      soundEngine.playWhistle();
      emitGameEvent('HUB_START_MATCH', buildMatchPayload(state, mode));
      setIsDailyKickMatch(dailyKick);
      setScreen(mode === 'training' ? 'TRAINING' : 'MATCH');
    },
    [state]
  );

  const slides: EventSlide[] = [
    {
      id: 'brazilian_show_time',
      title: 'Brazilian League',
      series: 'Show Time',
      endsIn: 'Ends in: 5 day(s) 10 hr(s)',
      description: 'Top performers of the season, now available with exclusive neon card designs!',
      footnote: '*The displayed Overall Ratings reflect the highest possible Ratings of the players.',
      titleColor: '#FF8547',
      previewPlayers: [
        makePreviewCard('Ronaldinho', 0),
        makePreviewCard('Vinícius', 1),
        makePreviewCard('Yamal', 2),
        makePreviewCard('Courtois', 3),
      ],
      action: openContracts,
    },
    {
      id: 'epic_legends',
      title: 'Epic Legends Draw',
      series: 'Show Time',
      endsIn: 'Ends in: 3 day(s) 04 hr(s)',
      description: 'Sign iconic 101–105 rated legends featuring dual-neon foil borders.',
      footnote: '*Guaranteed 100+ rated star inside the Epic Legends Pack.',
      titleColor: '#FF5AA2',
      previewPlayers: [
        makePreviewCard('Zidane', 0),
        makePreviewCard('Haaland', 1),
        makePreviewCard('Ronaldinho', 2),
        makePreviewCard('Pedri', 3),
      ],
      action: openContracts,
    },
    {
      id: 'champions_penalty',
      title: 'Top Bin Challenge',
      series: 'Special Event',
      endsIn: 'Ends in: 6 day(s) 18 hr(s)',
      description: 'Strike the glowing upper corners for +3,000 GP bonus, confetti cannons, and screen shake.',
      footnote: '*Every goal counts toward your active Missions rewards.',
      titleColor: '#1CE5A0',
      previewPlayers: state.roster.slice(0, 4),
      action: () => launchMatch(false),
    },
    {
      id: 'daily_bonus_lap',
      title: 'Daily Bonus Lap',
      series: 'Login Campaign',
      endsIn: 'Resets in: 12 hr(s)',
      description: 'Take your Daily Penalty Kick to advance the 7-day reward track for Coins & GP.',
      footnote: '*Claim up to 500 Coins and 50,000 GP on Lap 7.',
      titleColor: '#FFD84D',
      previewPlayers: [
        makePreviewCard('Valverde', 0),
        makePreviewCard('Mahrez', 1),
        makePreviewCard('Saka', 2),
        makePreviewCard('Cancelo', 3),
      ],
      action: () => {
        soundEngine.playClick();
        setScreen('DAILY_GAME');
      },
    },
  ];

  // Auto-rotate carousel while on HOME
  useEffect(() => {
    if (screen !== 'HOME' || carouselPaused) return;
    const id = window.setInterval(() => {
      setEventIdx((prev) => (prev + 1) % slides.length);
    }, AUTO_ROTATE_MS);
    return () => window.clearInterval(id);
  }, [screen, carouselPaused, slides.length]);

  const currentSlide = slides[eventIdx];

  const topTabs: { id: AppScreen; label: string; dot?: boolean }[] = [
    { id: 'HOME', label: 'Home', dot: claimableMissions > 0 || dailyKickReady },
    { id: 'SHOP', label: 'Shop', dot: dailyShopReady },
    { id: 'ACADEMY', label: 'Academy' },
    { id: 'EXTRAS', label: 'Extras' },
  ];

  const isTopTabActive = (tabId: AppScreen) => {
    if (screen === tabId) return true;
    if (
      tabId === 'HOME' &&
      ['MY_TEAM', 'CONTRACTS', 'MISSIONS', 'DAILY_GAME', 'MATCH', 'FRIEND_MATCH'].includes(screen)
    ) {
      return true;
    }
    if (tabId === 'ACADEMY' && screen === 'TRAINING') return true;
    return false;
  };

  return (
    <div
      className={`h-[100dvh] w-full overflow-hidden relative flex flex-col text-[#FBF7FF] ${
        embedMode ? 'bg-[#0C0617]/82 backdrop-blur-sm' : 'ef-backdrop'
      }`}
    >
      {/* Subtle Live Stadium Background Texture (hidden in transparent ?embed=1 mode) */}
      {!embedMode && (
        <div className="fixed inset-0 z-0 pointer-events-none">
          <img
            src={activeStadium.image}
            alt={activeStadium.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-14 mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#25103B]/68 via-[#140B26]/74 to-[#090512]/92" />
        </div>
      )}

      {/* Top Currency & Utility Header (compact on mobile) */}
      <header className="relative z-30 w-full max-w-5xl mx-auto px-3 sm:px-6 pt-2.5 pb-1.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 sm:gap-5 min-w-0">
          {/* Gold Coins */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setScreen('SHOP');
            }}
            className="flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 group"
            title="eFootball Coins"
          >
            <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-br from-[#FFE047] to-[#D97706] border border-[#FFF3B0] flex items-center justify-center text-[9px] sm:text-[11px] font-display font-extrabold text-[#3B2300] shadow-[0_0_10px_rgba(255,208,38,0.4)]">
              C
            </span>
            <span className="font-display font-extrabold text-xs sm:text-sm text-white tabular-nums group-hover:text-[#FFD84D] transition-colors">
              {state.coins.toLocaleString()}
            </span>
          </button>

          {/* GP Balance */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setScreen('SHOP');
            }}
            className="flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 group"
            title="GP Balance"
          >
            <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-br from-[#CBD5E1] to-[#475569] border border-white/70 flex items-center justify-center text-[9px] sm:text-[11px] font-display font-extrabold text-[#0F172A]">
              G
            </span>
            <span className="font-display font-extrabold text-xs sm:text-sm text-white tabular-nums group-hover:text-[#1CE5A0] transition-colors">
              {state.gp.toLocaleString()}
            </span>
          </button>
        </div>

        {/* Right Utility Icons: Info, Profile, Gift, Bell, Sound */}
        <div className="flex items-center gap-0.5 sm:gap-2 shrink-0 relative">
          <button
            type="button"
            aria-label="Info"
            onClick={() => {
              soundEngine.playClick();
              setShowInfo(true);
            }}
            className="p-1.5 sm:p-2 rounded-full text-[#FFD84D] hover:bg-white/10 cursor-pointer transition-colors"
          >
            <Info className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <button
            type="button"
            aria-label="Manager Profile"
            onClick={() => {
              soundEngine.playClick();
              setScreen('EXTRAS');
            }}
            className="p-1.5 sm:p-2 rounded-full text-amber-100/80 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
          >
            <User className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <button
            type="button"
            aria-label="Daily Gifts"
            onClick={() => {
              soundEngine.playClick();
              setScreen('SHOP');
            }}
            className="relative p-1.5 sm:p-2 rounded-full text-amber-100/80 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
          >
            <Gift className="w-4 h-4 sm:w-5 sm:h-5" />
            {dailyShopReady && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#FF5AA2]" />
            )}
          </button>

          <button
            type="button"
            aria-label="Notifications"
            onClick={() => {
              soundEngine.playClick();
              setShowNotices((v) => !v);
              if (state.unreadNotices > 0) updateState({ unreadNotices: 0 });
            }}
            className="relative p-1.5 sm:p-2 rounded-full text-amber-100/80 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
          >
            <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
            {state.unreadNotices > 0 && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#FF5AA2]" />
            )}
          </button>

          <button
            type="button"
            aria-label={state.soundEnabled ? 'Mute sound' : 'Unmute sound'}
            onClick={() => {
              const next = !state.soundEnabled;
              updateState({ soundEnabled: next });
              if (next) setTimeout(() => soundEngine.playClick(), 30);
            }}
            className="p-1.5 sm:p-2 rounded-full text-amber-100/80 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
          >
            {state.soundEnabled ? (
              <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
            ) : (
              <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF6B4A]" />
            )}
          </button>

          <button
            type="button"
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            onClick={async () => {
              soundEngine.playClick();
              const active = await toggleFullscreen();
              setIsFullscreen(active);
            }}
            className="p-1.5 sm:p-2 rounded-full text-amber-100/80 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4 sm:w-5 sm:h-5" />
            ) : (
              <Maximize2 className="w-4 h-4 sm:w-5 sm:h-5" />
            )}
          </button>

          {showNotices && (
            <div className="absolute right-0 top-10 w-64 sm:w-72 ef-glass-panel rounded-2xl p-3.5 space-y-2 z-50 animate-pop-in">
              <div className="flex items-center justify-between">
                <span className="font-display font-extrabold text-xs sm:text-sm text-white">Club Notices</span>
                <button
                  type="button"
                  onClick={() => setShowNotices(false)}
                  className="text-amber-100/70 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="text-[11px] sm:text-xs text-amber-50/80 space-y-1.5">
                <p>• Show Time: Brazilian League neon cards are live in Contracts.</p>
                <p>• Top Bin Bonus: Score in the dashed upper corners for +3,000 GP.</p>
                <p>• Daily Game: Complete your kick today to unlock Lap {state.dailyLapStep + 1}.</p>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Segmented Rounded Pill Top Navigation Bar */}
      <nav aria-label="Main Navigation" className="relative z-20 w-full max-w-5xl mx-auto px-3 sm:px-6 pb-2.5 sm:pb-3.5">
        <div className="ef-pill-bar rounded-full p-0.5 sm:p-1 grid grid-cols-4 gap-0.5 sm:gap-1">
          {topTabs.map((tab) => {
            const active = isTopTabActive(tab.id);
            return (
              <button
                key={tab.id}
                type="button"
                onMouseEnter={() => soundEngine.playHover()}
                onClick={() => {
                  soundEngine.playClick();
                  setScreen(tab.id);
                }}
                className={`relative py-1.5 sm:py-2 px-1.5 sm:px-3 rounded-full font-display font-bold text-[11px] sm:text-sm cursor-pointer transition-colors whitespace-nowrap shrink-0 flex items-center justify-center ${
                  active ? 'ef-pill-active' : 'text-amber-50/80 hover:text-white hover:bg-white/6'
                }`}
              >
                {tab.label}
                {tab.dot && (
                  <span
                    className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ml-1 ${
                      active ? 'bg-orange-600' : 'bg-orange-400'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Content Stage (scrolls internally inside locked 100dvh game shell) */}
      <main className="relative z-10 flex-1 min-h-0 overflow-y-auto no-scrollbar w-full max-w-5xl mx-auto px-3 sm:px-6 pb-4 sm:pb-6 flex flex-col">
        {screen === 'HOME' && (
          <div className="w-full my-auto space-y-3 sm:space-y-4 animate-pop-in">
            {/* Auto-Rotating Show Time / Featured Event Banner (compact on mobile) */}
            <section
              aria-label="Featured Events"
              onMouseEnter={() => setCarouselPaused(true)}
              onMouseLeave={() => setCarouselPaused(false)}
              className="ef-event-banner relative rounded-2xl sm:rounded-3xl overflow-hidden min-h-[205px] sm:min-h-[255px] px-4 sm:px-8 py-4 sm:py-6 flex flex-col justify-between"
            >
              {/* Decorative diagonal light glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 w-60 h-60 sm:w-80 sm:h-80 rounded-full bg-[#FF7A45]/18 blur-3xl"
              />

              {/* Prev / Next Arrows */}
              <button
                type="button"
                aria-label="Previous event"
                onClick={() => {
                  soundEngine.playClick();
                  setEventIdx((i) => (i - 1 + slides.length) % slides.length);
                }}
                className="absolute left-1.5 sm:left-2.5 top-1/2 -translate-y-1/2 z-20 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-black/35 hover:bg-black/65 border border-white/15 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button
                type="button"
                aria-label="Next event"
                onClick={() => {
                  soundEngine.playClick();
                  setEventIdx((i) => (i + 1) % slides.length);
                }}
                className="absolute right-1.5 sm:right-2.5 top-1/2 -translate-y-1/2 z-20 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-black/35 hover:bg-black/65 border border-white/15 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>

              {/* Content Grid: Left Event Text + Right 4 Mini Dark-Neon Cards */}
              <div
                key={currentSlide.id}
                className="animate-event-slide relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-5 px-4 sm:px-5 my-auto"
              >
                <div className="space-y-1 sm:space-y-1.5 max-w-md">
                  <button
                    type="button"
                    onClick={currentSlide.action}
                    className="text-left group cursor-pointer"
                  >
                    <h1
                      className="font-display font-extrabold text-xl sm:text-3xl lg:text-[36px] leading-tight tracking-tight group-hover:brightness-110 transition-all"
                      style={{ color: currentSlide.titleColor }}
                    >
                      {currentSlide.title}
                    </h1>
                  </button>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] sm:text-xs font-display font-bold text-white/90">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-[#FFD84D]" />
                      {currentSlide.series}
                    </span>
                    <span className="text-amber-100/75 font-body font-normal">{currentSlide.endsIn}</span>
                  </div>
                  <p className="text-[11px] sm:text-sm text-amber-50/90 leading-snug sm:leading-relaxed">
                    {currentSlide.description}
                  </p>
                  <p className="hidden sm:block text-[10px] text-[#1CE5A0]/90 italic">{currentSlide.footnote}</p>
                </div>

                {/* 4 Angled Mini Dark-Neon Preview Player Cards (compact on mobile) */}
                <div className="flex items-center justify-center sm:justify-end gap-1.5 sm:gap-2 shrink-0">
                  {currentSlide.previewPlayers.map((player, idx) => (
                    <button
                      key={`${currentSlide.id}-${player.id}`}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        currentSlide.action();
                      }}
                      title={`${player.name} · ${player.position} ${player.ovr}`}
                      className={`${CARD_CLASS[player.rarity]} w-[58px] h-[84px] sm:w-[76px] sm:h-[112px] rounded-lg sm:rounded-xl p-1 sm:p-1.5 flex flex-col justify-between cursor-pointer transition-transform hover:-translate-y-1.5 hover:scale-105 shrink-0`}
                      style={{
                        transform: `perspective(500px) rotateY(-6deg) translateY(${idx % 2 === 0 ? '-2px' : '2px'})`,
                      }}
                    >
                      <div className="flex items-center justify-between text-white">
                        <span className="font-display font-extrabold text-[11px] sm:text-sm leading-none tabular-nums">
                          {player.ovr}
                        </span>
                        <span className="font-display font-bold text-[7px] sm:text-[9px] text-white/80">
                          {player.position}
                        </span>
                      </div>
                      <ChibiPortrait
                        player={player}
                        kitPrimary={activeKit.primary}
                        className="w-9 h-9 sm:w-12 sm:h-12 mx-auto -my-1"
                      />
                      <div className="text-center font-display font-bold text-[7px] sm:text-[9px] text-white truncate">
                        {player.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Bottom Progress Dots */}
              <div className="relative z-10 flex items-center justify-between gap-2 pt-3 px-4 sm:px-5">
                <div className="flex items-center gap-1.5 flex-1">
                  {slides.map((s, idx) => {
                    const active = idx === eventIdx;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        aria-label={`Show ${s.title}`}
                        onClick={() => {
                          soundEngine.playClick();
                          setEventIdx(idx);
                        }}
                        className="h-1 sm:h-1.5 flex-1 max-w-[48px] sm:max-w-[64px] rounded-full bg-white/20 overflow-hidden cursor-pointer"
                      >
                        {active && (
                          <div
                            key={`prog-${eventIdx}-${carouselPaused}`}
                            className={`h-full bg-[#FFD84D] ${
                              carouselPaused ? 'w-full' : 'animate-event-progress'
                            }`}
                          />
                        )}
                        {idx < eventIdx && <div className="h-full w-full bg-white/55" />}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[10px] sm:text-[11px] font-display text-amber-100/75 tabular-nums whitespace-nowrap">
                  Strength <strong className="text-[#FFD84D]">{collectiveStrength.toLocaleString()}</strong>
                </span>
              </div>
            </section>

            {/* Single Row of 5 Compact Colorful Rounded-Square Icon Tiles on Mobile & Desktop */}
            <section aria-label="Main Menu Tiles" className="grid grid-cols-5 gap-2 sm:gap-4 max-w-2xl sm:max-w-none mx-auto w-full">
              {/* 1. Match (opens Quick Match / Friend Match chooser) */}
              <button
                type="button"
                onMouseEnter={() => soundEngine.playHover()}
                onClick={() => {
                  soundEngine.playClick();
                  setShowMatchPicker(true);
                }}
                className="flex flex-col items-center gap-1.5 sm:gap-2 cursor-pointer group min-w-0"
              >
                <div className="ef-tile-match ef-tile-hover w-full aspect-square sm:aspect-[1.25/1] max-h-[82px] sm:max-h-[112px] rounded-[16px] sm:rounded-[22px] flex items-center justify-center">
                  <SoccerTileIcon />
                </div>
                <span className="font-display font-bold text-[10px] sm:text-xs text-white group-hover:text-[#FF8547] transition-colors whitespace-nowrap">
                  Match
                </span>
              </button>

              {/* 2. My Team */}
              <button
                type="button"
                onMouseEnter={() => soundEngine.playHover()}
                onClick={() => {
                  soundEngine.playClick();
                  setScreen('MY_TEAM');
                }}
                className="flex flex-col items-center gap-1.5 sm:gap-2 cursor-pointer group min-w-0"
              >
                <div className="ef-tile-team ef-tile-hover w-full aspect-square sm:aspect-[1.25/1] max-h-[82px] sm:max-h-[112px] rounded-[16px] sm:rounded-[22px] flex items-center justify-center text-white">
                  <div className="relative flex items-center justify-center">
                    <Shield className="w-6 h-6 sm:w-9 sm:h-9 fill-white stroke-white" />
                    <User className="w-3 h-3 sm:w-4 sm:h-4 text-[#059669] stroke-[2.6] absolute" />
                  </div>
                </div>
                <span className="font-display font-bold text-[10px] sm:text-xs text-white group-hover:text-[#27F2AC] transition-colors whitespace-nowrap">
                  My Team
                </span>
              </button>

              {/* 3. Contracts (with red count badge) */}
              <button
                type="button"
                onMouseEnter={() => soundEngine.playHover()}
                onClick={openContracts}
                className="flex flex-col items-center gap-1.5 sm:gap-2 cursor-pointer group min-w-0"
              >
                <div className="ef-tile-contracts ef-tile-hover relative w-full aspect-square sm:aspect-[1.25/1] max-h-[82px] sm:max-h-[112px] rounded-[16px] sm:rounded-[22px] flex items-center justify-center text-white">
                  <UserPlus className="w-6 h-6 sm:w-9 sm:h-9 stroke-[2.2]" />
                  {affordablePacksCount > 0 && (
                    <span className="absolute -top-1 -right-1 sm:-top-1.5 sm:-right-1.5 min-w-[18px] h-[18px] sm:min-w-[22px] sm:h-[22px] px-1 rounded-full bg-[#FF1F4B] border-2 border-[#140B26] text-white font-display font-extrabold text-[9px] sm:text-[11px] flex items-center justify-center shadow-lg tabular-nums">
                      {state.roster.length}
                    </span>
                  )}
                </div>
                <span className="font-display font-bold text-[10px] sm:text-xs text-white group-hover:text-[#FFE055] transition-colors whitespace-nowrap">
                  Contracts
                </span>
              </button>

              {/* 4. Missions */}
              <button
                type="button"
                onMouseEnter={() => soundEngine.playHover()}
                onClick={() => {
                  soundEngine.playClick();
                  setScreen('MISSIONS');
                }}
                className="flex flex-col items-center gap-1.5 sm:gap-2 cursor-pointer group min-w-0"
              >
                <div className="ef-tile-missions ef-tile-hover relative w-full aspect-square sm:aspect-[1.25/1] max-h-[82px] sm:max-h-[112px] rounded-[16px] sm:rounded-[22px] flex items-center justify-center text-white">
                  <Award className="w-6 h-6 sm:w-9 sm:h-9 stroke-[2.2]" />
                  {claimableMissions > 0 && (
                    <span className="absolute -top-1 -right-1 sm:-top-1.5 sm:-right-1.5 min-w-[18px] h-[18px] sm:min-w-[22px] sm:h-[22px] px-1 rounded-full bg-[#FF1F4B] border-2 border-[#140B26] text-white font-display font-extrabold text-[9px] sm:text-[11px] flex items-center justify-center shadow-lg tabular-nums">
                      {claimableMissions}
                    </span>
                  )}
                </div>
                <span className="font-display font-bold text-[10px] sm:text-xs text-white group-hover:text-[#56D5FF] transition-colors whitespace-nowrap">
                  Missions
                </span>
              </button>

              {/* 5. Daily Game */}
              <button
                type="button"
                onMouseEnter={() => soundEngine.playHover()}
                onClick={() => {
                  soundEngine.playClick();
                  setScreen('DAILY_GAME');
                }}
                className="flex flex-col items-center gap-1.5 sm:gap-2 cursor-pointer group min-w-0"
              >
                <div className="ef-tile-daily ef-tile-hover relative w-full aspect-square sm:aspect-[1.25/1] max-h-[82px] sm:max-h-[112px] rounded-[16px] sm:rounded-[22px] flex items-center justify-center text-white">
                  <Flag className="w-6 h-6 sm:w-9 sm:h-9 fill-white stroke-white" />
                  {dailyKickReady && (
                    <span className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#FF1F4B] border-2 border-[#140B26]" />
                  )}
                </div>
                <span className="font-display font-bold text-[10px] sm:text-xs text-white group-hover:text-[#FF5AA2] transition-colors whitespace-nowrap">
                  Daily
                </span>
              </button>
            </section>
          </div>
        )}

        {screen === 'SHOP' && (
          <ShopView
            state={state}
            onClaimDaily={handleClaimDailyShop}
            onTopUpCoins={handleTopUpCoins}
            onExchangeCoins={handleExchangeCoins}
            onBuyBall={handleBuyBall}
            onBack={() => setScreen('HOME')}
          />
        )}

        {screen === 'FRIEND_MATCH' && (
          <FriendMatchView
            state={state}
            onUpdate={updateState}
            onStartFriendMatch={() => {
              setState((prev) => ({
                ...prev,
                friendMatchesPlayed: prev.friendMatchesPlayed + 1,
              }));
              launchMatch(false, 'friend');
            }}
            onBack={() => setScreen('HOME')}
          />
        )}

        {screen === 'ACADEMY' && (
          <AcademyView
            onStartTraining={() => launchMatch(false, 'training')}
            onBack={() => setScreen('HOME')}
          />
        )}

        {screen === 'EXTRAS' && (
          <ExtrasView
            state={state}
            onUpdate={updateState}
            onReset={() => {
              setState(DEFAULT_CLUB_STATE);
              showToast('Club data reset');
            }}
            onBack={() => setScreen('HOME')}
          />
        )}

        {screen === 'MY_TEAM' && (
          <MyTeamView
            state={state}
            onSelectPlayer={(p) => setActivePlayerId(p.id)}
            onChangeFormation={(f) => updateState({ formation: f })}
            onChangeKit={(kitId) => updateState({ kitId })}
            onBack={() => setScreen('HOME')}
          />
        )}

        {screen === 'CONTRACTS' && (
          <ContractsView
            state={state}
            onBuyPack={handleBuyPack}
            onBack={() => setScreen('HOME')}
          />
        )}

        {screen === 'MISSIONS' && (
          <MissionsView
            state={state}
            onClaimMission={handleClaimMission}
            onBack={() => setScreen('HOME')}
          />
        )}

        {screen === 'DAILY_GAME' && (
          <DailyGameView
            state={state}
            onPlayDailyKick={() => launchMatch(true)}
            onClaimStep={handleClaimDailyStep}
            onBack={() => setScreen('HOME')}
          />
        )}

        {(screen === 'MATCH' || screen === 'TRAINING') && (
          <PenaltyArena
            state={state}
            isTraining={screen === 'TRAINING'}
            isDailyKick={screen === 'MATCH' && isDailyKickMatch}
            onReward={handleMatchReward}
            onExitMenu={() => {
              setIsDailyKickMatch(false);
              setScreen('HOME');
            }}
          />
        )}
      </main>

      {/* Modals */}
      {activePlayer && (
        <PlayerDetailModal
          player={activePlayer}
          kitPrimary={activeKit.primary}
          gp={state.gp}
          isStarter={state.lineupIds.includes(activePlayer.id)}
          starters={starters.map((s) => ({ slotIndex: s.slot.slotIndex, player: s.player }))}
          onUpgrade={handleUpgradePlayer}
          onSwapIntoSlot={handleSwapIntoSlot}
          onClose={() => setActivePlayerId(null)}
        />
      )}

      {revealedPack && (
        <PackOpeningModal
          player={revealedPack.player}
          kitPrimary={activeKit.primary}
          canOpenAnother={canAffordRevealedPack}
          onClose={() => setRevealedPack(null)}
          onInspect={(p) => {
            setRevealedPack(null);
            setActivePlayerId(p.id);
          }}
          onOpenAnother={() => {
            const pKey = revealedPack.packKey;
            setRevealedPack(null);
            setTimeout(() => handleBuyPack(pKey), 80);
          }}
        />
      )}

      {showMatchPicker && (
        <div className="fixed inset-0 z-50 bg-[#0C0617]/84 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="ef-glass-panel rounded-3xl p-5 max-w-sm w-full space-y-3.5 animate-pop-in">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-lg text-white">Choose Match Mode</h3>
              <button
                type="button"
                onClick={() => setShowMatchPicker(false)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowMatchPicker(false);
                launchMatch(false);
              }}
              className="w-full p-3.5 rounded-2xl ef-tile-match text-white flex items-center justify-between gap-3 cursor-pointer ef-tile-hover text-left"
            >
              <div>
                <div className="font-display font-extrabold text-sm sm:text-base">Quick Shootout</div>
                <div className="text-[11px] text-white/85">5-kick penalty match vs AI keeper</div>
              </div>
              <Play className="w-6 h-6 fill-white shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowMatchPicker(false);
                setScreen('FRIEND_MATCH');
              }}
              className="w-full p-3.5 rounded-2xl ef-tile-team text-white flex items-center justify-between gap-3 cursor-pointer ef-tile-hover text-left"
            >
              <div>
                <div className="font-display font-extrabold text-sm sm:text-base">Friend Match</div>
                <div className="text-[11px] text-white/85">Create or join a private room code</div>
              </div>
              <Users className="w-6 h-6 shrink-0" />
            </button>
          </div>
        </div>
      )}

      {showInfo && (
        <div className="fixed inset-0 z-50 bg-[#0C0617]/86 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="ef-glass-panel rounded-3xl p-6 max-w-md w-full space-y-4 animate-pop-in">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-xl text-white">Club Guide</h3>
              <button
                type="button"
                onClick={() => setShowInfo(false)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-sm text-amber-50/85 leading-relaxed">
              <p>
                <strong className="text-[#FF8547]">Match:</strong> Play a 5-kick penalty shootout. Aim inside the dashed upper corners for Top Bin bonuses (+3,000 GP), confetti cannons, and screen shake.
              </p>
              <p>
                <strong className="text-[#27F2AC]">My Team:</strong> View your tactical Game Plan, switch formations, change kits, and level up dark-neon cards.
              </p>
              <p>
                <strong className="text-[#FFE055]">Contracts:</strong> Spend GP to draw Highlight, Gold, Show Time, and Epic Legend players.
              </p>
              <p>
                <strong className="text-[#56D5FF]">Missions & Daily Game:</strong> Track goals, Top Bin strikes, and daily kicks for free Coins and GP.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowInfo(false)}
              className="ef-btn-cyan w-full py-2.5 rounded-xl font-display font-extrabold text-sm cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}

      {/* Subtle Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#160D26]/95 border border-[#FFD84D]/60 shadow-[0_10px_30px_rgba(0,0,0,0.6)] font-display font-bold text-xs sm:text-sm text-[#FFD84D] whitespace-nowrap animate-pop-in">
          {toast}
        </div>
      )}
    </div>
  );
}
