import React, { useState } from 'react';
import { getMediaUrl } from '../utils/api';
import { ChevronLeft, ChevronRight, PlayCircle } from 'lucide-react';

interface Media {
  id?: number;
  filePath: string;
  isMain: boolean;
  mediaType: string;
}

interface MediaCarouselProps {
  mediaList: Media[];
}

export const MediaCarousel: React.FC<MediaCarouselProps> = ({ mediaList }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // If there are no media items, render a placeholder image
  if (!mediaList || mediaList.length === 0) {
    return (
      <div className="w-full aspect-video rounded-2xl bg-neutral-900 border border-white/5 flex items-center justify-center">
        <img src="/placeholder.jpg" alt="No Media" className="w-full h-full object-contain rounded-2xl opacity-45" />
      </div>
    );
  }

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? mediaList.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === mediaList.length - 1 ? 0 : prev + 1));
  };

  const activeMedia = mediaList[currentIndex];

  return (
    <div className="flex flex-col gap-4">
      {/* Active Media Display */}
      <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-neutral-950 border border-white/5 flex items-center justify-center group shadow-2xl">
        {activeMedia.mediaType === 'Image' ? (
          <img
            src={getMediaUrl(activeMedia.filePath)}
            alt="Product Detail"
            className="w-full h-full object-cover transition-opacity duration-300"
          />
        ) : (
          <video
            src={getMediaUrl(activeMedia.filePath)}
            controls
            autoPlay
            muted
            loop
            className="w-full h-full object-contain"
          />
        )}

        {/* Video Badge */}
        {activeMedia.mediaType === 'Video' && (
          <div className="absolute top-4 left-4 bg-cyan-600/80 border border-cyan-500/25 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 backdrop-blur-md">
            <PlayCircle className="w-4 h-4 text-white" />
            <span>Tanıtım Videosu</span>
          </div>
        )}

        {/* Navigation Arrows */}
        {mediaList.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-neutral-900/60 hover:bg-neutral-900 text-white rounded-full transition-all border border-white/5 opacity-0 group-hover:opacity-100 backdrop-blur-md cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-neutral-900/60 hover:bg-neutral-900 text-white rounded-full transition-all border border-white/5 opacity-0 group-hover:opacity-100 backdrop-blur-md cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnail Selection Bar */}
      {mediaList.length > 1 && (
        <div className="flex gap-2 overflow-x-auto py-1">
          {mediaList.map((media, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`relative flex-shrink-0 w-24 h-16 rounded-lg overflow-hidden border-2 bg-neutral-900 transition-all cursor-pointer ${
                idx === currentIndex ? 'border-cyan-500 scale-95 shadow-md shadow-cyan-500/15' : 'border-white/5 opacity-60 hover:opacity-100'
              }`}
            >
              {media.mediaType === 'Image' ? (
                <img src={getMediaUrl(media.filePath)} alt={`Thumb ${idx}`} className="w-full h-full object-cover" />
              ) : (
                <div className="relative w-full h-full flex items-center justify-center">
                  <span className="text-xs text-neutral-400">Video</span>
                  <PlayCircle className="absolute w-5 h-5 text-cyan-400" />
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
