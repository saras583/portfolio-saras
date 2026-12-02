/**
 * Optional serverless endpoint (Vercel / Netlify) for YouTube Data API v3.
 * Uses process.env.YOUTUBE_API_KEY when configured to load the full uploads
 * playlist; otherwise falls back to YouTube's limited public RSS feed.
 */

const CHANNEL_ID = process.env.YOUTUBE_CHANNEL_ID || 'UCAbWkauVHJ2yN6f3YI3KoTg';
const CHANNEL_HANDLE_URL = process.env.YOUTUBE_CHANNEL_URL || 'https://www.youtube.com/@SarasskumarTech';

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
  const longFormPlaylistId = CHANNEL_ID.startsWith('UC')
    ? `UULF${CHANNEL_ID.slice(2)}`
    : CHANNEL_ID;
  const fallbackPlaylistId = CHANNEL_ID.startsWith('UC')
    ? `UU${CHANNEL_ID.slice(2)}`
    : CHANNEL_ID;

  const channelRes = await fetch(`https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${CHANNEL_ID}&key=${apiKey}`);

  async function fetchPlaylist(playlistId) {
    const collected = [];
    let pageToken = '';
    do {
      const pageUrl = new URL('https://www.googleapis.com/youtube/v3/playlistItems');
      pageUrl.search = new URLSearchParams({
        part: 'snippet', maxResults: '50', playlistId, key: apiKey,
        ...(pageToken ? { pageToken } : {}),
      }).toString();
      const playlistRes = await fetch(pageUrl);
      if (!playlistRes.ok) throw new Error(`YouTube playlist API returned ${playlistRes.status}`);
      const playlistData = await playlistRes.json();
      collected.push(...(playlistData.items || []));
      pageToken = playlistData.nextPageToken || '';
    } while (pageToken);
    return collected;
  }

  let usedLongFormPlaylist = true;
  let items;
  try {
    items = await fetchPlaylist(longFormPlaylistId);
  } catch (_) {
    usedLongFormPlaylist = false;
    items = await fetchPlaylist(fallbackPlaylistId);
  }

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
  }).filter(video => video.videoId && (usedLongFormPlaylist || video.durationSeconds > 60));

  return { source: 'youtube-data-api', stats, videos };
}

async function fetchFromVideosTab() {
  const res = await fetch(`${CHANNEL_HANDLE_URL}/videos`, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
    },
  });
  if (!res.ok) throw new Error(`YouTube videos tab returned ${res.status}`);
  const html = await res.text();
  const match = html.match(/var ytInitialData = (\{.*?\});<\/script>/);
  if (!match) throw new Error('ytInitialData not found on YouTube videos tab');
  const data = JSON.parse(match[1]);
  const tabs = data.contents?.twoColumnBrowseResultsRenderer?.tabs || [];
  const vTab = tabs.find(t => t.tabRenderer?.selected)?.tabRenderer;
  const contents = vTab?.content?.richGridRenderer?.contents || [];

  const videos = contents
    .map(c => c.richItemRenderer?.content?.lockupViewModel)
    .filter(Boolean)
    .map(vm => {
      const videoId = vm.contentId || '';
      const title = vm.metadata?.lockupMetadataViewModel?.title?.content || '';
      const metaRows = vm.metadata?.lockupMetadataViewModel?.metadata?.contentMetadataViewModel?.metadataRows || [];
      const parts = metaRows.flatMap(r => r.metadataParts || []).map(p => p.text?.content).filter(Boolean);
      const publishedAt = parts.find(p => /ago/i.test(p)) || parts[parts.length - 1] || '';
      const duration = vm.contentImage?.thumbnailViewModel?.overlays?.[0]?.thumbnailBottomOverlayViewModel?.badges?.[0]?.thumbnailBadgeViewModel?.text || '';
      return {
        videoId,
        title,
        publishedAt,
        thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        url: `https://www.youtube.com/watch?v=${videoId}`,
        duration,
      };
    })
    .filter(v => v.videoId && v.title);

  if (videos.length === 0) throw new Error('No long-form videos found on videos tab');
  return { source: 'youtube-videos-tab', stats: null, videos };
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
    let payload;
    if (apiKey) {
      payload = await fetchFromDataApi(apiKey);
    } else {
      try {
        payload = await fetchFromVideosTab();
      } catch (_) {
        payload = await fetchFromRss();
      }
    }
    res.status(200).json(payload);
  } catch (err) {
    res.status(502).json({ error: err.message || 'Unable to load YouTube feed' });
  }
};
