'use client';

const VIDEO_PLAY_EVENT = 'sayn:video-play';

let activeVideoPlayerId: string | null = null;

/**
 * Announces that `playerId` has started playing so every other video
 * instance across the page can pause immediately.
 */
export function announceVideoPlay(playerId: string): void {
  activeVideoPlayerId = playerId;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent<{ playerId: string }>(VIDEO_PLAY_EVENT, {
        detail: { playerId },
      })
    );
  }
}

/**
 * Clears the global active player marker when `playerId` pauses or unmounts.
 */
export function announceVideoPause(playerId: string): void {
  if (activeVideoPlayerId === playerId) {
    activeVideoPlayerId = null;
  }
}

/**
 * Returns the currently active playing video ID, if any.
 */
export function getActiveVideoPlayerId(): string | null {
  return activeVideoPlayerId;
}

/**
 * Subscribes to playback events from any other video player and invokes
 * `onOtherPlay` when a different `playerId` begins playing.
 */
export function subscribeToOtherVideoPlay(
  myPlayerId: string,
  onOtherPlay: () => void
): () => void {
  if (typeof window === 'undefined') return () => {};

  const handler = (event: Event) => {
    const customEvent = event as CustomEvent<{ playerId?: string }>;
    const playingId = customEvent.detail?.playerId;
    if (playingId && playingId !== myPlayerId) {
      onOtherPlay();
    }
  };

  window.addEventListener(VIDEO_PLAY_EVENT, handler);
  return () => window.removeEventListener(VIDEO_PLAY_EVENT, handler);
}
