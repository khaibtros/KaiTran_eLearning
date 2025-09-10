import React, { FC, useEffect, useState } from "react";
import axios from "axios";
import { processYouTubeVideo } from "./youtube";

type Props = {
  videoUrl: string;
  title: string;
};

const CoursePlayer: FC<Props> = ({ videoUrl, title }) => {
  const [videoData, setVideoData] = useState({
    videoUrl: "",
    videoId: "",
    thumbnail: "",
    watchUrl: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!videoUrl) {
      setLoading(false);
      return;
    }

    // Check if it's already a YouTube embed URL
    if (videoUrl.includes("youtube.com/embed/")) {
      const videoId = videoUrl.split("/embed/")[1];
      setVideoData({
        videoUrl: videoUrl,
        videoId: videoId,
        thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
        watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
      });
      setLoading(false);
      return;
    }

    // Try to process locally first
    const localProcessed = processYouTubeVideo(videoUrl);
    if (localProcessed) {
      setVideoData({
        videoUrl: localProcessed.embedUrl,
        videoId: localProcessed.videoId,
        thumbnail: localProcessed.thumbnail,
        watchUrl: localProcessed.watchUrl,
      });
      setLoading(false);
      return;
    }

    // If local processing fails, try through the backend
    axios
      .post("http://localhost:8000/api/v1/generate-youtube-url", {
        videoUrl: videoUrl,
      })
      .then((res) => {
        setVideoData(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error processing YouTube video:", err);
        setError("Failed to load video");
        setLoading(false);
      });
  }, [videoUrl]);

  if (loading) {
    return (
      <div style={{position:"relative",paddingTop:"56.25%",overflow:"hidden"}}>
        <div style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#000",
          color: "#fff"
        }}>
          Loading video...
        </div>
      </div>
    );
  }

  if (error || !videoData.videoUrl) {
    return (
      <div style={{position:"relative",paddingTop:"56.25%",overflow:"hidden"}}>
        <div style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#000",
          color: "#fff",
          flexDirection: "column"
        }}>
          <p>Failed to load video</p>
          <p style={{fontSize: "14px", opacity: 0.7}}>{error || "Invalid video URL"}</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{position:"relative",paddingTop:"56.25%",overflow:"hidden"}}>
      <iframe
        src={videoData.videoUrl}
        title={title || "Course Video"}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          border: 0
        }}
        allowFullScreen={true}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  );
};

export default CoursePlayer;
