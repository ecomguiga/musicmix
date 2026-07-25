const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  useCallback,
} from "react";

import {
  buildStreamUrl,
  fetchShoutcastStats,
  fetchAlbumArt,
} from "@/lib/shoutcast";

const ShoutcastContext = createContext(null);

const FALLBACK_CONFIG = {
  station_name: "MusicMix",
  slogan: "A melhor música está aqui",
  autodj_enabled: false,
};

export function ShoutcastProvider({ children }) {
  const [config, setConfig] = useState(null);
  const [stats, setStats] = useState(null);
  const [albumArt, setAlbumArt] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [currentTrack, setCurrentTrack] = useState(null);
  const audioRef = useRef(null);
  const activeUrlRef = useRef(null);

  // Load station config + subscribe to changes (real-time toggle sync)
  useEffect(() => {
    let active = true;
    const loadConfig = () => {
      db.entities.StationConfig
        .list()
        .then((configs) => {
          if (!active) return;
          if (configs && configs.length > 0) setConfig(configs[0]);
          else setConfig(FALLBACK_CONFIG);
        })
        .catch(() => active && setConfig(FALLBACK_CONFIG))
        .finally(() => active && setLoadingConfig(false));
    };
    loadConfig();
    const unsubscribe = db.entities.StationConfig.subscribe(() => loadConfig());
    return () => {
      active = false;
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, []);

  const autodjEnabled = config?.autodj_enabled ?? false;
  const isLiveAvailable = !!(config?.shoutcast_ip && stats?.isLive);
  const mode = isLiveAvailable ? "live" : autodjEnabled ? "autodj" : "idle";

  // Poll Shoutcast stats every 15 seconds
  useEffect(() => {
    if (!config || !config.shoutcast_ip) return;
    let active = true;
    const poll = async () => {
      const s = await fetchShoutcastStats(config);
      if (active && s) setStats(s);
    };
    poll();
    const interval = setInterval(poll, 15000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [config]);

  // Auto DJ: fetch next track (oldest played_at first, never-played = highest priority)
  const fetchNextTrack = useCallback(async () => {
    try {
      const tracks = await db.entities.AutoDJTrack.list("played_at", 100);
      const sorted = [...(tracks || [])].sort((a, b) => {
        if (!a.played_at && !b.played_at) return 0;
        if (!a.played_at) return -1;
        if (!b.played_at) return 1;
        return new Date(a.played_at) - new Date(b.played_at);
      });
      const next = sorted[0];
      if (next) {
        await db.entities.AutoDJTrack.update(next.id, {
          played_at: new Date().toISOString(),
        });
        setCurrentTrack(next);
        return next;
      }
      setCurrentTrack(null);
      return null;
    } catch {
      return null;
    }
  }, []);

  // Fetch album art (live song or auto-DJ track)
  useEffect(() => {
    let cancelled = false;
    const songForArt = isLiveAvailable
      ? stats?.currentSong
      : currentTrack
      ? `${currentTrack.artist || ""} ${currentTrack.title || ""}`.trim()
      : null;
    if (!songForArt) {
      setAlbumArt(null);
      return;
    }
    fetchAlbumArt(songForArt).then((url) => {
      if (!cancelled) setAlbumArt(url);
    });
    return () => {
      cancelled = true;
    };
  }, [stats?.currentSong, currentTrack, isLiveAvailable]);

  const playAudio = useCallback(
    (url) => {
      const audio = audioRef.current;
      if (!audio || !url) return;
      audio.src = url;
      activeUrlRef.current = url;
      audio.volume = volume;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    },
    [volume]
  );

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }
    if (mode === "live") {
      const url = buildStreamUrl(config);
      if (url) playAudio(url);
    } else if (mode === "autodj") {
      if (currentTrack?.file_url) {
        if (activeUrlRef.current === currentTrack.file_url) {
          audio.play().then(() => setIsPlaying(true)).catch(() => {});
        } else {
          playAudio(currentTrack.file_url);
        }
      } else {
        fetchNextTrack().then((track) => {
          if (track) playAudio(track.file_url);
        });
      }
    }
  }, [isPlaying, mode, config, currentTrack, playAudio, fetchNextTrack]);

  // Auto-DJ loop: when a track ends, fetch and play the next one
  const handleTrackEnded = useCallback(() => {
    if (mode === "autodj") {
      fetchNextTrack().then((track) => {
        if (track) playAudio(track.file_url);
      });
    }
  }, [mode, fetchNextTrack, playAudio]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.addEventListener("ended", handleTrackEnded);
    return () => audio.removeEventListener("ended", handleTrackEnded);
  }, [handleTrackEnded]);

  const changeVolume = useCallback((v) => {
    setVolume(v);
    if (audioRef.current) audioRef.current.volume = v;
  }, []);

  const streamUrl = buildStreamUrl(config);
  const currentSong = isLiveAvailable
    ? stats?.currentSong || "Ao Vivo"
    : currentTrack
    ? `${currentTrack.artist ? currentTrack.artist + " - " : ""}${currentTrack.title || ""}`
    : "Auto DJ";
  const listeners = isLiveAvailable ? stats?.currentListeners || 0 : 0;
  const isLive = isLiveAvailable;

  const value = {
    config,
    loadingConfig,
    stats,
    albumArt,
    isPlaying,
    volume,
    streamUrl,
    currentSong,
    listeners,
    isLive,
    mode,
    currentTrack,
    autodjEnabled,
    togglePlay,
    changeVolume,
    audioRef,
  };

  return (
    <ShoutcastContext.Provider value={value}>
      <audio ref={audioRef} preload="none" />
      {children}
    </ShoutcastContext.Provider>
  );
}

export function useShoutcast() {
  const ctx = useContext(ShoutcastContext);
  if (!ctx) throw new Error("useShoutcast must be used within ShoutcastProvider");
  return ctx;
}