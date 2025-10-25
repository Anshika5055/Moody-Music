import React from "react";
import MoodSelector from "../components/MoodSelector";
import ThemeSelector from "../components/ThemeSelector";
import MusicRecommendations from "../components/MusicRecommendations";
import { getMoodRecommendations } from "../data/musicDatabase";
import { fetchSongsForMood } from "../utils/itunes";

const HomePage = ({
  selectedMood,
  onMoodSelect,
  currentTheme,
  onThemeChange,
  currentSong,
  isPlaying,
  onPlaySong,
  onFullScreenOpen,
  likedSongs,
  onLikeSong,
  onRecommendationsUpdate,
}) => {
  const [recommendations, setRecommendations] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [selectedGenre, setSelectedGenre] = React.useState("all");

  React.useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!selectedMood) return;
      setLoading(true);
      try {
        const apiSongs = await fetchSongsForMood(
          selectedMood,
          50,
          selectedGenre
        );
        if (!cancelled) {
          setRecommendations(apiSongs);
          onRecommendationsUpdate(apiSongs);
        }
      } catch (e) {
        let fallback = getMoodRecommendations(selectedMood);
        if (selectedGenre && selectedGenre !== "all") {
          const g = selectedGenre.toLowerCase();
          fallback = fallback.filter((s) =>
            (s.genre || "").toLowerCase().includes(g)
          );
        }
        if (!cancelled) {
          setRecommendations(fallback);
          onRecommendationsUpdate(fallback);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [selectedMood, selectedGenre]);

  const handleGenreChange = (e) => {
    setSelectedGenre(e.target.value);
  };

  return (
    <div className="home-page">
      {/* Theme Selector at Top */}
      <div className="theme-section">
        <ThemeSelector
          currentTheme={currentTheme}
          onThemeChange={onThemeChange}
        />
      </div>

      {/* Main Content */}
      <div className="main-content">
        <MoodSelector onMoodSelect={onMoodSelect} selectedMood={selectedMood} />

        {/* Genre Selector */}
        <div className="filter-bar">
          <label>Genre</label>
          <select
            className="filter-select"
            value={selectedGenre}
            onChange={handleGenreChange}
          >
            <option value="all">All</option>
            <option value="Bollywood">Bollywood</option>
            <option value="Pop">Pop</option>
            <option value="Rock">Rock</option>
            <option value="R&B">R&B</option>
            <option value="Indie">Indie</option>
            <option value="Alternative">Alternative</option>
          </select>
        </div>

        {loading && (
          <div className="loading">
            <div className="spinner"></div>
          </div>
        )}

        {!loading && selectedMood && recommendations.length > 0 && (
          <MusicRecommendations
            mood={selectedMood}
            recommendations={recommendations}
            onPlaySong={onPlaySong}
            currentSong={currentSong}
            isPlaying={isPlaying}
            onFullScreenOpen={onFullScreenOpen}
            likedSongs={likedSongs}
            onLikeSong={onLikeSong}
          />
        )}
      </div>
    </div>
  );
};

export default HomePage;
