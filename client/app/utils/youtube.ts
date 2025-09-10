/**
 * YouTube video utility functions for frontend
 * Handles YouTube video URL processing and validation
 */

export interface YouTubeVideoData {
  videoId: string;
  embedUrl: string;
  thumbnail: string;
  watchUrl: string;
}

/**
 * Extract YouTube video ID from various YouTube URL formats
 * @param videoUrl - YouTube URL or video ID
 * @returns YouTube video data or null if invalid
 */
export const processYouTubeVideo = (videoUrl: string): YouTubeVideoData | null => {
  if (!videoUrl) return null;
  
  // Extract YouTube video ID from various YouTube URL formats
  const youtubeRegex = /(?:youtube\.com\/.*[?&]v=|youtu\.be\/)([^"&?/\s]{11})/;
  const match = youtubeRegex.exec(videoUrl);
  
  let videoId = '';
  if (match) {
    videoId = match[1];
  } else if (videoUrl.length === 11 && /^[a-zA-Z0-9_-]{11}$/.test(videoUrl)) {
    // If it's already a video ID
    videoId = videoUrl;
  } else {
    return null;
  }

  return {
    videoId,
    embedUrl: `https://www.youtube.com/embed/${videoId}`,
    thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
    watchUrl: `https://www.youtube.com/watch?v=${videoId}`
  };
};

/**
 * Validate if a string is a valid YouTube video URL or ID
 * @param videoUrl - YouTube URL or video ID to validate
 * @returns boolean indicating if the URL/ID is valid
 */
export const isValidYouTubeUrl = (videoUrl: string): boolean => {
  return processYouTubeVideo(videoUrl) !== null;
};

/**
 * Get YouTube video thumbnail URL
 * @param videoId - YouTube video ID
 * @param quality - Thumbnail quality (default, medium, high, standard, maxres)
 * @returns Thumbnail URL
 */
export const getYouTubeThumbnail = (videoId: string, quality: string = 'maxresdefault'): string => {
  return `https://img.youtube.com/vi/${videoId}/${quality}.jpg`;
};

/**
 * Format YouTube video duration from seconds to MM:SS or HH:MM:SS
 * @param duration - Duration in seconds
 * @returns Formatted duration string
 */
export const formatYouTubeDuration = (duration: number): string => {
  const hours = Math.floor(duration / 3600);
  const minutes = Math.floor((duration % 3600) / 60);
  const seconds = duration % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  } else {
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }
};

/**
 * Generate YouTube embed URL with additional parameters
 * @param videoId - YouTube video ID
 * @param options - Additional embed options
 * @returns YouTube embed URL with parameters
 */
export const generateYouTubeEmbedUrl = (
  videoId: string, 
  options: {
    autoplay?: boolean;
    mute?: boolean;
    loop?: boolean;
    start?: number;
    end?: number;
    controls?: boolean;
    showinfo?: boolean;
    rel?: boolean;
  } = {}
): string => {
  const baseUrl = `https://www.youtube.com/embed/${videoId}`;
  const params = new URLSearchParams();

  if (options.autoplay) params.append('autoplay', '1');
  if (options.mute) params.append('mute', '1');
  if (options.loop) params.append('loop', '1');
  if (options.start) params.append('start', options.start.toString());
  if (options.end) params.append('end', options.end.toString());
  if (options.controls !== undefined) params.append('controls', options.controls ? '1' : '0');
  if (options.showinfo !== undefined) params.append('showinfo', options.showinfo ? '1' : '0');
  if (options.rel !== undefined) params.append('rel', options.rel ? '1' : '0');

  const queryString = params.toString();
  return queryString ? `${baseUrl}?${queryString}` : baseUrl;
};
