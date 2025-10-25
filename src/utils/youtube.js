// Lightweight YouTube utilities: Data API search and IFrame API loader

const YT_IFRAME_SRC = "https://www.youtube.com/iframe_api";

let iframeApiPromise = null;

export function loadYouTubeIframeAPI() {
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (iframeApiPromise) return iframeApiPromise;

  iframeApiPromise = new Promise((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      prev && prev();
      resolve(window.YT);
    };
    const tag = document.createElement("script");
    tag.src = YT_IFRAME_SRC;
    document.head.appendChild(tag);
  });

  return iframeApiPromise;
}

function iso8601DurationToSeconds(iso) {
  // Very small parser for patterns like PT4M22S, PT1H2M, PT59S
  const match = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || "");
  if (!match) return 0;
  const hours = parseInt(match[1] || "0", 10);
  const minutes = parseInt(match[2] || "0", 10);
  const seconds = parseInt(match[3] || "0", 10);
  return hours * 3600 + minutes * 60 + seconds;
}

export async function searchYouTubeVideoId({ title, artist }) {
  const apiKey = process.env.REACT_APP_YOUTUBE_API_KEY;
  console.log(
    "YouTube API Key loaded:",
    apiKey ? "Yes (length: " + apiKey.length + ")" : "No"
  );
  if (!apiKey) {
    console.warn("Missing REACT_APP_YOUTUBE_API_KEY; YouTube search disabled");
    return null;
  }

  const q = encodeURIComponent(`${title} ${artist} audio`);
  const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=1&q=${q}&key=${apiKey}`;
  const searchRes = await fetch(searchUrl);
  if (!searchRes.ok) return null;
  const searchJson = await searchRes.json();
  const item = searchJson.items && searchJson.items[0];
  if (!item) return null;
  const videoId = item.id && item.id.videoId;
  if (!videoId) return null;

  // Fetch duration
  const videoUrl = `https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${videoId}&key=${apiKey}`;
  const videoRes = await fetch(videoUrl);
  if (!videoRes.ok) return { videoId };
  const videoJson = await videoRes.json();
  const details =
    videoJson.items && videoJson.items[0] && videoJson.items[0].contentDetails;
  const durationSeconds = iso8601DurationToSeconds(details?.duration);
  return { videoId, durationSeconds };
}

export function formatSecondsToMmSs(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}
