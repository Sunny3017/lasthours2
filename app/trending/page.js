'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import VideoCard from '../components/VideoCard';
import { Loader2 } from 'lucide-react';

export default function TrendingPage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/videos?sort=-views`);
        setVideos(res.data.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrending();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Trending Videos</h1>
      
      {loading ? (
        <div className="flex justify-center mt-20">
            <Loader2 className="animate-spin text-primary" size={48} />
        </div>
      ) : videos.length === 0 ? (
        <div className="text-center text-gray-500 mt-20">
            <p className="text-xl">No trending videos yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
          {videos.map((video) => (
            <VideoCard key={video._id} video={video} />
          ))}
        </div>
      )}
    </div>
  );
}
