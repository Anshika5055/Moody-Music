import React, { useState, useRef, useEffect } from "react";
import { loadYouTubeIframeAPI } from "../utils/youtube";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Repeat,
  Shuffle,
  Maximize2,
  Plus,
  Minus,
  Music,
} from "lucide-react";
import "./MusicPlayer.css";

const MusicPlayer = ({
  currentSong,
  isPlaying,
  onPlayPause,
  onNext,
  onPrevious,
  onSongEnd,
  onFullScreenOpen,
  isShuffled = false,
  onToggleShuffle,
  onTimeChange,
  seekToTime,
  onSeekApplied,
}) => {
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isShuffledLocal, setIsShuffledLocal] = useState(isShuffled);
  const [isRepeated, setIsRepeated] = useState(false);

  const audioRef = useRef(null);
  const ytContainerRef = useRef(null);
  const ytPlayerRef = useRef(null);
  const ytTickRef = useRef(null);
  const progressRef = useRef(null);
  const isSeekingRef = useRef(false);

  useEffect(() => {
    setCurrentTime(0);
    setDuration(0);
    if (!currentSong) return;

    if (currentSong.youtubeId) {
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch (e) {}
        ytPlayerRef.current = null;
      }
      loadYouTubeIframeAPI().then((YT) => {
        if (!ytContainerRef.current) return;
        ytPlayerRef.current = new YT.Player(ytContainerRef.current, {
          videoId: currentSong.youtubeId,
          playerVars: {
            autoplay: 0,
            controls: 0,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
          },
          events: {
            onReady: () => {
              try {
                ytPlayerRef.current.setVolume(
                  Math.round((isMuted ? 0 : volume) * 100)
                );
              } catch (e) {}
              try {
                const d = ytPlayerRef.current.getDuration();
                if (d) setDuration(d);
              } catch (e) {}
              if (isPlaying) {
                try {
                  ytPlayerRef.current.playVideo();
                } catch (e) {}
              }
              clearInterval(ytTickRef.current);
              ytTickRef.current = setInterval(() => {
                try {
                  const t = ytPlayerRef.current.getCurrentTime();
                  const d = ytPlayerRef.current.getDuration();
                  if (!isSeekingRef.current) setCurrentTime(t || 0);
                  if (d) setDuration(d);
                  if (onTimeChange) onTimeChange(t || 0, d);
                } catch (e) {}
              }, 250);
            },
            onStateChange: (e) => {
              if (e.data === 0 && onSongEnd) {
                onSongEnd();
              }
            },
          },
        });
      });
    } else if (audioRef.current) {
      audioRef.current.src = currentSong.audioUrl;
      audioRef.current.load();
    }
  }, [currentSong]);

  useEffect(() => {
    if (currentSong?.youtubeId && ytPlayerRef.current) {
      try {
        ytPlayerRef.current.setVolume(Math.round((isMuted ? 0 : volume) * 100));
      } catch (e) {}
    } else if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted, currentSong]);

  useEffect(() => {
    if (currentSong?.youtubeId && ytPlayerRef.current) {
      try {
        if (isPlaying) ytPlayerRef.current.playVideo();
        else ytPlayerRef.current.pauseVideo();
      } catch (e) {}
    } else if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch((error) => {
          console.log("Audio playback failed:", error);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentSong]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      setDuration(audioRef.current.duration);
      if (onTimeChange)
        onTimeChange(audioRef.current.currentTime, audioRef.current.duration);
    }
  };

  const handleProgressClick = (e) => {
    if (audioRef.current && progressRef.current) {
      const rect = progressRef.current.getBoundingClientRect();
      const percent = (e.clientX - rect.left) / rect.width;
      const newTime = percent * audioRef.current.duration;
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const getClientX = (event) => {
    if (event.touches && event.touches.length > 0) {
      return event.touches[0].clientX;
    }
    return event.clientX;
  };

  const seekToClientX = (clientX) => {
    if (!progressRef.current) return;
    const rect = progressRef.current.getBoundingClientRect();
    const clamped = Math.max(rect.left, Math.min(clientX, rect.right));
    const percent = (clamped - rect.left) / rect.width;
    const newTime = percent * (duration || 0);
    if (currentSong?.youtubeId && ytPlayerRef.current) {
      try {
        ytPlayerRef.current.seekTo(newTime, true);
      } catch (e) {}
      setCurrentTime(newTime);
    } else if (audioRef.current) {
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
    if (onTimeChange) onTimeChange(newTime, duration);
  };

  const handleSeekStart = (event) => {
    if (!progressRef.current) return;
    isSeekingRef.current = true;
    seekToClientX(getClientX(event));
    window.addEventListener("mousemove", handleSeekMove);
    window.addEventListener("touchmove", handleSeekMove, { passive: false });
    window.addEventListener("mouseup", handleSeekEnd);
    window.addEventListener("touchend", handleSeekEnd);
  };

  const handleSeekMove = (event) => {
    if (!isSeekingRef.current) return;
    event.preventDefault?.();
    seekToClientX(getClientX(event));
  };

  const handleSeekEnd = () => {
    isSeekingRef.current = false;
    window.removeEventListener("mousemove", handleSeekMove);
    window.removeEventListener("touchmove", handleSeekMove);
    window.removeEventListener("mouseup", handleSeekEnd);
    window.removeEventListener("touchend", handleSeekEnd);
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);

    // Auto-mute when volume reaches 0
    if (newVolume === 0) {
      setIsMuted(true);
    } else {
      setIsMuted(false);
    }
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

  const formatTime = (time) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  if (!currentSong) {
    return null;
  }

  const handleEnded = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
    setCurrentTime(0);
    if (onSongEnd) onSongEnd();
  };

  useEffect(() => {
    return () => {
      clearInterval(ytTickRef.current);
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch (e) {}
        ytPlayerRef.current = null;
      }
    };
  }, []);

  // Apply external seek requests from parent (e.g., fullscreen player)
  useEffect(() => {
    if (seekToTime == null) return;
    const target = Math.max(0, Math.min(seekToTime, duration || seekToTime));
    if (currentSong?.youtubeId && ytPlayerRef.current) {
      try {
        ytPlayerRef.current.seekTo(target, true);
      } catch (e) {}
      setCurrentTime(target);
    } else if (audioRef.current) {
      audioRef.current.currentTime = target;
      setCurrentTime(target);
    }
    if (onTimeChange) onTimeChange(target, duration);
    onSeekApplied && onSeekApplied();
  }, [seekToTime]);

  return (
    <div className="music-player">
      {currentSong.youtubeId ? (
        <div className="yt-mini-container">
          <div
            ref={ytContainerRef}
            style={{ width: 0, height: 0, overflow: "hidden" }}
          />
        </div>
      ) : (
        <audio
          ref={audioRef}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
          onLoadedMetadata={handleTimeUpdate}
        />
      )}

      <div className="player-info">
        <div className="current-card">
          <div className="current-art">
            {currentSong.coverArt ? (
              <img src={currentSong.coverArt} alt={currentSong.title} />
            ) : (
              <div className="current-art-fallback">
                <Music size={18} />
              </div>
            )}
            <div className={`eq ${isPlaying ? "on" : "off"}`} aria-hidden>
              <span />
              <span />
              <span />
            </div>
          </div>
          <div className="music-info">
            <h4 className="song-title">{currentSong.title}</h4>
            <p className="song-artist">{currentSong.artist}</p>
          </div>
        </div>

        <div className="music-actions">
          <button
            className="control-btn"
            onClick={toggleShuffle}
            title="Shuffle"
          >
            <Shuffle size={18} className={isShuffledLocal ? "active" : ""} />
          </button>

          <button className="control-btn" onClick={onPrevious} title="Previous">
            <SkipBack size={20} />
          </button>

          <button
            className="control-btn play-btn"
            onClick={onPlayPause}
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </button>

          <button className="control-btn" onClick={onNext} title="Next">
            <SkipForward size={20} />
          </button>

          <button className="control-btn" onClick={toggleRepeat} title="Repeat">
            <Repeat size={18} className={isRepeated ? "active" : ""} />
          </button>
        </div>

        <div className="player-progress">
          <span className="time-display">{formatTime(currentTime)}</span>
          <div
            className="progress-bar"
            ref={progressRef}
            onClick={handleProgressClick}
            onMouseDown={handleSeekStart}
            onTouchStart={handleSeekStart}
            role="slider"
            aria-valuemin={0}
            aria-valuemax={duration || 0}
            aria-valuenow={currentTime || 0}
          >
            <div
              className="progress-fill"
              style={{
                width: `${
                  duration && duration > 0
                    ? Math.min(100, (currentTime / duration) * 100)
                    : 0
                }%`,
              }}
            />
          </div>
          <span className="time-display">{formatTime(duration)}</span>
        </div>

        <div className="volume-controls">
          <button
            className="control-btn"
            onClick={toggleMute}
            title={isMuted || volume === 0 ? "Unmute" : "Mute"}
          >
            {isMuted || volume === 0 ? (
              <VolumeX size={18} />
            ) : (
              <Volume2 size={18} />
            )}
          </button>
          <button
            className="control-btn"
            onClick={handleVolumeDown}
            title="Volume Down"
          >
            <Minus size={16} />
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={handleVolumeChange}
            className="volume-slider"
          />
          <button
            className="control-btn"
            onClick={handleVolumeUp}
            title="Volume Up"
          >
            <Plus size={16} />
          </button>
          <button
            className="control-btn mini-fullscreen-btn"
            onClick={onFullScreenOpen}
            title="Full Screen Player"
          >
            <Maximize2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MusicPlayer;
