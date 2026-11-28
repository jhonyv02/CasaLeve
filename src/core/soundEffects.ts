export type CasaLeveSoundType = 'achievement' | 'task' | 'badge' | 'victory';

const SOUND_PATHS: Record<CasaLeveSoundType, string> = {
  achievement: '/assets/aistudio/casaleve_conquista_fbb525f2.mp3',
  task: '/assets/aistudio/casaleve_tarefa_abc1677c.mp3',
  badge: '/assets/aistudio/casaleve_medalha__3__006d0392.mp3',
  victory: '/assets/aistudio/casaleve_vitoria_d8338818.mp3',
};

const playedEventKeys = new Set<string>();
const audioCache: Partial<Record<CasaLeveSoundType, HTMLAudioElement>> = {};

export function triggerHapticFeedback(enabled: boolean, pattern: number | number[] = 18): void {
  if (!enabled || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore vibration errors on unsupported devices
  }
}

export function playCasaLeveSound(params: {
  type: CasaLeveSoundType;
  eventKey?: string;
  soundEnabled: boolean;
  volume?: number;
  vibrationEnabled?: boolean;
  vibrationPattern?: number | number[];
}): boolean {
  const {
    type,
    eventKey,
    soundEnabled,
    volume = 0.75,
    vibrationEnabled = false,
    vibrationPattern = type === 'task' ? 14 : [25, 40, 35],
  } = params;

  if (eventKey) {
    if (playedEventKeys.has(eventKey)) {
      return false;
    }
    playedEventKeys.add(eventKey);
    if (playedEventKeys.size > 500) {
      const first = playedEventKeys.values().next().value;
      if (first) playedEventKeys.delete(first);
    }
  }

  triggerHapticFeedback(vibrationEnabled, vibrationPattern);

  if (!soundEnabled || typeof window === 'undefined' || typeof Audio === 'undefined') {
    return false;
  }

  try {
    // Stop earlier effects so simultaneous rewards never overlap.
    for (const cached of Object.values(audioCache)) if (cached && !cached.paused) cached.pause();
    const src = SOUND_PATHS[type];
    let audio = audioCache[type];
    if (!audio) {
      audio = new Audio(src);
      audio.preload = 'auto';
      audioCache[type] = audio;
    }
    audio.volume = Math.max(0, Math.min(1, volume));
    audio.currentTime = 0;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Silently ignore browser autoplay block until next user gesture
      });
    }
    return true;
  } catch {
    return false;
  }
}

export function clearPlayedSoundCacheForTest(): void {
  playedEventKeys.clear();
}
