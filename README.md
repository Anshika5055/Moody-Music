## Environment Setup

Create a `.env` file in the project root with your YouTube Data API v3 key:

```
REACT_APP_YOUTUBE_API_KEY=YOUR_API_KEY_HERE
```

Restart the dev server after adding or changing `.env`.

If you don't want to commit your key, keep it in `.env` (already git-ignored) and optionally commit an example file locally named `.env.example` with the placeholder value for others to copy.

### Getting a YouTube API Key

- Create a project in Google Cloud Console
- Enable "YouTube Data API v3"
- Create credentials → API key
- Restrict the key (API restriction + HTTP referrers)
