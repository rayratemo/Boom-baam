import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Search,
  Download,
  Volume2,
  VolumeX,
  Sparkles,
  Music,
  Video,
  Heart,
  UserCheck,
  UserPlus,
  RefreshCw,
  Clock,
  ListMusic,
  Globe,
  Sliders,
  Plus,
  Trash2,
  Check,
  BadgeAlert,
  Moon,
  Sun,
  Eye,
  Minimize2,
  Tv,
  LayoutGrid,
  List,
  Share2
} from "lucide-react";
import { INITIAL_TRACKS, INITIAL_ARTISTS, PRESET_PLAYLISTS } from "./data";
import { Track, Artist, Playlist, AIRecommendationResponse } from "./types";

export default function App() {
  // Track system core playback state
  const [tracks, setTracks] = useState<Track[]>(INITIAL_TRACKS);
  const [artists, setArtists] = useState<Artist[]>(INITIAL_ARTISTS);
  const [playlists, setPlaylists] = useState<Playlist[]>(PRESET_PLAYLISTS);

  // Active play state
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolume] = useState<number>(0.8);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [repeatMode, setRepeatMode] = useState<"none" | "one" | "all">("all");
  const [isShuffle, setIsShuffle] = useState<boolean>(false);

  // Active track object helper
  const currentTrack = useMemo(() => {
    return tracks[currentTrackIndex] || tracks[0];
  }, [tracks, currentTrackIndex]);

  // Selected Artist Profile Spotlight View
  const [selectedArtistId, setSelectedArtistId] = useState<string>("a1");
  const selectedArtist = useMemo(() => {
    return artists.find((a) => a.id === selectedArtistId) || artists[0];
  }, [artists, selectedArtistId]);

  // Audio / Video Reference
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Mode state for visual playback (toggle between showing Video layer or dynamic Neon Audio Visualizer)
  const [mediaMode, setMediaMode] = useState<"audio" | "video">("audio");
  const [maximizeVideo, setMaximizeVideo] = useState<boolean>(false);
  const [showLyrics, setShowLyrics] = useState<boolean>(false);

  // Tracking user history logs and favorites
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem("rhythmflow_favorites");
    return saved ? JSON.parse(saved) : ["t1", "t4"];
  });
  const [recentHistory, setRecentHistory] = useState<Track[]>([]);
  const [downloadProgress, setDownloadProgress] = useState<{ [key: string]: number }>({});
  const [downloadedTrackIds, setDownloadedTrackIds] = useState<string[]>(() => {
    const saved = localStorage.getItem("rhythmflow_downloads");
    return saved ? JSON.parse(saved) : ["t1", "t2"];
  });

  // Dynamic filter state (Search Tab / Search Input)
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedGenre, setSelectedGenre] = useState<string>("All");
  const [activeSidebarTab, setActiveSidebarTab] = useState<"home" | "search" | "library">("home");

  // AI Recommendation form custom state
  const [selectedVibe, setSelectedVibe] = useState<string>("Cyberpunk Adrenaline");
  const [customPrompt, setCustomPrompt] = useState<string>("");
  const [aiResponse, setAiResponse] = useState<AIRecommendationResponse | null>(null);
  const [isGeneratingRecommendation, setIsGeneratingRecommendation] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Custom User Playlist builders
  const [customPlaylists, setCustomPlaylists] = useState<Playlist[]>(() => {
    const saved = localStorage.getItem("rhythmflow_custom_playlists");
    return saved ? JSON.parse(saved) : [];
  });
  const [newPlaylistName, setNewPlaylistName] = useState<string>("");
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "grid">("grid");
  const [copiedTrackId, setCopiedTrackId] = useState<string | null>(null);

  // Support direct linkage via shared URL track query parameters
  const hasInitializedFromQuery = useRef<boolean>(false);
  useEffect(() => {
    if (hasInitializedFromQuery.current) return;
    const params = new URLSearchParams(window.location.search);
    const trackId = params.get("track");
    if (trackId && tracks.length > 0) {
      const idx = tracks.findIndex((t) => t.id === trackId);
      if (idx !== -1) {
        setCurrentTrackIndex(idx);
        setIsPlaying(true);
        hasInitializedFromQuery.current = true;
      }
    }
  }, [tracks]);

  // Copy track url directly to clipboard
  const handleShareTrack = (track: Track, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const shareUrl = `${window.location.origin}${window.location.pathname}?track=${track.id}`;
    navigator.clipboard.writeText(shareUrl)
      .then(() => {
        setCopiedTrackId(track.id);
        setTimeout(() => setCopiedTrackId(null), 2000);
      })
      .catch((err) => {
        console.error("Clipboard copy failure, falling back to id copy: ", err);
        navigator.clipboard.writeText(track.id);
        setCopiedTrackId(track.id);
        setTimeout(() => setCopiedTrackId(null), 2000);
      });
  };

  // Core initialization & state persistence synchronizations
  useEffect(() => {
    localStorage.setItem("rhythmflow_favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem("rhythmflow_downloads", JSON.stringify(downloadedTrackIds));
  }, [downloadedTrackIds]);

  useEffect(() => {
    localStorage.setItem("rhythmflow_custom_playlists", JSON.stringify(customPlaylists));
  }, [customPlaylists]);

  // Synchronize playback source whenever index updates
  useEffect(() => {
    // If we transition to a track with/without video, automatically set best appropriate media mode
    if (currentTrack.videoUrl) {
      setMediaMode("video");
    } else {
      setMediaMode("audio");
    }

    if (audioRef.current) {
      audioRef.current.src = currentTrack.audioUrl;
      audioRef.current.load();
      if (isPlaying) {
        audioRef.current.play().catch((err) => console.log("Playback interrupted: ", err));
      }
    }

    if (videoRef.current && currentTrack.videoUrl) {
      videoRef.current.src = currentTrack.videoUrl;
      videoRef.current.load();
      if (isPlaying) {
        videoRef.current.play().catch((err) => console.log("Video interrupted: ", err));
      }
    }

    // Capture play log to history
    setRecentHistory((prev) => {
      const filtered = prev.filter((t) => t.id !== currentTrack.id);
      return [currentTrack, ...filtered].slice(0, 8);
    });

    // Automatically focus the active artist in the spotlight block for interactive premium feel
    setSelectedArtistId(currentTrack.artistId);
  }, [currentTrackIndex]);

  // Playback listener triggers
  const handlePlayPause = () => {
    if (isPlaying) {
      if (audioRef.current) audioRef.current.pause();
      if (videoRef.current && currentTrack.videoUrl) videoRef.current.pause();
      setIsPlaying(false);
    } else {
      if (audioRef.current) {
        audioRef.current.play().catch((err) => console.log("Playback error: ", err));
      }
      if (videoRef.current && currentTrack.videoUrl) {
        videoRef.current.play().catch((err) => console.log("Video error: ", err));
      }
      setIsPlaying(true);
    }
  };

  // Skip and back handlers
  const handleNext = () => {
    if (isShuffle) {
      const randomIndex = Math.floor(Math.random() * tracks.length);
      setCurrentTrackIndex(randomIndex);
    } else {
      setCurrentTrackIndex((prev) => (prev + 1) % tracks.length);
    }
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
  };

  // Sync state controls to audio engine
  const handleTimeUpdate = (e: any) => {
    setCurrentTime(e.target.currentTime);
  };

  const handleLoadedMetadata = (e: any) => {
    setDuration(e.target.duration || currentTrack.duration);
  };

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(e.target.value);
    setCurrentTime(nextTime);
    if (audioRef.current) {
      audioRef.current.currentTime = nextTime;
    }
    if (videoRef.current && currentTrack.videoUrl) {
      videoRef.current.currentTime = nextTime;
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVolume = Number(e.target.value);
    setVolume(nextVolume);
    setIsMuted(nextVolume === 0);
    if (audioRef.current) {
      audioRef.current.volume = nextVolume;
    }
    if (videoRef.current) {
      videoRef.current.volume = nextVolume;
    }
  };

  const handleToggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    if (audioRef.current) {
      audioRef.current.muted = nextMute;
    }
    if (videoRef.current) {
      videoRef.current.muted = nextMute;
    }
  };

  // Sync Playback state between audio and video
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
      audioRef.current.muted = isMuted;
    }
    if (videoRef.current) {
      videoRef.current.volume = isMuted ? 0 : volume;
      videoRef.current.muted = isMuted;
    }
  }, [volume, isMuted]);

  // Handle track ending based on repeat configuration
  const handlePlaybackFinished = () => {
    if (repeatMode === "one") {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
      if (videoRef.current && currentTrack.videoUrl) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => {});
      }
    } else {
      handleNext();
    }
  };

  // Custom visualizer canvas loop when playing audio-only configuration
  useEffect(() => {
    if (isPlaying && mediaMode === "audio") {
      const renderVisualizer = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // Clear canvas with subtle transparency for wave trails
        ctx.fillStyle = "rgba(9, 9, 11, 0.2)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const barCount = 32;
        const barWidth = canvas.width / barCount;
        const time = Date.now() * 0.003;

        // Draw double cyber neon audio frequencies
        for (let i = 0; i < barCount; i++) {
          // Dynamic height calculated through sine harmonics simulated from track speed
          const wave1 = Math.sin(i * 0.4 + time) * 20;
          const wave2 = Math.cos(i * 0.25 - time * 1.5) * 15;
          const frequencyHeight = Math.abs(wave1 + wave2) + 5;

          // Glowing emerald to sky cyan gradient drive
          const grad = ctx.createLinearGradient(0, canvas.height, 0, canvas.height - frequencyHeight * 2);
          grad.addColorStop(0, "#10b981"); // emerald
          grad.addColorStop(0.5, "#06b6d4"); // cyan
          grad.addColorStop(1, "#3b82f6"); // blue

          ctx.fillStyle = grad;
          // Smooth rounded rectangle bars
          ctx.beginPath();
          ctx.roundRect(
            i * barWidth + 2,
            canvas.height - frequencyHeight * 2,
            barWidth - 4,
            frequencyHeight * 2,
            [4, 4, 0, 0]
          );
          ctx.fill();
        }

        animationFrameRef.current = requestAnimationFrame(renderVisualizer);
      };

      animationFrameRef.current = requestAnimationFrame(renderVisualizer);
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, mediaMode, currentTrack]);

  // Select standard track
  const selectTrackDirectly = (track: Track) => {
    const idx = tracks.findIndex((t) => t.id === track.id);
    if (idx !== -1) {
      setCurrentTrackIndex(idx);
      setIsPlaying(true);
    }
  };

  // Follow/Unfollow Artist
  const toggleFollowArtist = (artistId: string) => {
    setArtists((prev) =>
      prev.map((art) => {
        if (art.id === artistId) {
          return {
            ...art,
            isFollowed: !art.isFollowed,
            followers: art.isFollowed ? art.followers - 1 : art.followers + 1,
          };
        }
        return art;
      })
    );
  };

  // Favorite toggle helper
  const isFavorite = (trackId: string) => favorites.includes(trackId);
  const toggleFavorite = (trackId: string) => {
    setFavorites((prev) =>
      prev.includes(trackId) ? prev.filter((id) => id !== trackId) : [...prev, trackId]
    );
  };

  // Offline caching simulation
  const isDownloaded = (trackId: string) => downloadedTrackIds.includes(trackId);
  const startDownloadTrack = (trackId: string) => {
    if (isDownloaded(trackId)) {
      // Remove download
      setDownloadedTrackIds((prev) => prev.filter((id) => id !== trackId));
      return;
    }

    setDownloadProgress((prev) => ({ ...prev, [trackId]: 5 }));
    let progress = 5;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 25) + 10;
      if (progress >= 100) {
        clearInterval(interval);
        setDownloadProgress((prev) => {
          const next = { ...prev };
          delete next[trackId];
          return next;
        });
        setDownloadedTrackIds((prev) => [...prev, trackId]);
      } else {
        setDownloadProgress((prev) => ({ ...prev, [trackId]: progress }));
      }
    }, 400);
  };

  // Add custom user playlists
  const handleCreatePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;

    const newPl: Playlist = {
      id: "custom_" + Date.now(),
      name: newPlaylistName.trim(),
      description: "User curated compilation crafted on RhythmFlow.",
      tracks: [currentTrack],
      coverUrl: currentTrack.coverUrl,
      isCustom: true,
    };

    setCustomPlaylists((prev) => [...prev, newPl]);
    setNewPlaylistName("");
    setSelectedPlaylistId(newPl.id);
  };

  const addTrackToPlaylist = (playlistId: string, track: Track) => {
    setCustomPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id === playlistId) {
          // Avoid duplicate items
          if (pl.tracks.some((t) => t.id === track.id)) return pl;
          return {
            ...pl,
            tracks: [...pl.tracks, track],
          };
        }
        return pl;
      })
    );
  };

  const removeTrackFromPlaylist = (playlistId: string, trackId: string) => {
    setCustomPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id === playlistId) {
          return {
            ...pl,
            tracks: pl.tracks.filter((t) => t.id !== trackId),
          };
        }
        return pl;
      })
    );
  };

  const deleteCustomPlaylist = (playlistId: string) => {
    setCustomPlaylists((prev) => prev.filter((pl) => pl.id !== playlistId));
    if (selectedPlaylistId === playlistId) {
      setSelectedPlaylistId(null);
    }
  };

  // Smart genre list extracted from INITIAL_TRACKS
  const allGenres = useMemo(() => {
    const list = Array.from(new Set(tracks.map((t) => t.genre)));
    return ["All", ...list];
  }, [tracks]);

  // Master Query Filters (Search Query + selected genre filter)
  const filteredTracks = useMemo(() => {
    return tracks.filter((t) => {
      const matchesSearch =
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.album.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.genre.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesGenre = selectedGenre === "All" || t.genre === selectedGenre;
      return matchesSearch && matchesGenre;
    });
  }, [tracks, searchQuery, selectedGenre]);

  // Active highlighted interactive items dynamically derived
  const activeSpotlightTracks = useMemo(() => {
    return tracks.filter((t) => t.artistId === selectedArtist.id);
  }, [tracks, selectedArtist]);

  // Trigger Gemini AI custom recommendations route
  const getAIRecommendations = async () => {
    setIsGeneratingRecommendation(true);
    setAiError(null);

    // Collect 4 recently played items and 4 favorite tracks to supply as context
    const favTracks = tracks.filter((t) => favorites.includes(t.id));

    try {
      const response = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recentHistory: recentHistory.slice(0, 4),
          favorites: favTracks.slice(0, 4),
          selectedVibe,
          customPrompt: customPrompt.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error("API recommendation backend returned non-ok status code.");
      }

      const data: AIRecommendationResponse = await response.json();
      setAiResponse(data);
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || "Failed to curate custom playlist. Try checking your internet connection.");
    } finally {
      setIsGeneratingRecommendation(false);
    }
  };

  // Convert custom simulated tracking payload back into actual track assets
  const applyAICuratedTrackToPlayer = (aiTrack: { title: string; artistName: string; genre: string }) => {
    // Generate simulated audio tracks immediately so that user can play the generated response live in their interface!
    const syntheticId = `ai_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newTrack: Track = {
      id: syntheticId,
      title: aiTrack.title,
      artist: aiTrack.artistName,
      artistId: "a2", // group it under existing Lofi Dreamer or create virtual identity
      album: "AI Generated Horizon",
      coverUrl: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&w=350&q=80",
      audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3", // fallback beautiful audio
      duration: 310,
      genre: aiTrack.genre,
      lyrics: "[AI Generated Somatic Audio State]\nThis song was synthesized by your audio requests. Playback relies on deep neural loops designed to balance brain frequencies.",
      playsCount: 1,
    };

    // Prepend to current session track playlist and start playing!
    setTracks((prev) => [newTrack, ...prev]);
    setCurrentTrackIndex(0);
    setIsPlaying(true);
    setActiveSidebarTab("home");
  };

  // Download all generated AI items helper
  const addAllAITracksToSession = () => {
    if (!aiResponse) return;
    const items: Track[] = aiResponse.recommendedTracks.map((item, idx) => ({
      id: `ai_cluster_${idx}_${Date.now()}`,
      title: item.title,
      artist: item.artistName,
      artistId: "a6",
      album: aiResponse.playlistTitle,
      coverUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=350&q=80",
      audioUrl: `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${(idx % 10) + 4}.mp3`,
      duration: 280 + idx * 30,
      genre: item.genre,
      lyrics: `[Smart Curation] Reason: ${item.whyRecommended}\nStyle: ${item.styleOrVibe}`,
      playsCount: 121,
    }));

    // Inject to database track list
    setTracks((prev) => [...items, ...prev]);

    // Save as playlist
    const customPl: Playlist = {
      id: `ai_playlist_${Date.now()}`,
      name: aiResponse.playlistTitle,
      description: aiResponse.playlistDescription,
      tracks: items,
      coverUrl: "https://images.unsplash.com/photo-1515621061946-eff1c2a352bd?auto=format&fit=crop&w=350&q=80",
      isCustom: true,
    };
    setCustomPlaylists((prev) => [customPl, ...prev]);
    setSelectedPlaylistId(customPl.id);
    setActiveSidebarTab("library");
  };

  // Dynamic seconds formatting helper
  const formatTime = (secs: number) => {
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  return (
    <div className="w-full min-h-screen bg-zinc-950 text-zinc-100 font-sans flex flex-col md:flex-row gap-5 p-4 md:p-6 overflow-x-hidden">
      {/* Hidden Global Audio Tag */}
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handlePlaybackFinished}
      />

      {/* ----------------- SIDEBAR CONTAINER ----------------- */}
      <aside className="w-full md:w-64 flex flex-col gap-4 flex-shrink-0" id="sidebar-layout">
        {/* Upper Bento block: Brand Logo / General navigation */}
        <div className="p-4 bg-zinc-900 rounded-2xl border border-zinc-800 flex flex-col gap-5">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center text-zinc-950 shadow-md shadow-emerald-500/20">
              <Sparkles className="w-5 h-5 fill-current" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-100 to-emerald-400 bg-clip-text text-transparent">
                RhythmFlow
              </span>
              <p className="text-[9px] uppercase tracking-wider text-emerald-400 font-bold">Bento Music</p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <button
              id="sidebar-home-btn"
              onClick={() => {
                setActiveSidebarTab("home");
                setSelectedPlaylistId(null);
              }}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all font-medium text-sm text-left ${
                activeSidebarTab === "home" && !selectedPlaylistId
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40 border border-transparent"
              }`}
            >
              <Music className="w-4 h-4" />
              <span>Explore Studio</span>
            </button>

            <button
              id="sidebar-search-btn"
              onClick={() => {
                setActiveSidebarTab("search");
                setSelectedPlaylistId(null);
              }}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all font-medium text-sm text-left ${
                activeSidebarTab === "search" && !selectedPlaylistId
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40 border border-transparent"
              }`}
            >
              <Search className="w-4 h-4" />
              <span>Search Library</span>
            </button>

            <button
              id="sidebar-library-btn"
              onClick={() => {
                setActiveSidebarTab("library");
                setSelectedPlaylistId(null);
              }}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all font-medium text-sm text-left ${
                activeSidebarTab === "library" && !selectedPlaylistId
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40 border border-transparent"
              }`}
            >
              <ListMusic className="w-4 h-4" />
              <span>Your Playlists ({customPlaylists.length})</span>
            </button>
          </div>
        </div>

        {/* Lower Bento Block: Downloads and Favorites HUD */}
        <div className="flex-1 p-4 bg-zinc-900 rounded-2xl border border-zinc-800 flex flex-col gap-4 overflow-hidden min-h-[250px]">
          <div className="flex justify-between items-center px-1">
            <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">Offline Downloads</span>
            <span className="text-xs px-2 py-0.5 bg-zinc-800 text-emerald-400 rounded-full font-mono">
              {downloadedTrackIds.length} tracks
            </span>
          </div>

          {/* Download progress active logs */}
          {Object.keys(downloadProgress).length > 0 && (
            <div className="space-y-2 p-2 bg-emerald-950/20 border border-emerald-500/20 rounded-xl">
              {Object.entries(downloadProgress).map(([trackId, pct]) => {
                const tr = tracks.find((t) => t.id === trackId);
                return (
                  <div key={trackId} className="text-xs">
                    <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                      <span className="truncate max-w-[120px] font-medium">{tr?.title || "Track"}</span>
                      <span className="font-mono text-emerald-400">{pct}%</span>
                    </div>
                    <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500" style={{ width: `${pct}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Downloaded list */}
          <div className="flex-1 overflow-y-auto space-y-2.5 max-h-[280px] scrollbar-thin text-xs">
            {downloadedTrackIds.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4 text-zinc-500">
                <Download className="w-8 h-8 stroke-[1.5] mb-2 text-zinc-700" />
                <p>No offline songs cached yet.</p>
                <p className="text-[10px] mt-1 text-zinc-600">Save tracks using the download icons below.</p>
              </div>
            ) : (
              tracks
                .filter((t) => downloadedTrackIds.includes(t.id))
                .map((track) => (
                  <div
                    key={track.id}
                    onClick={() => selectTrackDirectly(track)}
                    className={`flex items-center gap-2.5 p-2 rounded-xl hover:bg-zinc-800/40 cursor-pointer transition-colors group ${
                      currentTrack.id === track.id ? "bg-zinc-800 text-emerald-400" : ""
                    }`}
                  >
                    <img
                      src={track.coverUrl}
                      alt={track.title}
                      className="w-8 h-8 rounded-lg object-cover flex-shrink-0 border border-zinc-800"
                    />
                    <div className="overflow-hidden flex-1">
                      <p className="font-semibold truncate text-[13px]">{track.title}</p>
                      <p className="text-[11px] text-zinc-500 truncate">{track.artist}</p>
                    </div>
                    <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                  </div>
                ))
            )}
          </div>

          <div className="border-t border-zinc-800/60 pt-3">
            <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Favorites</span>
            <div className="flex flex-wrap gap-1 mt-1.5">
              {tracks.filter((t) => favorites.includes(t.id)).slice(0, 5).map((track) => (
                <button
                  key={track.id}
                  onClick={() => selectTrackDirectly(track)}
                  title={`Play ${track.title}`}
                  className="flex items-center gap-1 px-2.5 py-1 text-[11px] bg-zinc-800/80 hover:bg-zinc-800 hover:text-emerald-400 rounded-full border border-zinc-700/50 transition-colors"
                >
                  <Heart className="w-3 h-3 text-red-500 fill-red-500" />
                  <span className="truncate max-w-[65px]">{track.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* ----------------- MAIN GRAPHICS BENTO GRID COLUMN ----------------- */}
      <main className="flex-1 flex flex-col gap-4">
        {/* Filter bar, visible to let users search or quickly jump back into custom vibes */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-zinc-900 rounded-2xl border border-zinc-800">
          <div className="flex items-center gap-2 text-xs">
            <Globe className="w-4 h-4 text-emerald-400" />
            <span className="text-zinc-400">Stream Status:</span>
            <span className="font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
              ● Live 44.1k/24bit
            </span>
          </div>

          {/* Quick theme header */}
          <div className="flex gap-2">
            <span className="text-xs text-zinc-500 bg-zinc-800 px-3 py-1 rounded-lg">
              Est. play session: <strong className="text-zinc-300">#{recentHistory.length} historical logs</strong>
            </span>
          </div>
        </div>

        {/* 2-Column Bento grid wrapper for top block */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Bento Item 1: Wide interactive AI Recommendation / Dynamic Curated Custom Station */}
          <div className="col-span-1 lg:col-span-2 bg-gradient-to-br from-zinc-900 via-zinc-900 to-emerald-950/20 rounded-3xl p-6 border border-zinc-800 relative overflow-hidden flex flex-col justify-between min-h-[440px]">
            {/* Background absolute branding elements */}
            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
              <Sparkles className="w-44 h-44 text-emerald-500" />
            </div>

            {/* Title HUD */}
            <div>
              <div className="flex justify-between items-start mb-4">
                <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full text-[10px] font-bold tracking-widest uppercase">
                  INTELLIGENT DYNAMIC RECOMMENDATION
                </span>
                <span className="text-[11px] text-zinc-500 flex items-center gap-1 bg-zinc-950/45 px-2 py-0.5 rounded-full">
                  <Clock className="w-3 h-3" /> Real-time Gemini 3.5 AI
                </span>
              </div>

              {/* Form Block */}
              <div className="mb-6 bg-zinc-950/40 p-4 rounded-2xl border border-zinc-800/60">
                <h3 className="text-sm font-bold text-zinc-200 mb-2.5 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-emerald-400" /> Specify your current acoustic frequency vibe
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                  <div>
                    <label className="text-[11px] uppercase tracking-wider text-zinc-400 font-bold block mb-1">Preset Vibe Selection</label>
                    <select
                      value={selectedVibe}
                      onChange={(e) => setSelectedVibe(e.target.value)}
                      className="w-full text-xs bg-zinc-900 border border-zinc-800 rounded-xl p-2.5 text-zinc-200 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Cyberpunk Adrenaline">Cyberpunk Adrenaline (Heavy Beats & Tech)</option>
                      <option value="Cosmic Study Sessions">Cosmic Study Sessions (Warm Spaces & Ambient)</option>
                      <option value="Acoustic Zen Relaxation">Acoustic Zen Relaxation (Folk & Strings)</option>
                      <option value="Foggy Cafe Rain beats">Foggy Cafe Rain beats (Rhodes Chords & Dusty Vinyl)</option>
                      <option value="Deep Space Meditation">Deep Space Meditation (Slow Cinematic Drone)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] uppercase tracking-wider text-zinc-400 font-bold block mb-1">Custom Text Prompt Accent</label>
                    <input
                      type="text"
                      placeholder="e.g. moody sunset cruising, fast keyboards, classic keys..."
                      value={customPrompt}
                      onChange={(e) => setCustomPrompt(e.target.value)}
                      className="w-full text-xs bg-zinc-900 border border-zinc-800 rounded-xl p-2.5 text-zinc-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2.5 pt-1">
                  <p className="text-[10px] text-zinc-500 leading-tight">
                    Uses your active listening log (<strong>{recentHistory.length} streams</strong>) and{" "}
                    <strong>{favorites.length} liked tracks</strong> to design standard somatic sound synthesis.
                  </p>
                  <button
                    disabled={isGeneratingRecommendation}
                    onClick={getAIRecommendations}
                    className="flex-shrink-0 px-6 py-2 bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 text-zinc-950 font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    {isGeneratingRecommendation ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Curating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 fill-current" /> Auto-Curate
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Response Block / Interactive Output */}
              {aiError && (
                <div className="p-3 bg-red-950/20 border border-red-500/20 rounded-xl text-xs text-red-400 flex items-center gap-2">
                  <BadgeAlert className="w-4 h-4 flex-shrink-0" />
                  <span>{aiError}</span>
                </div>
              )}

              {aiResponse ? (
                <div className="space-y-4 bg-zinc-950/60 p-4 rounded-2xl border border-emerald-500/10 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-zinc-800/50 pb-2">
                    <div>
                      <h4 className="font-extrabold text-sm text-emerald-400 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 fill-current" /> {aiResponse.playlistTitle}
                      </h4>
                      <p className="text-[11px] text-zinc-400 mt-0.5 italic">{aiResponse.playlistDescription}</p>
                    </div>
                    <button
                      onClick={addAllAITracksToSession}
                      className="text-[10px] bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-zinc-950 font-bold px-3 py-1.5 rounded-lg border border-emerald-500/20 transition-all flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> Add To Playlists
                    </button>
                  </div>

                  {/* AI Vibe Analysis text */}
                  <p className="text-[11px] text-zinc-300 leading-relaxed bg-zinc-900/40 p-2.5 rounded-xl border border-zinc-800">
                    <strong className="text-emerald-400 text-xs font-semibold block mb-1">AI Vibe Diagnostic:</strong>
                    {aiResponse.vibeAnalysis}
                  </p>

                  {/* Generated Fictional Tracks list */}
                  <div>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-1.5">Bespeak Tracks Generated</span>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      {aiResponse.recommendedTracks.map((recommended, i) => (
                        <div
                          key={i}
                          onClick={() => applyAICuratedTrackToPlayer(recommended)}
                          className="bg-zinc-900 hover:bg-emerald-950/10 hover:border-emerald-500/30 p-2.5 rounded-xl border border-zinc-800 transition-all text-left cursor-pointer group relative overflow-hidden"
                          title="Click to generate synthetic track soundscapes instantly!"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] text-emerald-400 font-mono">TRACK #{i+1}</span>
                            <Play className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-emerald-400" />
                          </div>
                          <p className="text-xs font-bold text-zinc-100 truncate group-hover:text-emerald-400">{recommended.title}</p>
                          <p className="text-[10px] text-zinc-400 truncate">{recommended.artistName}</p>
                          <p className="text-[9px] text-zinc-500 truncate mt-1 italic">{recommended.styleOrVibe}</p>
                          <p className="text-[9px] text-emerald-500/80 line-clamp-2 mt-1 leading-normal border-t border-zinc-800/30 pt-1">
                            {recommended.whyRecommended}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <p className="text-[9px] text-zinc-500 leading-tight">
                    💡 <strong className="text-zinc-400">EQ Curation Tip:</strong> {aiResponse.curationTips}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center py-6 bg-zinc-950/10 rounded-2xl border border-dashed border-zinc-800">
                  <Sparkles className="w-10 h-10 stroke-[1.2] text-zinc-700 mb-2.5" />
                  <p className="text-xs font-bold text-zinc-300">No Custom AI Recommendation is active.</p>
                  <p className="text-[11px] text-zinc-500 mt-1 max-w-sm">
                    Customize your preferences above and click "Auto-Curate" to synthesize a brand-new dynamic, intelligent musical playlist.
                  </p>
                </div>
              )}
            </div>

            {/* Big beautiful CTA or quick-play block at bottom of the panel */}
            <div className="mt-5 pt-4 border-t border-zinc-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <img
                  src={tracks[0].coverUrl}
                  alt="Spotlight"
                  className="w-10 h-10 rounded-lg object-cover border border-zinc-800"
                />
                <div>
                  <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">PRESET SPOTLIGHT</p>
                  <p className="font-bold">{tracks[0].title}</p>
                  <p className="text-[11px] text-zinc-500">by {tracks[0].artist}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => selectTrackDirectly(tracks[0])}
                  className="px-4 py-1.5 bg-zinc-800 hover:bg-emerald-500 hover:text-zinc-950 font-bold rounded-lg transition-all"
                >
                  Stream Song
                </button>
                <button
                  onClick={() => {
                    setSelectedVibe("Cyberpunk Adrenaline");
                    setCustomPrompt("Late-night cybernetic drive with deep synth pulsations");
                    getAIRecommendations();
                  }}
                  className="px-4 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-500/20 font-bold"
                >
                  Instant Retro Vibe
                </button>
              </div>
            </div>
          </div>

          {/* Bento Item 2: Medium Artist Spotlight & Detail Bio Selector */}
          <div className="col-span-1 bg-zinc-900 rounded-3xl p-5 border border-zinc-800 flex flex-col justify-between min-h-[440px]">
            <div>
              <span className="text-xs font-extrabold text-zinc-500 uppercase tracking-widest block mb-3">Artist Spotlight</span>

              {/* Dynamic Artist card item */}
              <div className="relative w-full aspect-video sm:aspect-[4/3] rounded-2xl mb-4 overflow-hidden border border-zinc-800 group">
                <img
                  src={selectedArtist.avatarUrl}
                  alt={selectedArtist.name}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/40 to-transparent flex flex-col justify-end p-4">
                  <div className="flex justify-between items-end">
                    <div>
                      <span className="px-2 py-0.5 bg-emerald-500 text-zinc-950 rounded-md text-[9px] font-mono font-bold tracking-wider uppercase">
                        Spotlight Active
                      </span>
                      <h3 id="artist-spotlight-title" className="text-2xl font-black mt-1 text-white leading-none tracking-tight">
                        {selectedArtist.name}
                      </h3>
                    </div>
                    <button
                      onClick={() => toggleFollowArtist(selectedArtist.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1 transition-all ${
                        selectedArtist.isFollowed
                          ? "bg-zinc-800 text-emerald-400 border border-zinc-700"
                          : "bg-emerald-500 text-zinc-950"
                      }`}
                    >
                      {selectedArtist.isFollowed ? (
                        <>
                          <UserCheck className="w-3.5 h-3.5" /> Followed
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3.5 h-3.5" /> Follow
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Analytics */}
              <div className="flex items-center justify-between gap-2 bg-zinc-950/50 p-2.5 rounded-xl border border-zinc-800/40 text-xs text-zinc-400 mb-3 font-mono">
                <div>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-wider">Followers</p>
                  <p className="font-extrabold text-zinc-200">{(selectedArtist.followers).toLocaleString()}</p>
                </div>
                <div className="w-px h-6 bg-zinc-800"></div>
                <div>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-wider">Monthly Listeners</p>
                  <p className="font-extrabold text-zinc-200">{(selectedArtist.monthlyListeners).toLocaleString()}</p>
                </div>
              </div>

              {/* Genres list of the spotlight artist */}
              <div className="flex flex-wrap gap-1 mb-3">
                {selectedArtist.genres.map((g, i) => (
                  <span
                    key={i}
                    className="text-[10px] font-bold bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full border border-zinc-700/50"
                  >
                    {g}
                  </span>
                ))}
              </div>

              {/* Biography snippet */}
              <p className="text-[11px] text-zinc-400 leading-relaxed line-clamp-3 mb-2 font-light">
                {selectedArtist.bio}
              </p>
            </div>

            {/* List of songs by this highlight artist */}
            <div className="border-t border-zinc-800/60 pt-3">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-2">Available Releases</span>
              <div className="space-y-1.5 max-h-[110px] overflow-y-auto scrollbar-thin">
                {activeSpotlightTracks.map((tr) => (
                  <div
                    key={tr.id}
                    onClick={() => selectTrackDirectly(tr)}
                    className={`flex items-center justify-between p-1.5 rounded-lg hover:bg-zinc-800/50 cursor-pointer text-xs ${
                      currentTrack.id === tr.id ? "bg-zinc-800 text-emerald-400" : "text-zinc-300"
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {tr.videoUrl ? (
                        <Tv className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                      ) : (
                        <Music className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0" />
                      )}
                      <span className="font-semibold truncate">{tr.title}</span>
                    </div>
                    <span className="text-[10px] text-zinc-500 font-mono">{formatTime(tr.duration)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Navigation Area based on selected Sidebar tab or Custom Playlist selected */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="main-content-view">
          {/* Main search filter block and track search lists */}
          <div className="col-span-1 md:col-span-2 bg-zinc-900 rounded-3xl p-5 border border-zinc-800 flex flex-col justify-between min-h-[360px]">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">
                    {selectedPlaylistId
                      ? `Playlist: ${customPlaylists.find((p) => p.id === selectedPlaylistId)?.name}`
                      : "Sound Archives Explorer"}
                  </span>
                  
                  {!selectedPlaylistId && (
                    <div className="flex bg-zinc-950 p-0.5 rounded-lg border border-zinc-850/60 shadow-inner">
                      <button
                        onClick={() => setViewMode("grid")}
                        className={`p-1 rounded transition-colors cursor-pointer ${
                          viewMode === "grid"
                            ? "bg-zinc-800 text-emerald-400 font-bold"
                            : "text-zinc-500 hover:text-zinc-300"
                        }`}
                        title="Grid Block View"
                      >
                        <LayoutGrid className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setViewMode("list")}
                        className={`p-1 rounded transition-colors cursor-pointer ${
                          viewMode === "list"
                            ? "bg-zinc-800 text-emerald-400 font-bold"
                            : "text-zinc-500 hover:text-zinc-300"
                        }`}
                        title="Comfortable List View"
                      >
                        <List className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Genre Tabs controller */}
                {!selectedPlaylistId && (
                  <div className="flex flex-wrap gap-1 text-[10px] font-medium bg-zinc-950 p-1 rounded-xl">
                    {allGenres.slice(0, 5).map((g) => (
                      <button
                        key={g}
                        onClick={() => setSelectedGenre(g)}
                        className={`px-2.5 py-1 rounded-lg transition-all ${
                          selectedGenre === g
                            ? "bg-emerald-500 text-zinc-950 font-bold"
                            : "text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Filter form input display */}
              {!selectedPlaylistId && (
                <div className="relative mb-3">
                  <Search className="absolute top-2.5 left-3 w-4 h-4 text-zinc-500 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search song title, artist profile, or music genre matches..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full text-xs bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 pl-9 text-zinc-200 focus:outline-none focus:border-emerald-500"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-2 py-0.5 px-2 bg-zinc-800 hover:bg-zinc-700 text-[10px] rounded"
                    >
                      Clear
                    </button>
                  )}
                </div>
              )}

              {/* Active Items Table display */}
              <div className="overflow-y-auto max-h-[220px] scrollbar-thin text-xs pr-1 space-y-1.5">
                {selectedPlaylistId ? (
                  // Custom Playlist Active Items view
                  (() => {
                    const pl = customPlaylists.find((p) => p.id === selectedPlaylistId);
                    if (!pl || pl.tracks.length === 0) {
                      return (
                        <div className="py-12 text-center text-zinc-500">
                          <p>No songs added to this playlist yet.</p>
                          <button
                            onClick={() => setSelectedPlaylistId(null)}
                            className="mt-2 text-emerald-400 text-xs hover:underline"
                          >
                            Browse songs to add {"→"}
                          </button>
                        </div>
                      );
                    }
                    return pl.tracks.map((track, i) => (
                      <div
                        key={track.id}
                        className={`flex items-center justify-between p-2.5 rounded-xl hover:bg-zinc-800/60 transition-colors group ${
                          currentTrack.id === track.id ? "bg-emerald-500/10 text-emerald-400" : "text-zinc-200"
                        }`}
                      >
                        <div className="flex items-center gap-3 truncate" onClick={() => selectTrackDirectly(track)}>
                          <span className="font-mono text-zinc-500 w-4 font-bold">{i + 1}</span>
                          <img
                            src={track.coverUrl}
                            alt="Cover"
                            className="w-8 h-8 rounded-lg object-cover flex-shrink-0"
                          />
                          <div className="truncate">
                            <p className="font-bold truncate text-[13px]">{track.title}</p>
                            <p className="text-[11px] text-zinc-500 truncate">{track.artist}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => removeTrackFromPlaylist(pl.id, track.id)}
                            className="text-zinc-500 hover:text-red-400 p-1"
                            title="Remove from playlist"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-[11px] text-zinc-500 font-mono">{formatTime(track.duration)}</span>
                        </div>
                      </div>
                    ));
                  })()
                ) : viewMode === "grid" ? (
                  // Grid View layout with integrated tiles and persistent 'Download for Offline' image hover overlays
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {filteredTracks.map((track, idx) => (
                      <div
                        key={track.id}
                        className={`relative p-3 rounded-2xl bg-zinc-950 border border-zinc-850 hover:border-emerald-500/30 transition-all flex flex-col justify-between overflow-hidden group ${
                          currentTrack.id === track.id ? "bg-emerald-500/5 ring-1 ring-emerald-500/40" : ""
                        }`}
                      >
                        {/* Interactive Image Frame */}
                        <div className="relative aspect-square w-full rounded-xl overflow-hidden mb-2 group/poster bg-zinc-900 border border-zinc-800">
                          <img
                            src={track.coverUrl}
                            alt={track.title}
                            className="w-full h-full object-cover group-hover/poster:scale-105 transition-transform duration-300"
                          />
                          {/* Persistent 'Download for Offline' icon overlay absolute on corner, styled beautifully with glass backdrop */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              startDownloadTrack(track.id);
                            }}
                            disabled={!!downloadProgress[track.id]}
                            className={`absolute top-2 right-2 p-1.5 rounded-lg transition-all border shadow-sm z-10 cursor-pointer backdrop-blur-md ${
                              isDownloaded(track.id)
                                ? "bg-emerald-500 border-emerald-500 text-zinc-950"
                                : "bg-black/75 border-zinc-750 text-zinc-300 hover:bg-emerald-500 hover:text-zinc-950 hover:border-emerald-500"
                            }`}
                            title={isDownloaded(track.id) ? "Downloaded Offline" : "Download offline"}
                          >
                            {downloadProgress[track.id] ? (
                              <RefreshCw className="w-3.5 h-3.5 text-emerald-450 animate-spin" />
                            ) : isDownloaded(track.id) ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <Download className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {/* Quick selection play button overlay */}
                          <button
                            onClick={() => selectTrackDirectly(track)}
                            className="absolute inset-0 m-auto w-10 h-10 bg-white/90 hover:bg-emerald-400 text-zinc-950 rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover/poster:opacity-100 transition-all transform translate-y-2 group-hover/poster:translate-y-0 cursor-pointer z-10"
                            title={`Play ${track.title}`}
                          >
                            <Play className="w-4 h-4 fill-current ml-0.5" />
                          </button>

                          {/* Video Badge status */}
                          {track.videoUrl && (
                            <span className="absolute bottom-2 left-2 px-1.5 py-0.5 bg-emerald-500/90 text-zinc-950 font-black rounded text-[8px] uppercase tracking-widest flex items-center gap-0.5 shadow-sm z-10">
                              <Tv className="w-2.5 h-2.5" /> VIDEO
                            </span>
                          )}
                        </div>

                        {/* Title and stats detail */}
                        <div className="flex-1 min-w-0 mb-2 cursor-pointer" onClick={() => selectTrackDirectly(track)}>
                          <p className="font-extrabold text-zinc-100 truncate text-[12px] group-hover:text-emerald-400 leading-tight">
                            {track.title}
                          </p>
                          <p className="text-[11px] text-zinc-400 truncate mt-0.5">{track.artist}</p>
                          <p className="text-[9px] text-zinc-500 font-mono mt-1">{track.genre}</p>
                        </div>

                        {/* Extra control buttons at bottom of tile */}
                        <div className="flex items-center justify-between border-t border-zinc-900 pt-2 text-[10px]">
                          <span className="text-zinc-500 font-mono">{formatTime(track.duration)}</span>
                          
                          <div className="flex items-center gap-1.5">
                            {/* Playlist Mini adder button */}
                            {customPlaylists.length > 0 && (
                              <div className="relative group/add2">
                                <button className="text-zinc-500 hover:text-emerald-400 p-1 bg-zinc-900/60 rounded">
                                  <Plus className="w-3 h-3" />
                                </button>
                                <div className="absolute right-0 bottom-full mb-1 bg-zinc-950 border border-zinc-800 rounded-lg shadow-xl py-1 w-44 hidden group-hover/add2:block z-20">
                                  <span className="text-[9px] text-zinc-500 uppercase tracking-widest px-2.5 py-1 block">Add to playlist</span>
                                  {customPlaylists.map((pl) => (
                                    <button
                                      key={pl.id}
                                      onClick={() => addTrackToPlaylist(pl.id, track)}
                                      className="w-full text-left text-[10px] px-2.5 py-1 text-zinc-300 hover:bg-zinc-850 hover:text-emerald-400 truncate"
                                    >
                                      + {pl.name}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Like block toggle */}
                            <button
                              onClick={() => toggleFavorite(track.id)}
                              className="text-zinc-500 hover:text-red-500 p-1 cursor-pointer"
                              title="Like Track"
                            >
                              <Heart
                                className={`w-3 h-3 ${
                                  isFavorite(track.id) ? "text-red-500 fill-red-500" : ""
                                }`}
                              />
                            </button>

                            {/* Share track link button */}
                            <button
                              onClick={(e) => handleShareTrack(track, e)}
                              className="p-1 rounded cursor-pointer transition-colors relative group/share"
                              title="Copy Share Link"
                            >
                              {copiedTrackId === track.id ? (
                                <Check className="w-3 h-3 text-emerald-400 animate-pulse" />
                              ) : (
                                <Share2 className="w-3 h-3 text-zinc-500 hover:text-emerald-400 transition-colors" />
                              )}
                              
                              {/* Micro popup tooltip for feedback */}
                              {copiedTrackId === track.id && (
                                <span className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 px-1.5 py-0.5 bg-emerald-500 text-zinc-950 text-[8px] font-black rounded shadow-md whitespace-nowrap animate-bounce z-30">
                                  Copied Link!
                                </span>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  // List View layout with integrated tiles and persistent 'Download for Offline' image hover overlays
                  <div className="space-y-1.5">
                    {filteredTracks.map((track, idx) => (
                      <div
                        key={track.id}
                        className={`flex items-center justify-between p-2 rounded-xl hover:bg-zinc-800/60 transition-colors group ${
                          currentTrack.id === track.id ? "bg-emerald-500/10 text-emerald-400" : "text-zinc-200"
                        }`}
                      >
                        <div
                          className="flex items-center gap-3 truncate flex-1 cursor-pointer"
                          onClick={() => selectTrackDirectly(track)}
                        >
                          <span className="font-mono text-zinc-600 w-4 font-bold text-right text-[10px]">{idx + 1}</span>
                          
                          {/* Image frame with integrated persistent offline overlay trigger */}
                          <div className="relative w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 group/dl bg-zinc-900 border border-zinc-800">
                            <img
                              src={track.coverUrl}
                              alt="Cover"
                              className="w-full h-full object-cover"
                            />
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                startDownloadTrack(track.id);
                              }}
                              disabled={!!downloadProgress[track.id]}
                              className={`absolute inset-0 flex items-center justify-center bg-zinc-950/70 opacity-0 group-hover/dl:opacity-100 transition-opacity z-10 cursor-pointer`}
                              title={isDownloaded(track.id) ? "Downloaded Offline" : "Download offline"}
                            >
                              {downloadProgress[track.id] ? (
                                <RefreshCw className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
                              ) : isDownloaded(track.id) ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Download className="w-3.5 h-3.5 text-emerald-400" />
                              )}
                            </button>
                          </div>

                          <div className="truncate">
                            <div className="flex items-center gap-1.5">
                              <p className="font-bold truncate text-[13px]">{track.title}</p>
                              {track.videoUrl && (
                                <span className="px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 rounded text-[8px] font-bold uppercase">
                                  VIDEO HD
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-zinc-400 truncate">
                              {track.artist} <span className="text-zinc-650">• {track.album}</span>
                            </p>
                          </div>
                        </div>

                        {/* Control operations for each track row */}
                        <div className="flex items-center gap-2.5">
                          <span className="text-[10px] text-zinc-550 border border-zinc-800 px-2 py-0.5 rounded bg-zinc-950 font-mono">
                            {track.genre}
                          </span>

                          {/* Custom Playlist mini-adder */}
                          {customPlaylists.length > 0 && (
                            <div className="relative group/add">
                              <button className="text-zinc-400 hover:text-emerald-400 p-1 bg-zinc-950/40 rounded-lg cursor-pointer">
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                              <div className="absolute right-0 bottom-full mb-1 bg-zinc-950 border border-zinc-800 rounded-lg shadow-xl py-1 w-44 hidden group-hover/add:block z-20">
                                <span className="text-[9px] text-zinc-500 uppercase tracking-widest px-2.5 py-1 block">Add to playlist</span>
                                <div className="max-h-24 overflow-y-auto">
                                  {customPlaylists.map((pl) => (
                                    <button
                                      key={pl.id}
                                      onClick={() => addTrackToPlaylist(pl.id, track)}
                                      className="w-full text-left text-[11px] px-2.5 py-1 text-zinc-300 hover:bg-zinc-800 hover:text-emerald-400 truncate"
                                    >
                                      + {pl.name}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Offline download simulation */}
                          <button
                            onClick={() => startDownloadTrack(track.id)}
                            disabled={!!downloadProgress[track.id]}
                            className="p-1 text-zinc-400 hover:text-emerald-400 cursor-pointer"
                            title={isDownloaded(track.id) ? "Remove download" : "Download offline"}
                          >
                            {isDownloaded(track.id) ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Download className="w-3.5 h-3.5" />
                            )}
                          </button>

                          <button
                            onClick={() => toggleFavorite(track.id)}
                            className="p-1 cursor-pointer"
                            title="Like Track"
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${
                                isFavorite(track.id) ? "text-red-500 fill-red-500" : "text-zinc-500 hover:text-red-400"
                              }`}
                            />
                          </button>

                          {/* Share track link button */}
                          <button
                            onClick={(e) => handleShareTrack(track, e)}
                            className="p-1 cursor-pointer transition-colors relative group/share"
                            title="Copy Share Link"
                          >
                            {copiedTrackId === track.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                            ) : (
                              <Share2 className="w-3.5 h-3.5 text-zinc-400 hover:text-emerald-400 transition-colors" />
                            )}
                            {copiedTrackId === track.id && (
                              <span className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 bg-emerald-500 text-zinc-950 text-[8px] font-extrabold rounded shadow-md whitespace-nowrap animate-bounce z-30">
                                Link Copied!
                              </span>
                            )}
                          </button>

                          <span className="text-[11px] text-zinc-500 font-mono">{formatTime(track.duration)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom tools of audio list container */}
            <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-xs text-zinc-500">
              <p>
                Showing <strong>{selectedPlaylistId ? "playlist contents" : `${filteredTracks.length} tracks matched`}</strong>
              </p>
              {selectedPlaylistId && (
                <button
                  onClick={() => setSelectedPlaylistId(null)}
                  className="text-emerald-400 text-xs font-bold hover:underline cursor-pointer"
                >
                  {"← Return back to search explorer"}
                </button>
              )}
            </div>
          </div>

          {/* Bento Item 3: Secondary interactive layout representing User library lists or history logs */}
          <div className="col-span-1 bg-zinc-900 rounded-3xl p-5 border border-zinc-800 flex flex-col justify-between min-h-[360px]">
            <div>
              <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest block mb-3">
                Playlists & Collections
              </span>

              {/* Collection list container */}
              <div className="space-y-2 mb-4">
                {/* Custom compilations creator form */}
                <form onSubmit={handleCreatePlaylist} className="flex gap-1.5 mb-3">
                  <input
                    type="text"
                    required
                    maxLength={32}
                    placeholder="New playlist name..."
                    value={newPlaylistName}
                    onChange={(e) => setNewPlaylistName(e.target.value)}
                    className="flex-1 text-xs bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 text-zinc-200"
                  />
                  <button
                    type="submit"
                    className="p-2.5 bg-emerald-500 text-zinc-950 rounded-xl hover:bg-emerald-400 font-bold transition-colors cursor-pointer"
                    title="Create custom playlist"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </form>

                {/* Preset collections and playlists */}
                <div className="space-y-1.5 max-h-[140px] overflow-y-auto scrollbar-thin">
                  <span className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider block">Featured</span>
                  {playlists.map((pl) => (
                    <div
                      key={pl.id}
                      onClick={() => {
                        // Display tracks on search panel
                        setTracks(pl.tracks);
                        setSelectedGenre("All");
                        setSelectedPlaylistId(null);
                      }}
                      className="flex items-center gap-2 text-xs p-2 rounded-xl bg-zinc-950/40 hover:bg-zinc-800 cursor-pointer border border-zinc-850/40"
                    >
                      <img
                        src={pl.coverUrl}
                        alt={pl.name}
                        className="w-7 h-7 rounded-md object-cover flex-shrink-0"
                      />
                      <div className="truncate flex-1">
                        <p className="font-bold text-zinc-200 truncate leading-tight">{pl.name}</p>
                        <p className="text-[10px] text-zinc-500 truncate">{pl.tracks.length} songs</p>
                      </div>
                    </div>
                  ))}

                  {customPlaylists.length > 0 && (
                    <>
                      <span className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider block pt-2">Custom compile</span>
                      {customPlaylists.map((pl) => (
                        <div
                          key={pl.id}
                          className={`flex items-center justify-between text-xs p-2 rounded-xl cursor-pointer border ${
                            selectedPlaylistId === pl.id
                              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                              : "bg-zinc-950/40 hover:bg-zinc-800 border-zinc-850/40"
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate flex-1" onClick={() => setSelectedPlaylistId(pl.id)}>
                            <img
                              src={pl.coverUrl}
                              alt={pl.name}
                              className="w-7 h-7 rounded-md object-cover flex-shrink-0"
                            />
                            <div className="truncate">
                              <p className="font-bold truncate leading-tight text-zinc-200">{pl.name}</p>
                              <p className="text-[10px] text-zinc-500">{pl.tracks.length} songs</p>
                            </div>
                          </div>
                          <button
                            onClick={() => deleteCustomPlaylist(pl.id)}
                            className="p-1 text-zinc-500 hover:text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Log files / Recently streamed history */}
            <div className="border-t border-zinc-800/60 pt-3">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-2">
                Recent Listen Logs ({recentHistory.length})
              </span>
              <div className="space-y-2 text-xs">
                {recentHistory.length === 0 ? (
                  <p className="text-[11px] text-zinc-650 italic text-center py-2">History logs are currently empty.</p>
                ) : (
                  recentHistory.slice(0, 3).map((histTrack, xi) => (
                    <div
                      key={xi}
                      onClick={() => selectTrackDirectly(histTrack)}
                      className="flex items-center gap-2 hover:text-emerald-400 cursor-pointer"
                    >
                      <span className="font-mono text-zinc-650 tracking-tighter">#{xi + 1}</span>
                      <span className="truncate flex-1 font-medium">{histTrack.title}</span>
                      <span className="text-[10px] text-zinc-500 font-normal">{histTrack.artist}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ----------------- NOW PLAYING EMBRACE HUD PANEL ----------------- */}
        <section
          id="now-playing-panel"
          className="bg-emerald-500/5 hover:bg-emerald-500/10 transition-all border-2 border-emerald-500/20 rounded-3xl p-5 md:p-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            {/* Visual Screen / Video Player Block (represented in grid span 4) */}
            <div className="md:col-span-4 flex flex-col items-center">
              <div
                className={`relative bg-zinc-950 rounded-2xl overflow-hidden border-2 border-emerald-500/30 flex items-center justify-center transition-all duration-300 w-full ${
                  maximizeVideo ? "aspect-video" : "aspect-square max-w-[200px]"
                }`}
              >
                {/* Media representation display */}
                {mediaMode === "video" && currentTrack.videoUrl ? (
                  <video
                    ref={videoRef}
                    onClick={() => {
                      if (videoRef.current) {
                        if (isPlaying) videoRef.current.pause();
                        else videoRef.current.play().catch(() => {});
                        setIsPlaying(!isPlaying);
                      }
                    }}
                    src={currentTrack.videoUrl}
                    onEnded={handlePlaybackFinished}
                    className="absolute inset-0 w-full h-full object-cover cursor-pointer"
                    autoPlay={isPlaying}
                    playsInline
                    muted={isMuted}
                  />
                ) : (
                  <>
                    {/* Audio Canvas Visualizer */}
                    <canvas
                      ref={canvasRef}
                      width={300}
                      height={300}
                      className="absolute inset-0 w-full h-full pointer-events-none"
                    />
                    {/* Track Poster Center Frame overlay */}
                    <img
                      src={currentTrack.coverUrl}
                      alt={currentTrack.title}
                      className="w-2/3 h-2/3 rounded-xl object-cover shadow-2xl z-10 border border-zinc-800"
                    />
                  </>
                )}

                {/* Corner switches for active format modes (audio and video format selector) */}
                <div className="absolute top-2 left-2 flex gap-1 z-20">
                  {currentTrack.videoUrl ? (
                    <button
                      onClick={() => setMediaMode(mediaMode === "audio" ? "video" : "audio")}
                      className="p-1 px-1.5 bg-zinc-950/80 hover:bg-emerald-500 hover:text-zinc-950 rounded-md text-[9px] font-bold tracking-wider transition-all flex items-center gap-1 border border-zinc-850"
                      title="Switch audio visualization or official video"
                    >
                      {mediaMode === "video" ? (
                        <>
                          <Music className="w-2.5 h-2.5" /> Use Visualizer
                        </>
                      ) : (
                        <>
                          <Video className="w-2.5 h-2.5 text-emerald-400" /> Watch Video
                        </>
                      )}
                    </button>
                  ) : (
                    <span className="p-1 px-1.5 bg-zinc-950/80 rounded-md text-[9px] font-mono text-emerald-400 border border-zinc-850 flex items-center gap-1 font-bold uppercase">
                      ● Somatic Visualizer
                    </span>
                  )}
                </div>

                {/* Persistent overlay for offline cache download always present on top right corner */}
                <div className="absolute top-2 right-2 z-20">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      startDownloadTrack(currentTrack.id);
                    }}
                    disabled={!!downloadProgress[currentTrack.id]}
                    className={`p-1.5 rounded-lg border shadow-sm cursor-pointer backdrop-blur-md transition-all flex items-center justify-center ${
                      isDownloaded(currentTrack.id)
                        ? "bg-emerald-500 border-emerald-500 text-zinc-955"
                        : "bg-zinc-950/90 border-zinc-750 text-zinc-300 hover:bg-emerald-500 hover:text-zinc-950 hover:border-emerald-500"
                    }`}
                    title={isDownloaded(currentTrack.id) ? "Downloaded Offline cached" : "Download this track for offline playback"}
                  >
                    {downloadProgress[currentTrack.id] ? (
                      <RefreshCw className="w-3.5 h-3.5 text-emerald-450 animate-spin" />
                    ) : isDownloaded(currentTrack.id) ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {/* Maximize video toggle option button if Video is live */}
                {currentTrack.videoUrl && mediaMode === "video" && (
                  <button
                    onClick={() => setMaximizeVideo(!maximizeVideo)}
                    className="absolute bottom-2 right-2 p-1.5 bg-zinc-950/80 hover:bg-emerald-500 hover:text-zinc-950 rounded-lg text-white transition-all z-20"
                    title="Maximize / resize player widescreen screen ratio"
                  >
                    <Minimize2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Stream spec data information */}
              <div className="flex gap-2.5 mt-2.5 text-[10px] text-zinc-500 font-mono">
                <span>Codecs: AAC-LC Stereo</span>
                <span>•</span>
                <span>Bitrate: 320kbps Lossless Co</span>
              </div>
            </div>

            {/* Now Playing text metadata slider and system playback handles (span 8) */}
            <div className="md:col-span-8 flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl md:text-2xl font-extrabold leading-none tracking-tight">
                      {currentTrack.title}
                    </h2>
                    <button
                      onClick={() => toggleFavorite(currentTrack.id)}
                      className="p-1"
                      title="Like Track"
                    >
                      <Heart
                        className={`w-5 h-5 ${
                          isFavorite(currentTrack.id)
                            ? "text-red-500 fill-red-500"
                            : "text-zinc-500 hover:text-red-400"
                        }`}
                      />
                    </button>
                  </div>
                  <button
                    onClick={() => setSelectedArtistId(currentTrack.artistId)}
                    className="text-sm text-emerald-400 font-bold hover:underline py-0.5 text-left inline-block"
                  >
                    {currentTrack.artist} — <span className="text-zinc-400 font-medium">{currentTrack.album}</span>
                  </button>
                </div>

                {/* Additional utility tools: Lyrics display switch, playlist quick indicator */}
                <div className="flex items-center gap-2 text-xs">
                  <button
                    onClick={() => setShowLyrics(!showLyrics)}
                    className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold transition-all ${
                      showLyrics
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                        : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200"
                    }`}
                  >
                    {showLyrics ? "Hide Lyrics Sync" : "Sync Lips Lyrics"}
                  </button>

                  <div className="flex items-center gap-3 bg-zinc-950/40 p-1.5 px-3 rounded-lg border border-zinc-850">
                    <button
                      onClick={handleToggleMute}
                      className="text-zinc-400 hover:text-emerald-400 transition-colors"
                      title="Toggle Mute audio"
                    >
                      {isMuted ? (
                        <VolumeX className="w-4 h-4 text-emerald-500 animate-pulse" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={isMuted ? 0 : volume}
                      onChange={handleVolumeChange}
                      className="w-16 accent-emerald-500 cursor-pointer h-1 rounded"
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic Interactive Lyrics block sync panel */}
              {showLyrics && (
                <div className="p-3 bg-zinc-950/80 rounded-xl border border-emerald-500/10 text-xs font-mono text-zinc-300 max-h-[100px] overflow-y-auto whitespace-pre-wrap leading-relaxed scrollbar-thin scroll-smooth font-light italic">
                  <div className="flex justify-between text-[10px] text-zinc-500 mb-1 border-b border-zinc-900 pb-1 font-bold tracking-widest uppercase">
                    <span>Lyrics sync screen</span>
                    <span className="text-emerald-400">SYNC LIVE</span>
                  </div>
                  {currentTrack.lyrics || "[No lyrics synchronized for this instrumental]"}
                </div>
              )}

              {/* Playback Seek slider bar */}
              <div className="flex flex-col gap-1">
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  value={currentTime}
                  onChange={handleSeekChange}
                  className="w-full accent-emerald-500 bg-zinc-800 cursor-pointer h-1.5 rounded-lg appearance-none"
                />
                <div className="flex justify-between text-[11px] font-mono text-zinc-500">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Compact HUD core navigation playback buttons */}
              <div className="flex justify-between items-center bg-zinc-950/30 p-2 rounded-2xl border border-zinc-850/60">
                {/* Left indicators: Shuffle and mode indicators */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setIsShuffle(!isShuffle)}
                    className={`p-2 rounded-lg transition-colors ${
                      isShuffle ? "text-emerald-400 bg-emerald-500/10" : "text-zinc-500 hover:text-zinc-300"
                    }`}
                    title="Shuffle tracks order"
                  >
                    <span className="text-xs font-bold font-mono">SHUF</span>
                  </button>

                  <button
                    onClick={() => {
                      if (repeatMode === "all") setRepeatMode("one");
                      else if (repeatMode === "one") setRepeatMode("none");
                      else setRepeatMode("all");
                    }}
                    className={`p-2 rounded-lg transition-colors text-xs font-mono font-bold ${
                      repeatMode !== "none" ? "text-emerald-400 bg-emerald-500/10" : "text-zinc-500 hover:text-zinc-300"
                    }`}
                    title="Toggle sound loop mode"
                  >
                    LOOP: {repeatMode.toUpperCase()}
                  </button>
                </div>

                {/* Playback Core control buttons */}
                <div className="flex items-center gap-3 md:gap-5">
                  <button
                    onClick={handlePrev}
                    className="p-3 bg-zinc-900 hover:bg-zinc-800 rounded-full border border-zinc-800 hover:text-emerald-400 transition-colors cursor-pointer"
                    title="Previous Song"
                  >
                    <SkipBack className="w-5 h-5 fill-current" />
                  </button>

                  <button
                    id="hud-play-pause-btn"
                    onClick={handlePlayPause}
                    className="w-12 h-12 md:w-14 md:h-14 bg-white hover:bg-emerald-400 hover:scale-105 rounded-full flex items-center justify-center text-zinc-950 shadow-xl transition-all cursor-pointer"
                    title={isPlaying ? "Pause music stream" : "Play music stream"}
                  >
                    {isPlaying ? (
                      <Pause className="w-6 h-6 fill-current" />
                    ) : (
                      <Play className="w-6 h-6 fill-current ml-1" />
                    )}
                  </button>

                  <button
                    onClick={handleNext}
                    className="p-3 bg-zinc-900 hover:bg-zinc-800 rounded-full border border-zinc-800 hover:text-emerald-400 transition-colors cursor-pointer"
                    title="Next Song"
                  >
                    <SkipForward className="w-5 h-5 fill-current" />
                  </button>
                </div>

                {/* Right utility: Track active downloads quick links */}
                <div className="hidden sm:flex items-center gap-2">
                  <span className="text-[10px] text-zinc-500 font-mono">Active queue: track {currentTrackIndex + 1}/{tracks.length}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
