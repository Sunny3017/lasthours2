'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import VideoCard from '../components/VideoCard';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../components/AuthProvider';

export default function HistoryPage() {
  const { user, loading: authLoading } = useAuth();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users/history/all`, { withCredentials: true });
        setVideos(res.data.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    if (!authLoading) {
        if (user) {
            fetchHistory();
        } else {
            setLoading(false);
        }
    }
  }, [user, authLoading]);

  if (loading) return <div className="flex justify-center mt-20"><Loader2 className="animate-spin text-primary" size={48} /></div>;
  if (!user) return <div className="text-center mt-20">Please login to view history</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Watch History</h1>
      
      {videos.length === 0 ? (
        <div className="text-center text-gray-500 mt-20">
            <p className="text-xl">No history found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
          {videos.map((video) => (
             video ? <VideoCard key={video._id} video={video} /> : null
          ))}
        </div>
      )}
    </div>
  );
}
