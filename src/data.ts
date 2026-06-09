import { Track, Artist, Playlist } from "./types";

export const INITIAL_ARTISTS: Artist[] = [
  {
    id: "a1",
    name: "Vektor Kid",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    bio: "Pioneering the retro neon frontier, Vektor Kid fuses heavy synth oscillations with driving analog basslines. Hailing from Detroit, they design electronic journeys through 2088 cyber-highways.",
    followers: 124950,
    monthlyListeners: 843200,
    genres: ["Synthwave", "Cyberpunk Tech", "Electronic"],
    isFollowed: false,
  },
  {
    id: "a2",
    name: "Lofi Dreamer",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    bio: "Weaving nostalgic dusty vinyl crackles and mellow Rhodes chords, Lofi Dreamer drafts ambient beats that serve as the ideal backdrop for foggy midnight study sessions and peaceful tea rituals.",
    followers: 345020,
    monthlyListeners: 1564030,
    genres: ["Lofi Chill", "Ambient Space", "Downtempo"],
    isFollowed: true,
  },
  {
    id: "a3",
    name: "Maya Rose",
    avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    bio: "Maya Rose is an acoustic folk songsmith known for her intimate wooden guitar melodies and warm, vulnerability-laden lyrics recorded deep within the forests near Portland, Oregon.",
    followers: 89300,
    monthlyListeners: 410500,
    genres: ["Acoustic", "Indie Folk", "Classical Piano"],
    isFollowed: false,
  },
  {
    id: "a4",
    name: "Hyperion-9",
    avatarUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&q=80",
    bio: "An enigmatic sound hacking duo specializing in high-speed cybernetics, industrial beats, and audio-video glitch arrays. They blend immersive video feedback with hard-hitting electronic synthesis.",
    followers: 182400,
    monthlyListeners: 924510,
    genres: ["Cyberpunk Tech", "Industrial", "Synthwave"],
    isFollowed: false,
  },
  {
    id: "a5",
    name: "Nebula",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
    bio: "Nebula is a sound-canvas designer focusing on slow-evolving cosmic frequencies, solar winds playback, and deep-space cinematic atmosphere designed for deep meditation and dream state induction.",
    followers: 201100,
    monthlyListeners: 780440,
    genres: ["Ambient Space", "Downtempo", "Classical Piano"],
    isFollowed: false,
  },
  {
    id: "a6",
    name: "The Leo Quartet",
    avatarUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=150&q=80",
    bio: "This New York avant-garde ensemble takes traditional live jazz and feeds it through looping delays, cosmic envelope filters, and live atmospheric sampling, redefining acoustic improvisation.",
    followers: 54100,
    monthlyListeners: 231500,
    genres: ["Jazz Fusion", "Downtempo", "Acoustic"],
    isFollowed: false,
  }
];

export const INITIAL_TRACKS: Track[] = [
  {
    id: "t1",
    title: "Sunset Highway",
    artist: "Vektor Kid",
    artistId: "a1",
    album: "Neon Horizons",
    coverUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=350&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    duration: 372,
    genre: "Synthwave",
    playsCount: 234105,
    lyrics: `Cruising under neon violet trees
The retro breeze is holding tight on me
Analog lines, electronic skies
No one's looking back into his eyes.

Midnight sun is starting to unfold
The cyber grid is singing keys of gold
Hold on tight, the drive has just begun
We're speeding down the street, we are the one.`
  },
  {
    id: "t2",
    title: "Rainy Cafe",
    artist: "Lofi Dreamer",
    artistId: "a2",
    album: "Lazy Sunday",
    coverUrl: "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=350&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    duration: 423,
    genre: "Lofi Chill",
    playsCount: 1459200,
    lyrics: `[Instrumental Track]
Perfect rain drizzles over the coffee counter.
Relax as the dusty vinyl records keep turning inside your mind.
Sip warm hazelnut brew. Let the melodies wash away your deadlines.`
  },
  {
    id: "t3",
    title: "Acoustic Whispers",
    artist: "Maya Rose",
    artistId: "a3",
    album: "Woodland Chronicles",
    coverUrl: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=350&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    duration: 302,
    genre: "Acoustic",
    playsCount: 45290,
    lyrics: `Leaves of mahogany, roots in the soil
I watch the tea kettle start to boil
A soft string vibrato, a song of the dove
Returning to things that resemble true love.

Whisper in the wind, tell me your secrets
The forest retains everything that we kept
Acoustic echoes, wooden memories
Holding your hand in the cold winter breeze.`
  },
  {
    id: "t4",
    title: "Cybernetic Pulse",
    artist: "Hyperion-9",
    artistId: "a4",
    album: "Silicon Grid",
    coverUrl: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=350&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    duration: 334,
    genre: "Cyberpunk Tech",
    playsCount: 92350,
    lyrics: `[Pulse Core Running...]
SYSTEM INTRUSION DETECTED.
Override complete. Syncing database lines.
Dripping neon adrenaline.
We live inside the copper, we thrive under the wire.
Power is control, control is desire.`
  },
  {
    id: "t5",
    title: "Stargazing",
    artist: "Nebula",
    artistId: "a5",
    album: "Infinite Echoes",
    coverUrl: "https://images.unsplash.com/photo-1464802686167-b939a6910659?auto=format&fit=crop&w=350&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    duration: 362,
    genre: "Ambient Space",
    playsCount: 887410,
    lyrics: `[Deep Orbit Soundscape]
Floating past Jupiter's red eye.
No gravity, just pure frequency.
Listen to the subbass humming of the spacecraft engines.
Cosmic dust reflects off your visor container.`
  },
  {
    id: "t6",
    title: "Golden Hour Jazz",
    artist: "The Leo Quartet",
    artistId: "a6",
    album: "Vortex Lounge",
    coverUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=350&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    duration: 382,
    genre: "Jazz Fusion",
    playsCount: 22800,
    lyrics: `[Cosmic Jazz Solo]
Deep electric bass rolls into a syncopated drum line.
A saxophone loops in digital reverb.
Sit back in the velvet armchair and watch the city dusk settle over rooftops.`
  },
  {
    id: "t7",
    title: "Moonlight Sonata",
    artist: "Maya Rose", // Classic piano played by Maya in our context
    artistId: "a3",
    album: "Historical Keys",
    coverUrl: "https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?auto=format&fit=crop&w=350&q=80",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
    duration: 412,
    genre: "Classical Piano",
    playsCount: 914000,
    lyrics: `[Somatic Keys]
Rich classical piano chords.
Beethoven's sonata played with meticulous contemporary timing.
Close your eyes, feel each minor key strike, resonating in the deep dark.`
  }
];

export const PRESET_PLAYLISTS: Playlist[] = [
  {
    id: "p1",
    name: "Cosmic Study Sessions",
    description: "Relaxing lo-fi jams, ambient space drones, and calm acoustic strings for studying or winding down.",
    tracks: [INITIAL_TRACKS[1], INITIAL_TRACKS[4], INITIAL_TRACKS[2], INITIAL_TRACKS[6]],
    coverUrl: "https://images.unsplash.com/photo-1516981879613-9f5da904015f?auto=format&fit=crop&w=350&q=80",
  },
  {
    id: "p2",
    name: "Cyberpunk Adrenaline",
    description: "Hard hitting synthwave, retro analog drives, and dark electronic pulses to fuel coding marathons or late-night operations.",
    tracks: [INITIAL_TRACKS[0], INITIAL_TRACKS[3], INITIAL_TRACKS[5]],
    coverUrl: "https://images.unsplash.com/photo-1515621061946-eff1c2a352bd?auto=format&fit=crop&w=350&q=80",
  },
  {
    id: "p3",
    name: "Acoustic Zen",
    description: "Pure instruments, intimate guitars, and organic grand piano melodies for mindful decompression.",
    tracks: [INITIAL_TRACKS[2], INITIAL_TRACKS[6], INITIAL_TRACKS[1]],
    coverUrl: "https://images.unsplash.com/photo-1550985543-f47f38aeee65?auto=format&fit=crop&w=350&q=80",
  }
];
