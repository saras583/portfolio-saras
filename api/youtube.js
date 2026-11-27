/**
 * Optional serverless endpoint (Vercel / Netlify) for YouTube Data API v3.
 * Uses process.env.YOUTUBE_API_KEY when configured to load the full uploads
 * playlist; otherwise falls back to YouTube's limited public RSS feed.
 */

const CHANNEL_ID = process.env.YOUTUBE_CHANNEL_ID || 'UCAbWkauVHJ2yN6f3YI3KoTg';

function formatDuration(isoDuration) {
  if (!isoDuration) return '';
  const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return '';
  const h = parseInt(match[1] || '0', 10);
  const m = parseInt(match[2] || '0', 10);
  const s = parseInt(match[3] || '0', 10);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function durationInSeconds(isoDuration) {
  const match = String(isoDuration || '').match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  return (Number(match[1] || 0) * 3600) + (Number(match[2] || 0) * 60) + Number(match[3] || 0);
}

function decodeXml(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

async function fetchFromDataApi(apiKey) {
  const uploadsPlaylistId = CHANNEL_ID.startsWith('UC')
    ? `UU${CHANNEL_ID.slice(2)}`
    : CHANNEL_ID;

  const channelRes = await fetch(`https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${CHANNEL_ID}&key=${apiKey}`);
  const items = [];
  let pageToken = '';
  do {
    const pageUrl = new URL('https://www.googleapis.com/youtube/v3/playlistItems');
    pageUrl.search = new URLSearchParams({
      part: 'snippet', maxResults: '50', playlistId: uploadsPlaylistId, key: apiKey,
      ...(pageToken ? { pageToken } : {}),
    }).toString();
    const playlistRes = await fetch(pageUrl);
    if (!playlistRes.ok) throw new Error(`YouTube playlist API returned ${playlistRes.status}`);
    const playlistData = await playlistRes.json();
    items.push(...(playlistData.items || []));
    pageToken = playlistData.nextPageToken || '';
  } while (pageToken);

  const videoIds = items.map(i => i.snippet?.resourceId?.videoId).filter(Boolean);

  const durations = {};
  for (let i = 0; i < videoIds.length; i += 50) {
    const batch = videoIds.slice(i, i + 50);
    const videosRes = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${batch.join(',')}&key=${apiKey}`
    );
    if (videosRes.ok) {
      const videosData = await videosRes.json();
      for (const v of videosData.items || []) {
        durations[v.id] = v.contentDetails?.duration || '';
      }
    }
  }

  let stats = null;
  if (channelRes.ok) {
    const channelData = await channelRes.json();
    const s = channelData.items?.[0]?.statistics;
    if (s) {
      stats = {
        subscribers: Number(s.subscriberCount),
        videos: Number(s.videoCount),
        views: Number(s.viewCount),
      };
    }
  }

  const videos = items.map(item => {
    const videoId = item.snippet?.resourceId?.videoId;
    const thumbs = item.snippet?.thumbnails || {};
    const isoDuration = durations[videoId] || '';
    return {
      videoId,
      title: item.snippet?.title || '',
      publishedAt: item.snippet?.publishedAt || '',
      thumbnail: thumbs.high?.url || thumbs.medium?.url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      duration: formatDuration(isoDuration),
      durationSeconds: durationInSeconds(isoDuration),
    };
  }).filter(video => video.videoId && video.durationSeconds > 180);

  return { source: 'youtube-data-api', stats, videos };
}

async function fetchFromRss() {
  const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const rssRes = await fetch(rssUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; PortfolioFeed/1.0)',
        'Accept': 'application/atom+xml, application/xml, text/xml',
      },
    });
    clearTimeout(timer);
    if (rssRes.ok) {
      const xml = await rssRes.text();
      const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].slice(0, 50);
      if (entries.length > 0) {
        const videos = entries
          .map(([, entry]) => {
            const videoId = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1] || '';
            const title = decodeXml(entry.match(/<title>([^<]+)<\/title>/)?.[1] || '');
            const publishedAt = entry.match(/<published>([^<]+)<\/published>/)?.[1] || '';
            const link = entry.match(/<link[^>]+href="([^"]+)"/)?.[1] || `https://www.youtube.com/watch?v=${videoId}`;
            const thumbnail = entry.match(/<media:thumbnail[^>]+url="([^"]+)"/)?.[1] || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
            return { videoId, title, publishedAt, thumbnail, url: link, duration: '' };
          })
          // Exclude YouTube Shorts
          .filter(v => !v.url.includes('/shorts/'))
          .slice(0, 50);
        return { source: 'youtube-rss', stats: null, videos };
      }
    }
  } catch (_) {
    // Fall back to rss2json gateway
  }

  const gatewayRes = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${rssUrl}`);
  if (!gatewayRes.ok) {
    throw new Error(`YouTube RSS gateway returned ${gatewayRes.status}`);
  }
  const gatewayData = await gatewayRes.json();
  if (gatewayData.status !== 'ok' || !Array.isArray(gatewayData.items) || gatewayData.items.length === 0) {
    throw new Error('No YouTube videos available from RSS gateway');
  }
  // Filter out YouTube Shorts (their URLs contain /shorts/)
  const longFormItems = gatewayData.items.filter(item => !String(item.link || '').includes('/shorts/'));

  const videos = longFormItems.slice(0, 50).map(item => {
    const guidMatch = String(item.guid || '').match(/yt:video:([a-zA-Z0-9_-]+)/);
    const urlMatch = String(item.link || '').match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    const videoId = guidMatch?.[1] || urlMatch?.[1] || '';
    return {
      videoId,
      title: item.title || '',
      publishedAt: item.pubDate || '',
      thumbnail: item.thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      url: item.link || `https://www.youtube.com/watch?v=${videoId}`,
      duration: '',
    };
  }).filter(v => v.videoId);

  return { source: 'youtube-rss-gateway', stats: null, videos };
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=1800');
  try {
    const apiKey = process.env.YOUTUBE_API_KEY;
    const payload = apiKey ? await fetchFromDataApi(apiKey) : await fetchFromRss();
    res.status(200).json(payload);
  } catch (err) {
    res.status(502).json({ error: err.message || 'Unable to load YouTube feed' });
  }
};
