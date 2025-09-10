/**
 * YouTube video utility functions
 * Handles YouTube video URL processing and embed URL generation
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
