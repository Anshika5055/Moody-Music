import React, { useEffect, useState, useRef } from "react";
import { Music } from "lucide-react";
import "./LoadingScreen.css";

const LoadingScreen = ({ onLoadingComplete }) => {
  const [progress, setProgress] = useState(0); // 0 to 1
  const [activeMessageIndex, setActiveMessageIndex] = useState(0);
  const hasCompleted = useRef(false);

  const messages = [
    "🎵 Tuning the instruments...",
    "🎶 Preparing your mood...",
    "🎧 Loading the perfect playlist...",
    "✨ Almost ready to rock...",
    "🚀 Launching your music journey...",
  ];

  useEffect(() => {
    if (hasCompleted.current) return;

    const totalMs = 6000;
    const start = performance.now();

    const interval = setInterval(() => {
      const now = performance.now();
      const pct = Math.min(1, (now - start) / totalMs);
      setProgress(pct);

      // Activate messages sequentially
      const messageCount = messages.length;
      const messageIndex = Math.min(
        messageCount - 1,
        Math.floor(pct * messageCount)
      );
      setActiveMessageIndex(messageIndex);

      if (pct === 1) {
        clearInterval(interval);
        hasCompleted.current = true;
        setTimeout(() => onLoadingComplete(), 300);
      }
    }, 16); // ~60fps

    return () => clearInterval(interval);
  }, [onLoadingComplete, messages.length]);

  return (
    <div className="loading-screen">
      <div className="loading-background">
        <div className="floating-notes">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="floating-note"
              style={{
                "--delay": `${i * 0.2}s`,
                "--x": `${Math.random() * 100}%`,
                "--y": `${Math.random() * 100}%`,
              }}
            >
              {["♪", "♫", "♬", "♩", "♭", "♯"][i % 6]}
            </div>
          ))}
        </div>

        <div className="pulse-circles">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="pulse-circle"
              style={{ "--delay": `${i * 0.5}s` }}
            />
          ))}
        </div>
      </div>

      <div className="loading-content show">
        <div className="loading-logo">
          <div className="logo-icon">
            <Music size={80} />
            <div className="logo-glow" />
          </div>
          <h1 className="logo-text">Mood Music</h1>
          <p className="logo-subtitle">Your Perfect Soundtrack</p>
        </div>

        <div className="loading-progress">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          <div className="progress-text">
            Loading {Math.floor(progress * 100)}%
          </div>
        </div>

        <div className="loading-messages">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`message-item ${
                i === activeMessageIndex ? "active" : ""
              }`}
            >
              {msg}
            </div>
          ))}
        </div>

        <div className="loading-icons">
          <div className="floating-icon music-note">♪</div>
          <div className="floating-icon heart">❤️</div>
          <div className="floating-icon star">⭐</div>
          <div className="floating-icon zap">⚡</div>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
