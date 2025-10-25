// Fetch 90 songs for a given mood using iTunes Search API as a free source
// No API key required. This normalizes results to the app's song shape.

const MOOD_TO_TERMS = {
  happy: ["happy", "joy", "feel good", "upbeat"],
  sad: ["sad", "melancholy", "heartbreak", "ballad"],
  energetic: ["energetic", "power", "workout", "party"],
  calm: ["calm", "chill", "ambient", "relax"],
  romantic: ["romantic", "love", "valentine", "affection"],
  nostalgic: ["classic", "retro", "nostalgic", "oldies"],
};

function pickSearchTerm(mood) {
  const terms = MOOD_TO_TERMS[mood] || ["music"];
  return terms[Math.floor(Math.random() * terms.length)];
}

function normalizeTrackToSong(track, idx) {
  return {
    id: track.trackId || idx,
    title: track.trackName || "Unknown Title",
    artist: track.artistName || "Unknown Artist",
    genre: track.primaryGenreName || "Pop",
    mood: "mix",
    energy: "medium",
    tempo: "medium",
    year: track.releaseDate
      ? new Date(track.releaseDate).getFullYear()
      : undefined,
    audioUrl: null,
    duration: track.trackTimeMillis
      ? `${Math.floor(track.trackTimeMillis / 60000)}:${String(
          Math.floor((track.trackTimeMillis % 60000) / 1000)
        ).padStart(2, "0")}`
      : "3:30",
    album: track.collectionName || "",
    coverArt: track.artworkUrl100?.replace("100x100bb", "300x300bb"),
    youtubeId: undefined,
  };
}

export async function fetchSongsForMood(mood, count = 50, genre) {
  const baseTerm = pickSearchTerm(mood);
  const g = (genre || "").toString().trim();
  const isBollywood = g.toLowerCase() === "bollywood";
  const country = isBollywood ? "IN" : "US";
  const term = isBollywood
    ? `${baseTerm} bollywood hindi`
    : g && g.toLowerCase() !== "all"
    ? `${baseTerm} ${g}`
    : baseTerm;
  // iTunes caps at 200 per request; we fetch 200 and dedupe
  const url = `https://itunes.apple.com/search?media=music&entity=song&country=${country}&limit=200&term=${encodeURIComponent(
    term
  )}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`iTunes request failed: ${res.status}`);
  const json = await res.json();
  const tracks = Array.isArray(json.results) ? json.results : [];
  let normalized = tracks
    .filter((t) => t.wrapperType === "track")
    .map((t, i) => normalizeTrackToSong(t, i));

  // Optional genre filter (case-insensitive contains)
  if (genre && String(genre).toLowerCase() !== "all") {
    const g = String(genre).toLowerCase();
    normalized = normalized.filter(
      (s) =>
        (s.genre || "").toLowerCase().includes(g) ||
        (s.album || "").toLowerCase().includes(g) ||
        (s.title || "").toLowerCase().includes(g)
    );
  }

  // Deduplicate by title+artist and shuffle
  const seen = new Set();
  const unique = [];
  for (const s of normalized) {
    const key = `${(s.title || "").toLowerCase()}|${(
      s.artist || ""
    ).toLowerCase()}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(s);
    }
  }

  for (let i = unique.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [unique[i], unique[j]] = [unique[j], unique[i]];
  }

  return unique.slice(0, count);
}
