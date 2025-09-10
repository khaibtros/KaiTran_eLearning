"use client";
import React, { useState, useEffect } from "react";
import { processYouTubeVideo } from "@/app/utils/youtube";
import { AiOutlineCheckCircle, AiOutlineExclamationCircle } from "react-icons/ai";

interface YouTubeVideoInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
  className?: string;
}

const YouTubeVideoInput: React.FC<YouTubeVideoInputProps> = ({
  value,
  onChange,
  placeholder = "https://www.youtube.com/watch?v=VIDEO_ID",
  label = "YouTube Video URL",
  required = false,
  className = "",
}) => {
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [videoData, setVideoData] = useState<any>(null);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (value) {
      const processed = processYouTubeVideo(value);
      if (processed) {
        setIsValid(true);
        setVideoData(processed);
      } else {
        setIsValid(false);
        setVideoData(null);
      }
    } else {
      setIsValid(null);
      setVideoData(null);
    }
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
  };

  const getInputClassName = () => {
    if (isValid === true) {
      return "border-green-500 bg-green-50 dark:bg-green-900/20";
    }
    if (isValid === false) {
      return "border-red-500 bg-red-50 dark:bg-red-900/20";
    }
    return "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800";
  };

  return (
    <div className={`mb-3 ${className}`}>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={handleInputChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${getInputClassName()} text-black dark:text-white`}
        />
        
        {/* Validation Icon */}
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
          {isValid === true && (
            <AiOutlineCheckCircle className="text-green-500 text-xl" />
          )}
          {isValid === false && (
            <AiOutlineExclamationCircle className="text-red-500 text-xl" />
          )}
        </div>
      </div>

      {/* Help Text */}
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
        Enter a YouTube video URL or video ID. The system will automatically convert it to an embeddable format.
      </p>

      {/* Video Preview */}
      {isValid && videoData && isFocused && (
        <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-md">
          <div className="flex items-center space-x-3">
            <img
              src={videoData.thumbnail}
              alt="Video thumbnail"
              className="w-20 h-15 object-cover rounded"
            />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                Video ID: {videoData.videoId}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Embed URL: {videoData.embedUrl}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {isValid === false && value && (
        <p className="text-sm text-red-500 mt-1">
          Please enter a valid YouTube video URL or video ID
        </p>
      )}
    </div>
  );
};

export default YouTubeVideoInput;
