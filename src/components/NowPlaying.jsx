import React from "react";
import { Users, Radio, Music2 } from "lucide-react";
import { useShoutcast } from "@/lib/ShoutcastContext";
import { Image } from "@/components/ui/image";
import { parseSongTitle } from "@/lib/shoutcast";
import EqualizerBars from "@/components/EqualizerBars";

export default function NowPlaying() {
  const {
    currentSong,
    albumArt,
    listeners,
    isLive,
    config,
    mode,
    currentTrack,
    isPlaying,
  } = useShoutcast();
  const { artist, title } = parseSongTitle(currentSong);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-2xl p-6 sm:p-8">
      {/* Neon ambient glows */}
      <div className="absolute -top-32 -right-32 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl" />
      <div className="absolute -bottom-32 -left-32 h-72 w-72 rounded-full bg-indigo-500/15 blur-3xl" />
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/[0.04] to-transparent" />

      <div className="relative flex flex-col items-center gap-6 sm:flex-row sm:items-center">
        {/* Album Art */}
        <div className="relative h-44 w-44 flex-shrink-0">
          <div className="absolute -inset-1 rounded-3xl bg-gradient-to-br from-cyan-400/40 to-indigo-500/40 blur-md opacity-60" />
          <div className="relative h-full w-full overflow-hidden rounded-3xl bg-cyan-400/10 ring-1 ring-white/20 shadow-2xl">
            {albumArt ? (
              <Image
                src={albumArt}
                alt={title}
                className="h-full w-full"
                fittingType="fill"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Radio className="h-16 w-16 text-cyan-400/30" />
              </div>
            )}
          </div>

          {/* Badge */}
          <div className="absolute top-3 left-3 z-10">
            {isLive ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/90 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-red-500/30">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                Ao Vivo
              </span>
            ) : mode === "autodj" ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-400/90 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-[#0a0a0f] shadow-lg shadow-cyan-400/30">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0a0a0f]" />
                Auto DJ
              </span>
            ) : null}
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-3 mb-3">
            <EqualizerBars active={isPlaying} bars={5} height={20} barWidth={3} />
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400 neon-text">
              Tocando Agora
            </p>
          </div>
          <h2 className="text-2xl font-bold text-slate-100 sm:text-3xl truncate">
            {title}
          </h2>
          <p className="mt-1 text-lg text-slate-400 truncate">
            {artist || config?.station_name || "MusicMix"}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
            {isLive && (
              <div className="flex items-center gap-2 rounded-full bg-white/5 backdrop-blur-sm border border-white/10 px-4 py-2">
                <Users className="h-4 w-4 text-cyan-400" />
                <span className="text-sm font-medium text-slate-300">
                  {listeners} ouvinte{listeners !== 1 ? "s" : ""} conectado
                  {listeners !== 1 ? "s" : ""}
                </span>
              </div>
            )}
            <div className="flex items-center gap-2 rounded-full bg-white/5 backdrop-blur-sm border border-white/10 px-4 py-2">
              <Music2 className="h-4 w-4 text-indigo-400" />
              <span className="text-sm font-medium text-slate-300">
                {mode === "autodj" && currentTrack
                  ? currentTrack.title
                  : config?.station_name || "MusicMix"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}