import React, { useEffect, useRef, memo, useCallback, useMemo } from "react";
import YouTube, { YouTubeProps, YouTubePlayer } from "react-youtube";
import { MAX_STUDY_DELTA_SECONDS } from "@/lib/study-activity";

export interface StudyDeltaHandlers {
  flush: () => number;
  restore: (seconds: number) => void;
}

export interface VideoProgressCallbackOptions {
  force?: boolean;
  studiedSecondsDelta?: number;
  keepalive?: boolean;
}

interface VideoPlayerProps {
  videoId: string;
  initialTimestamp?: number;
  onReady: (player: YouTubePlayer) => void;
  onProgress: (time: number, options?: VideoProgressCallbackOptions) => void;
  onRegisterDeltaHandlers?: (handlers: StudyDeltaHandlers | null) => void;
  isReadingMode?: boolean;
}

const MAX_SEGMENT_MS = MAX_STUDY_DELTA_SECONDS * 1000;

const VideoPlayer = memo(
  ({
    videoId,
    initialTimestamp,
    onReady,
    onProgress,
    onRegisterDeltaHandlers,
    isReadingMode = false,
  }: VideoPlayerProps) => {
    const playerRef = useRef<YouTubePlayer | null>(null);
    const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const previousPlaybackRateRef = useRef<number>(1);
    const isSoftPausedRef = useRef(false);

    // Wall-clock playback tracking (immune to forward seeks and playback speed)
    const isPlayingRef = useRef(false);
    const playSegmentStartMsRef = useRef<number | null>(null);
    const accumulatedSecondsRef = useRef(0);

    // Freeze videoId and initialTimestamp to prevent updates during lifecycle
    const videoIdRef = useRef(videoId);
    const initialTimestampRef = useRef(initialTimestamp);

    // Store callbacks in refs to avoid re-creating handlers
    const onReadyRef = useRef(onReady);
    const onProgressRef = useRef(onProgress);
    const onRegisterDeltaHandlersRef = useRef(onRegisterDeltaHandlers);

    useEffect(() => {
      onReadyRef.current = onReady;
      onProgressRef.current = onProgress;
      onRegisterDeltaHandlersRef.current = onRegisterDeltaHandlers;
    }, [onReady, onProgress, onRegisterDeltaHandlers]);

    const consumeElapsedDelta = useCallback(() => {
      if (playSegmentStartMsRef.current !== null) {
        const elapsedMs = Math.min(
          Math.max(0, Date.now() - playSegmentStartMsRef.current),
          MAX_SEGMENT_MS
        );
        accumulatedSecondsRef.current += elapsedMs / 1000;
        playSegmentStartMsRef.current = isPlayingRef.current ? Date.now() : null;
      }

      const wholeSeconds = Math.floor(accumulatedSecondsRef.current);
      if (wholeSeconds > 0) {
        accumulatedSecondsRef.current -= wholeSeconds;
      }
      return Math.min(wholeSeconds, MAX_STUDY_DELTA_SECONDS);
    }, []);

    const restoreStudyDelta = useCallback((seconds: number) => {
      if (Number.isFinite(seconds) && seconds > 0) {
        accumulatedSecondsRef.current += seconds;
      }
    }, []);

    // Register flush/restore handlers and flush remaining seconds on unmount
    useEffect(() => {
      const register = onRegisterDeltaHandlersRef.current;
      register?.({
        flush: consumeElapsedDelta,
        restore: restoreStudyDelta,
      });

      return () => {
        if (progressIntervalRef.current) {
          clearInterval(progressIntervalRef.current);
          progressIntervalRef.current = null;
        }

        const pendingPlaying = isPlayingRef.current;
        isPlayingRef.current = false;
        const delta = consumeElapsedDelta();

        if ((pendingPlaying || delta > 0) && delta > 0) {
          let currentTime = 0;
          try {
            const t = playerRef.current?.getCurrentTime?.();
            if (typeof t === "number" && Number.isFinite(t)) {
              currentTime = t;
            }
          } catch {
            currentTime = 0;
          }
          onProgressRef.current?.(currentTime, {
            force: true,
            studiedSecondsDelta: delta,
            keepalive: true,
          });
        }

        onRegisterDeltaHandlersRef.current?.(null);
      };
    }, [consumeElapsedDelta, restoreStudyDelta]);

    const handleReady = useCallback((event: { target: YouTubePlayer }) => {
      playerRef.current = event.target;
      if (onReadyRef.current) onReadyRef.current(event.target);
    }, []);

    const handleStateChange = useCallback(
      (event: { data: number; target: YouTubePlayer }) => {
        // 1 = Playing, 2 = Paused, 0 = Ended, 3 = Buffering, -1 = Unstarted, 5 = Cued
        if (event.data === 1) {
          if (isPlayingRef.current && playSegmentStartMsRef.current !== null) {
            // Preserve any elapsed time if YouTube re-emits Playing
            const elapsedMs = Math.min(
              Math.max(0, Date.now() - playSegmentStartMsRef.current),
              MAX_SEGMENT_MS
            );
            accumulatedSecondsRef.current += elapsedMs / 1000;
          }
          isPlayingRef.current = true;
          playSegmentStartMsRef.current = Date.now();

          if (progressIntervalRef.current)
            clearInterval(progressIntervalRef.current);
          progressIntervalRef.current = setInterval(() => {
            const currentTime = event.target.getCurrentTime();
            const delta = consumeElapsedDelta();
            if (onProgressRef.current) {
              onProgressRef.current(currentTime, {
                studiedSecondsDelta: delta,
              });
            }
          }, 20000);
        } else {
          // Clear interval, stop wall-clock timer, and save immediately
          if (progressIntervalRef.current) {
            clearInterval(progressIntervalRef.current);
            progressIntervalRef.current = null;
          }
          isPlayingRef.current = false;
          const delta = consumeElapsedDelta();

          if (
            event.target &&
            typeof event.target.getCurrentTime === "function"
          ) {
            const currentTime = event.target.getCurrentTime();
            if (onProgressRef.current) {
              onProgressRef.current(currentTime, {
                force: true,
                studiedSecondsDelta: delta,
              });
            }
          } else if (delta > 0) {
            restoreStudyDelta(delta);
          }
        }
      },
      [consumeElapsedDelta, restoreStudyDelta]
    );

    // Handle reading mode (soft pause)
    useEffect(() => {
      const player = playerRef.current;
      if (!player || typeof player.getPlaybackRate !== "function") return;

      if (isReadingMode) {
        if (player.getPlayerState() === 1) {
          const currentRate = player.getPlaybackRate();
          previousPlaybackRateRef.current = currentRate;
          player.setPlaybackRate(0);
          isSoftPausedRef.current = true;
        }
      } else if (isSoftPausedRef.current) {
        player.setPlaybackRate(previousPlaybackRateRef.current);
        isSoftPausedRef.current = false;
      }
    }, [isReadingMode]);

    const opts: YouTubeProps["opts"] = useMemo(
      () => ({
        height: "100%",
        width: "100%",
        host: "https://www.youtube-nocookie.com",
        playerVars: {
          autoplay: 0,
          modestbranding: 1,
          rel: 0,
          iv_load_policy: 3, // Hide video annotations
          fs: 1, // Allow fullscreen
          start:
            initialTimestampRef.current && initialTimestampRef.current > 0
              ? Math.floor(initialTimestampRef.current)
              : undefined,
        },
      }),
      []
    );

    return (
      <div className="w-full h-full">
        <YouTube
          videoId={videoIdRef.current}
          opts={opts}
          onReady={handleReady}
          onStateChange={handleStateChange}
          className="h-full w-full"
          iframeClassName="h-full w-full rounded-lg"
        />
      </div>
    );
  },
  (prevProps, nextProps) => {
    // Only re-render if videoId changes.
    return prevProps.videoId === nextProps.videoId;
  }
);

VideoPlayer.displayName = "VideoPlayer";

export default VideoPlayer;
