export interface VideoVerificationResult {
  success: boolean;
  url: string;
  platform: 'TikTok' | 'Instagram Reels' | 'YouTube Shorts' | string;
  videoId?: string;
  title: string;
  authorName: string;
  thumbnailUrl?: string;
  views: number;
  isLiveFetched: boolean;
  verifiedAt: string;
  error?: string;
}

/**
 * Inspects a social media video link and retrieves real metadata + live view counts.
 * Uses backend API /api/verify-video with client-side fallback.
 */
export async function fetchLiveVideoDetails(url: string): Promise<VideoVerificationResult> {
  const cleanUrl = url.trim();
  if (!cleanUrl) {
    return {
      success: false,
      url: '',
      platform: 'Other',
      title: 'Invalid URL',
      authorName: '',
      views: 0,
      isLiveFetched: false,
      verifiedAt: new Date().toISOString(),
      error: 'Empty video URL provided',
    };
  }

  // 1. Try server-side inspection route
  try {
    const res = await fetch(`/api/verify-video?url=${encodeURIComponent(cleanUrl)}`);
    if (res.ok) {
      const data = await res.json();
      if (data.success) {
        return {
          success: true,
          url: cleanUrl,
          platform: data.platform || detectPlatformFromUrl(cleanUrl),
          videoId: data.videoId,
          title: data.title || 'Verified Video Clip',
          authorName: data.author || '@clipper',
          thumbnailUrl: data.thumbnail,
          views: Number(data.views) || 0,
          isLiveFetched: Boolean(data.isLiveFetched),
          verifiedAt: data.verifiedAt || new Date().toISOString(),
        };
      }
    }
  } catch (err) {
    console.warn('Server video verification route error, attempting client-side fallback:', err);
  }

  // 2. Client-side fallback if server is unreachable
  return fallbackClientInspect(cleanUrl);
}

function detectPlatformFromUrl(url: string): 'TikTok' | 'Instagram Reels' | 'YouTube Shorts' | 'Other' {
  const lower = url.toLowerCase();
  if (lower.includes('youtube.com/shorts') || lower.includes('youtu.be') || lower.includes('youtube.com/watch')) {
    return 'YouTube Shorts';
  }
  if (lower.includes('tiktok.com')) {
    return 'TikTok';
  }
  if (lower.includes('instagram.com/reel') || lower.includes('instagram.com/p/')) {
    return 'Instagram Reels';
  }
  return 'Other';
}

async function fallbackClientInspect(url: string): Promise<VideoVerificationResult> {
  const platform = detectPlatformFromUrl(url);

  if (platform === 'YouTube Shorts') {
    const ytMatch = url.match(/(?:youtube\.com\/(?:shorts\/|watch\?v=|v\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i);
    const videoId = ytMatch ? ytMatch[1] : undefined;

    let title = 'YouTube Short Clip';
    let authorName = 'YouTube Creator';
    let thumbnailUrl = videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : undefined;

    try {
      if (videoId) {
        const oembedRes = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`);
        if (oembedRes.ok) {
          const data = await oembedRes.json();
          title = data.title || title;
          authorName = data.author_name || authorName;
          thumbnailUrl = data.thumbnail_url || thumbnailUrl;
        }
      }
    } catch {
      // Ignored
    }

    return {
      success: true,
      url,
      platform,
      videoId,
      title,
      authorName,
      thumbnailUrl,
      views: 0,
      isLiveFetched: false,
      verifiedAt: new Date().toISOString(),
    };
  }

  if (platform === 'TikTok') {
    const authorMatch = url.match(/@([a-zA-Z0-9_.-]+)/);
    const authorName = authorMatch ? `@${authorMatch[1]}` : '@clipper';
    return {
      success: true,
      url,
      platform,
      title: 'TikTok Video Submission',
      authorName,
      views: 0,
      isLiveFetched: false,
      verifiedAt: new Date().toISOString(),
    };
  }

  return {
    success: true,
    url,
    platform,
    title: 'Submitted Video Link',
    authorName: 'Clipper',
    views: 0,
    isLiveFetched: false,
    verifiedAt: new Date().toISOString(),
  };
}
