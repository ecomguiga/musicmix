import React from "react";
import { Play, Pause, Volume2, VolumeX, Users, Radio } from "lucide-react";
import { useShoutcast } from "@/lib/ShoutcastContext";
import { Image } from "@/components/ui/image";
import { parseSongTitle } from "@/lib/shoutcast";
import EqualizerBars from "@/components/EqualizerBars";

export default function FloatingPlayer() {
  const {
    isPlaying,
    togglePlay,
    volume,
    changeVolume,
    currentSong,
    albumArt,
    listeners,
    isLive,
    config,
    streamUrl,
    mode,
    currentTrack,
  } = useShoutcast();

  const { artist, title } = parseSongTitle(currentSong);
  const hasStream = !!streamUrl;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#0d0d14]/80 backdrop-blur-2xl shadow-[0_-10px_40px_rgba(0,212,255,0.08)]">
      {/* Glow line */}
      <div className="h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center gap-4">
          {/* Album Art + Song Info */}
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg bg-cyan-400/10 ring-1 ring-white/10">
              {albumArt ? (
                <Image
                  src={albumArt}
                  alt={title}
                  className="h-full w-full"
                  fittingType="fill"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <Radio className="h-5 w-5 text-cyan-400/60" />
                </div>
              )}
              {isLive && (
                <div className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-red-500 ring-2 ring-[#0d0d14]">
                  <div className="absolute inset-0 animate-ping rounded-full bg-red-500 opacity-75" />
                </div>
              )}
              {mode === "autodj" && !isLive && (
                <div className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-cyan-400 ring-2 ring-[#0d0d14]" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                {isLive ? (
                  <span className="inline-flex items-center gap-1 rounded bg-red-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-400">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
                    Ao Vivo
                  </span>
                ) : mode === "autodj" ? (
                  <span className="inline-flex items-center gap-1 rounded bg-cyan-400/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                    Auto DJ
                  </span>
                ) : null}
                {isPlaying && (
                  <EqualizerBars active={true} bars={4} height={14} barWidth={2} />
                )}
                <p className="truncate text-sm font-semibold text-slate-100">
                  {title}
                </p>
              </div>
              <p className="truncate text-xs text-slate-400">
                {artist || config?.station_name || "MusicMix"}
              </p>
            </div>
          </div>

          {/* Play/Pause */}
          <button
            onClick={togglePlay}
            disabled={!hasStream}
            className="group relative flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-cyan-400 text-[#0a0a0f] transition-transform hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <div className="absolute inset-0 rounded-full bg-cyan-400 blur-md opacity-40 group-hover:opacity-60 transition-opacity" />
            {isPlaying ? (
              <Pause className="relative h-5 w-5" fill="currentColor" />
            ) : (
              <Play className="relative h-5 w-5 translate-x-0.5" fill="currentColor" />
            )}
          </button>

          {/* Volume + Listeners */}
          <div className="hidden sm:flex flex-shrink-0 items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => changeVolume(volume > 0 ? 0 : 0.8)}
                className="text-slate-400 hover:text-slate-100 transition-colors"
              >
                {volume > 0 ? (
                  <Volume2 className="h-5 w-5" />
                ) : (
                  <VolumeX className="h-5 w-5" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={(e) => changeVolume(parseFloat(e.target.value))}
                className="h-1.5 w-24 cursor-pointer appearance-none rounded-full bg-slate-700 accent-cyan-400"
                style={{
                  background: `linear-gradient(to right, rgb(34 211 238) ${volume * 100}%, rgb(51 65 85) ${volume * 100}%)`,
                }}
              />
            </div>

            {isLive && (
              <div className="flex items-center gap-1.5 text-slate-400">
                <Users className="h-4 w-4" />
                <span className="text-sm font-medium tabular-nums">
                  {listeners}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}