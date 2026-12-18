import type { AppScreen, ClubState } from '../data/clubData';

export type HubEventType =
  | 'HUB_READY'
  | 'HUB_STATE_UPDATED'
  | 'HUB_START_MATCH'
  | 'HUB_SETTINGS_CHANGED'
  | 'HUB_SCREEN_CHANGED';

export type HostCommandType =
  | 'GAME_SET_CURRENCY'
  | 'GAME_MATCH_RESULT'
  | 'GAME_OPEN_SCREEN';

export interface HubMessage<T = unknown> {
  source: 'football-hub';
  type: HubEventType;
  payload: T;
  timestamp: number;
}

export interface HostCommand {
  source: 'host-game';
  type: HostCommandType;
  payload?: Record<string, unknown>;
}

export interface HostCommandHandlers {
  onSetCurrency?: (data: { coins?: number; gp?: number }) => void;
  onMatchResult?: (data: {
    gpEarned?: number;
    won?: boolean;
    goals?: number;
    topCorners?: number;
  }) => void;
  onOpenScreen?: (screen: AppScreen) => void;
}

const VALID_SCREENS: AppScreen[] = [
  'HOME',
  'SHOP',
  'ACADEMY',
  'EXTRAS',
  'MATCH',
  'FRIEND_MATCH',
  'MY_TEAM',
  'CONTRACTS',
  'MISSIONS',
  'DAILY_GAME',
  'TRAINING',
];

export function isEmbedMode(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('embed') === '1' || params.get('mode') === 'embed';
  } catch {
    return false;
  }
}

export function emitGameEvent<T>(type: HubEventType, payload: T): void {
  const message: HubMessage<T> = {
    source: 'football-hub',
    type,
    payload,
    timestamp: Date.now(),
  };

  try {
    window.dispatchEvent(new CustomEvent(`football-hub:${type}`, { detail: message }));
  } catch {
    // Ignore dispatch issues
  }

  try {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(message, '*');
    }
  } catch {
    // Ignore cross-origin sandbox restrictions
  }
}

export function buildMatchPayload(
  state: ClubState,
  mode: 'quick' | 'daily' | 'training' | 'friend',
  extra?: { roomCode?: string }
) {
  return {
    mode,
    roomCode: extra?.roomCode ?? null,
    clubName: state.clubName,
    managerName: state.managerName,
    playerId: state.playerId,
    difficulty: state.difficulty,
    stadiumId: state.stadiumId,
    ballId: state.ballId,
    kitId: state.kitId,
    formation: state.formation,
    lineupIds: state.lineupIds,
    settings: {
      graphicsQuality: state.graphicsQuality,
      frameRate: state.frameRate,
      pitchShadows: state.pitchShadows,
      soundEnabled: state.soundEnabled,
      sfxVolume: state.sfxVolume,
      commentaryLang: state.commentaryLang,
      commentaryVolume: state.commentaryVolume,
      crowdEnabled: state.crowdEnabled,
    },
  };
}

export function subscribeHostCommands(handlers: HostCommandHandlers): () => void {
  const onMessage = (event: MessageEvent) => {
    const data = event.data as Partial<HostCommand> | null;
    if (!data || data.source !== 'host-game' || !data.type) return;

    const payload = data.payload ?? {};

    if (data.type === 'GAME_SET_CURRENCY' && handlers.onSetCurrency) {
      handlers.onSetCurrency({
        coins: typeof payload.coins === 'number' ? Math.max(0, Math.floor(payload.coins)) : undefined,
        gp: typeof payload.gp === 'number' ? Math.max(0, Math.floor(payload.gp)) : undefined,
      });
    } else if (data.type === 'GAME_MATCH_RESULT' && handlers.onMatchResult) {
      handlers.onMatchResult({
        gpEarned: typeof payload.gpEarned === 'number' ? Math.max(0, Math.floor(payload.gpEarned)) : 0,
        won: Boolean(payload.won),
        goals: typeof payload.goals === 'number' ? Math.max(0, Math.floor(payload.goals)) : 0,
        topCorners: typeof payload.topCorners === 'number' ? Math.max(0, Math.floor(payload.topCorners)) : 0,
      });
    } else if (data.type === 'GAME_OPEN_SCREEN' && handlers.onOpenScreen) {
      const target = payload.screen as AppScreen;
      if (VALID_SCREENS.includes(target)) {
        handlers.onOpenScreen(target);
      }
    }
  };

  window.addEventListener('message', onMessage);
  return () => window.removeEventListener('message', onMessage);
}

export async function toggleFullscreen(): Promise<boolean> {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      return true;
    }
    await document.exitFullscreen();
    return false;
  } catch {
    return Boolean(document.fullscreenElement);
  }
}
