'use client';

import Link from 'next/link';
import { Play } from 'lucide-react';
import { useRef, useState } from 'react';

const VideoCard = ({ video }) => {
  const videoRef = useRef(null);
  const hoverTimer = useRef(null);
  const [hovering, setHovering] = useState(false);
  return (
    <div className="group cursor-pointer">
      <Link href={`/video/${video._id}`}>
        <div
          className="relative aspect-video rounded-xl overflow-hidden bg-gray-900 mb-3 will-change-transform"
          style={{ contain: 'content' }}
          onMouseEnter={() => {
            setHovering(true);
            if (videoRef.current) {
              hoverTimer.current = setTimeout(() => {
                const p = videoRef.current.play();
                if (p && typeof p.then === 'function') p.catch(() => {});
              }, 150);
            }
          }}
          onMouseLeave={() => {
            setHovering(false);
            if (hoverTimer.current) {
              clearTimeout(hoverTimer.current);
              hoverTimer.current = null;
            }
            if (videoRef.current) {
              videoRef.current.pause();
              videoRef.current.currentTime = 0;
            }
          }}
        >
          <img 
            src={video.thumbnailUrl} 
            alt={video.title} 
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover will-change-transform group-hover:scale-105 transition-transform duration-300"
          />
          <video
            ref={videoRef}
            src={video.videoUrl}
            muted
            playsInline
            preload="none"
            className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          />
          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors" />
          <div className="absolute bottom-2 right-2 bg-black/80 px-2 py-1 text-xs rounded font-medium">
            {Math.floor(video.duration / 60)}:{String(video.duration % 60).padStart(2, '0')}
          </div>
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
             <div className="bg-primary/90 p-3 rounded-full">
                <Play fill="white" size={24} />
             </div>
          </div>
        </div>
      </Link>
      
      <div className="flex gap-3">
        <Link href={`/profile/${video.user?.username}`}>
          <img 
            src={video.user?.avatar || 'https://via.placeholder.com/40'} 
            alt={video.user?.username} 
            className="w-9 h-9 rounded-full object-cover"
          />
        </Link>
        <div className="flex-1">
          <Link href={`/video/${video._id}`}>
            <h3 className="font-bold leading-tight mb-1 group-hover:text-primary transition-colors line-clamp-2">
              {video.title}
            </h3>
          </Link>
          <Link href={`/profile/${video.user?.username}`} className="text-sm text-gray-400 hover:text-white block">
            {video.user?.username || 'Unknown User'}
          </Link>
          <div className="text-xs text-gray-500 mt-1">
            {video.views} views • {new Date(video.createdAt).toLocaleDateString()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoCard;
