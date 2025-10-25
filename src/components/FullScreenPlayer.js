import React, { useState, useRef, useEffect } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Repeat,
  Shuffle,
  X,
  Heart,
  Share2,
  Download,
  Maximize2,
  Minimize2,
  Music,
  Plus,
  Minus,
} from "lucide-react";
import "./FullScreenPlayer.css";

const FullScreenPlayer = ({
  song,
  isPlaying,
  onPlayPause,
  onNext,
  onPrevious,
  onClose,
  onLike,
  isLiked = false,
  isShuffled = false,
  onToggleShuffle,
  currentTime,
  duration,
  onRequestSeek,
}) => {
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffledLocal, setIsShuffledLocal] = useState(isShuffled);
  const [isRepeated, setIsRepeated] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const progressRef = useRef(null);
  const playerRef = useRef(null);

  const handleProgressClick = (e) => {
    if (!progressRef.current || !duration) return;
    const rect = progressRef.current.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const newTime = percent * duration;
    onRequestSeek && onRequestSeek(newTime);
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    setIsMuted(false);
  };

  const stepVolume = (delta) => {
    setVolume((prev) => {
      const next = Math.max(
        0,
        Math.min(1, parseFloat((prev + delta).toFixed(2)))
      );
      if (next === 0) {
        setIsMuted(true);
      } else {
        setIsMuted(false);
      }
      return next;
    });
  };

  const handleVolumeUp = () => stepVolume(0.1);
  const handleVolumeDown = () => stepVolume(-0.1);

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  useEffect(() => {
    setIsShuffledLocal(isShuffled);
  }, [isShuffled]);

  const toggleShuffle = () => {
    setIsShuffledLocal(!isShuffledLocal);
    onToggleShuffle && onToggleShuffle();
  };

  const toggleRepeat = () => {
    setIsRepeated(!isRepeated);
  };

  const handleShare = async () => {
    try {
      const shareData = {
        title: song.title,
        text: `${song.title} — ${song.artist}`,
        url: song.audioUrl,
      };
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(song.audioUrl);
        alert("Song link copied to clipboard");
      } else {
        window.open(song.audioUrl, "_blank");
      }
    } catch (err) {
      console.log("Share failed:", err);
    }
  };

  const handleDownload = () => {
    try {
      const link = document.createElement("a");
      link.href = song.audioUrl;
      link.download = `${song.title} - ${song.artist}.mp3`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.log("Download failed:", err);
      window.open(song.audioUrl, "_blank");
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      playerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const formatTime = (time) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  if (!song) {
    return null;
  }

  return (
    <div className="fullscreen-player-overlay" onClick={onClose}>
      <div
        className="fullscreen-player"
        ref={playerRef}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Audio is managed by the mini player; we only display state and send seek requests */}

        {/* Header Controls */}
        <div className="player-header">
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
          <div className="song-info-header">
            <h3>{song.title}</h3>
            <p>{song.artist}</p>
          </div>
          <button className="fullscreen-toggle-btn" onClick={toggleFullscreen}>
            {isFullscreen ? <Minimize2 size={24} /> : <Maximize2 size={24} />}
          </button>
        </div>

        {/* Main Content */}
        <div className="player-main">
          <div className="album-art">
            <div className="album-placeholder">
              <Music size={80} />
              <h2>{song.title}</h2>
              <p>{song.artist}</p>
            </div>
          </div>

          <div className="song-details-full">
            <h1>{song.title}</h1>
            <h2>{song.artist}</h2>
            <p className="album-name">{song.album}</p>
            <div className="song-meta">
              <span className="meta-item">{song.genre}</span>
              <span className="meta-item">{song.year}</span>
              <span className="meta-item">{song.duration}</span>
            </div>
          </div>
        </div>

        {/* Player Controls */}
        <div className="player-controls-full">
          <div className="main-controls">
            <button
              className="control-btn"
              onClick={toggleShuffle}
              title="Shuffle"
            >
              <Shuffle size={20} className={isShuffledLocal ? "active" : ""} />
            </button>

            <button
              className="control-btn"
              onClick={onPrevious}
              title="Previous"
            >
              <SkipBack size={24} />
            </button>

            <button
              className="control-btn play-btn-large"
              onClick={onPlayPause}
              title={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? <Pause size={32} /> : <Play size={32} />}
            </button>

            <button className="control-btn" onClick={onNext} title="Next">
              <SkipForward size={24} />
            </button>

            <button
              className="control-btn"
              onClick={toggleRepeat}
              title="Repeat"
            >
              <Repeat size={20} className={isRepeated ? "active" : ""} />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="progress-section">
            <span className="time-display">{formatTime(currentTime)}</span>
            <div
              className="progress-bar-large"
              ref={progressRef}
              onClick={handleProgressClick}
            >
              <div
                className="progress-fill-large"
                style={{
                  width: `${duration ? (currentTime / duration) * 100 : 0}%`,
                }}
              />
            </div>
            <span className="time-display">{formatTime(duration)}</span>
          </div>

          {/* Secondary Controls */}
          <div className="secondary-controls">
            <button
              className={`control-btn ${isLiked ? "liked" : ""}`}
              onClick={onLike}
              title={isLiked ? "Unlike" : "Like"}
            >
              <Heart size={20} />
            </button>

            <button className="control-btn" title="Share" onClick={handleShare}>
              <Share2 size={20} />
            </button>

            <button
              className="control-btn"
              title="Download"
              onClick={handleDownload}
            >
              <Download size={20} />
            </button>

            <div className="volume-controls">
              <button
                className="control-btn"
                onClick={toggleMute}
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <button
                className="control-btn"
                onClick={handleVolumeDown}
                title="Volume Down"
              >
                <Minus size={18} />
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="volume-slider-large"
              />
              <button
                className="control-btn"
                onClick={handleVolumeUp}
                title="Volume Up"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FullScreenPlayer;
