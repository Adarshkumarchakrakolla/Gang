import { createAudioPlayer, setAudioModeAsync, AudioPlayer } from 'expo-audio';

export type SoundEffect = 'tap' | 'pop' | 'success' | 'send' | 'modal' | 'error';

const SOUND_ASSETS: Record<SoundEffect, any> = {
  tap: require('../assets/sounds/tap.wav'),
  pop: require('../assets/sounds/pop.wav'),
  success: require('../assets/sounds/success.wav'),
  send: require('../assets/sounds/send.wav'),
  modal: require('../assets/sounds/modal.wav'),
  error: require('../assets/sounds/error.wav'),
};

class SoundManager {
  private players: Map<SoundEffect, AudioPlayer> = new Map();
  private muted: boolean = false;
  private initialized: boolean = false;

  private async ensureInitialized() {
    if (this.initialized) return;
    try {
      await setAudioModeAsync({
        playsInSilentMode: false,
        interruptionMode: 'mixWithOthers',
      });
      this.initialized = true;
    } catch {
      // Graceful fallback if audio session setup fails or running in tests
      this.initialized = true;
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  public async play(effect: SoundEffect): Promise<void> {
    if (this.muted) return;

    try {
      await this.ensureInitialized();

      let player = this.players.get(effect);
      if (!player) {
        const asset = SOUND_ASSETS[effect];
        if (!asset) return;
        player = createAudioPlayer(asset);
        this.players.set(effect, player);
      }

      if (player) {
        // Rewind to beginning and play
        try {
          await player.seekTo(0);
        } catch {
          // seekTo may fail if not supported yet on player
        }
        player.play();
      }
    } catch {
      // Audio playback should never crash user interaction
    }
  }

  public cleanup() {
    this.players.forEach((player) => {
      try {
        player.release();
      } catch {
        // ignore cleanup error
      }
    });
    this.players.clear();
  }
}

export const soundManager = new SoundManager();

/**
 * Convenient helper to trigger a UI sound effect safely.
 */
export function playSound(effect: SoundEffect): void {
  soundManager.play(effect).catch(() => {});
}
