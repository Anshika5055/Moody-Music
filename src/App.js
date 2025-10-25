import React, { useState, useEffect } from "react";
import { searchYouTubeVideoId } from "./utils/youtube";
import { getMoodRecommendations } from "./data/musicDatabase";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import MusicPlayer from "./components/MusicPlayer";
import FullScreenPlayer from "./components/FullScreenPlayer";
import Header from "./components/Header";
import Footer from "./components/Footer";
import LoadingScreen from "./components/LoadingScreen";
import "./App.css";

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMood, setSelectedMood] = useState(null);
  const [currentTheme, setCurrentTheme] = useState("default");
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [showFullScreen, setShowFullScreen] = useState(false);
  const [likedSongs, setLikedSongs] = useState(new Set());
  const [isShuffled, setIsShuffled] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [seekToTime, setSeekToTime] = useState(null);
  const [currentRecommendations, setCurrentRecommendations] = useState([]);

  const themes = {
    default: {
      primary: "#667eea",
      secondary: "#764ba2",
    },
    dark: {
      primary: "#2c3e50",
      secondary: "#34495e",
    },
    light: {
      primary: "#f39c12",
      secondary: "#e67e22",
    },
    ocean: {
      primary: "#3498db",
      secondary: "#2980b9",
    },
    sunset: {
      primary: "#e74c3c",
      secondary: "#c0392b",
    },
    forest: {
      primary: "#27ae60",
      secondary: "#2ecc71",
    },
  };

  useEffect(() => {
    // Apply theme to CSS variables with dynamic contrast text color
    const root = document.documentElement;
    const theme = themes[currentTheme];
    root.style.setProperty("--primary-color", theme.primary);
    root.style.setProperty("--secondary-color", theme.secondary);

    const hexToRgb = (hex) => {
      const cleaned = hex.replace("#", "");
      const bigint = parseInt(cleaned, 16);
      const r = (bigint >> 16) & 255;
      const g = (bigint >> 8) & 255;
      const b = bigint & 255;
      return { r, g, b };
    };

    const yiq = ({ r, g, b }) => (r * 299 + g * 587 + b * 114) / 1000;

    // Average the two gradient colors for approximate background
    const p = hexToRgb(theme.primary);
    const s = hexToRgb(theme.secondary);
    const avg = {
      r: Math.round((p.r + s.r) / 2),
      g: Math.round((p.g + s.g) / 2),
      b: Math.round((p.b + s.b) / 2),
    };
    const textColor = yiq(avg) >= 140 ? "#111111" : "#ffffff";
    root.style.setProperty("--text-on-background", textColor);
  }, [currentTheme, themes]);

  const handleLoadingComplete = () => {
    setIsLoading(false);
  };

  const handleMoodSelect = async (mood) => {
    setSelectedMood(mood);
    setCurrentSongIndex(0);
    setCurrentSong(null);
    setIsPlaying(false);
  };

  const handlePlaySong = async (song, index) => {
    // Attach YouTube id/duration if not present
    let enriched = song;
    if (!song.youtubeId) {
      try {
        const result = await searchYouTubeVideoId({
          title: song.title,
          artist: song.artist,
        });
        if (result?.videoId) {
          enriched = {
            ...song,
            youtubeId: result.videoId,
            youtubeDurationSeconds: result.durationSeconds,
          };
        }
      } catch (e) {
        console.warn("YouTube search failed", e);
      }
    }
    setCurrentSong(enriched);
    setCurrentSongIndex(index);
    setIsPlaying(true);
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    if (!selectedMood || !currentRecommendations.length) return;
    const list = currentRecommendations;
    if (!list || list.length === 0) return;
    if (isShuffled) {
      if (list.length === 1) return;
      let nextIndex = currentSongIndex;
      while (nextIndex === currentSongIndex) {
        nextIndex = Math.floor(Math.random() * list.length);
      }
      handlePlaySong(list[nextIndex], nextIndex);
    } else {
      const nextIndex = (currentSongIndex + 1) % list.length;
      handlePlaySong(list[nextIndex], nextIndex);
    }
  };

  const handlePrevious = () => {
    if (!selectedMood || !currentRecommendations.length) return;
    const list = currentRecommendations;
    if (!list || list.length === 0) return;
    if (isShuffled) {
      if (list.length === 1) return;
      let prevIndex = currentSongIndex;
      while (prevIndex === currentSongIndex) {
        prevIndex = Math.floor(Math.random() * list.length);
      }
      handlePlaySong(list[prevIndex], prevIndex);
    } else {
      const prevIndex = (currentSongIndex - 1 + list.length) % list.length;
      handlePlaySong(list[prevIndex], prevIndex);
    }
  };

  const handleSongEnd = () => {
    handleNext();
  };

  const handleToggleShuffle = () => {
    setIsShuffled((prev) => !prev);
  };

  const handleThemeChange = (themeId) => {
    setCurrentTheme(themeId);
  };

  const handleFullScreenOpen = () => {
    setShowFullScreen(true);
  };

  const handleFullScreenClose = () => {
    setShowFullScreen(false);
  };

  const handleTimeChange = (t, d) => {
    if (typeof t === "number") setCurrentTime(t);
    if (typeof d === "number") setDuration(d);
  };

  const handleRequestSeek = (t) => {
    if (typeof t === "number") setSeekToTime(t);
  };

  const handleSeekApplied = () => {
    setSeekToTime(null);
  };

  const handleLikeSong = (songId) => {
    const newLikedSongs = new Set(likedSongs);
    if (newLikedSongs.has(songId)) {
      newLikedSongs.delete(songId);
    } else {
      newLikedSongs.add(songId);
    }
    setLikedSongs(newLikedSongs);
  };

  const handleRecommendationsUpdate = (recommendations) => {
    setCurrentRecommendations(recommendations);
  };

  if (isLoading) {
    return <LoadingScreen onLoadingComplete={handleLoadingComplete} />;
  }

  return (
    <Router>
      <div className="App">
        <Header />

        <main className="main-content">
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  selectedMood={selectedMood}
                  onMoodSelect={handleMoodSelect}
                  currentTheme={currentTheme}
                  onThemeChange={handleThemeChange}
                  currentSong={currentSong}
                  isPlaying={isPlaying}
                  onPlaySong={handlePlaySong}
                  onFullScreenOpen={handleFullScreenOpen}
                  likedSongs={likedSongs}
                  onLikeSong={handleLikeSong}
                  onRecommendationsUpdate={handleRecommendationsUpdate}
                />
              }
            />
            <Route
              path="/about"
              element={<AboutPage currentTheme={currentTheme} />}
            />
            <Route
              path="/contact"
              element={<ContactPage currentTheme={currentTheme} />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <Footer />

        {currentSong && (
          <MusicPlayer
            currentSong={currentSong}
            isPlaying={isPlaying}
            onPlayPause={handlePlayPause}
            onNext={handleNext}
            onPrevious={handlePrevious}
            onSongEnd={handleSongEnd}
            onFullScreenOpen={handleFullScreenOpen}
            isShuffled={isShuffled}
            onToggleShuffle={handleToggleShuffle}
            onTimeChange={handleTimeChange}
            seekToTime={seekToTime}
            onSeekApplied={handleSeekApplied}
          />
        )}

        {showFullScreen && currentSong && (
          <FullScreenPlayer
            song={currentSong}
            isPlaying={isPlaying}
            onPlayPause={handlePlayPause}
            onNext={handleNext}
            onPrevious={handlePrevious}
            onClose={handleFullScreenClose}
            onLike={() => handleLikeSong(currentSong.id)}
            isLiked={likedSongs.has(currentSong.id)}
            isShuffled={isShuffled}
            onToggleShuffle={handleToggleShuffle}
            currentTime={currentTime}
            duration={duration}
            onRequestSeek={handleRequestSeek}
          />
        )}
      </div>
    </Router>
  );
}

export default App;
