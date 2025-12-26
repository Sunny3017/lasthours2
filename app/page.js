'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import VideoCard from './components/VideoCard';
import { Loader2 } from 'lucide-react';
 

export default function Home() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const fetchVideos = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/videos?page=${page}&limit=12`);
        setVideos(res.data.data);
        setTotalPages(res.data.totalPages || 1);
      } catch (error) {
        console.error('Error fetching videos:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, [page]);

 

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="animate-spin text-primary" size={48} />
      </div>
    );
  }

  return (
    <div className="pb-8">
      <h1 className="text-2xl font-bold mb-6">Recommended</h1>
      
      {videos.length === 0 ? (
        <div className="text-center text-gray-500 mt-20">
            <p className="text-xl">No videos found.</p>
            <p className="text-sm">Be the first to upload one!</p>
        </div>
      ) : (
        <div>
          <div className="video-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
            {videos.map((video) => (
              <div key={video._id} className="video-card">
                <VideoCard video={video} />
              </div>
            ))}
          </div>
          <div className="flex justify-center items-center gap-2 mt-8">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className={`px-3 py-1 rounded ${page === 1 ? 'bg-gray-800 text-gray-500 cursor-not-allowed' : 'bg-gray-700 hover:bg-gray-600'}`}
            >
              Prev
            </button>
            <span className="text-sm text-gray-400">Page {page} of {totalPages}</span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className={`px-3 py-1 rounded ${page >= totalPages ? 'bg-gray-800 text-gray-500 cursor-not-allowed' : 'bg-gray-700 hover:bg-gray-600'}`}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
