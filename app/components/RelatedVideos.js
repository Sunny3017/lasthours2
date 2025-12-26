'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import VideoCard from './VideoCard';

const RelatedVideos = ({ currentVideoId }) => {
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    const fetchRelated = async () => {
      try {
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/videos/${currentVideoId}/related`);
        setVideos(res.data.data);
      } catch (error) {
        console.error(error);
      }
    };

    if (currentVideoId) {
        fetchRelated();
    }
  }, [currentVideoId]);

  if (videos.length === 0) return null;

  return (
    <div className="mt-8">
      <h3 className="text-xl font-bold mb-4">Related Videos</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {videos.map(video => (
            <VideoCard key={video._id} video={video} />
        ))}
      </div>
    </div>
  );
};

export default RelatedVideos;
