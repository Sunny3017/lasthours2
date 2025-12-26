'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams } from 'next/navigation';
import VideoCard from '../../components/VideoCard';
import { Loader2 } from 'lucide-react';

export default function CategoryPage() {
  const { slug } = useParams();
  // Convert slug back to Category Name (e.g. 'virtual-reality' -> 'Virtual Reality')
  // Simple approximation:
  const categoryName = slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  
  // Note: Backend stores "4K Ultra HD" but slug might be "4k-ultra-hd". 
  // We might need a better mapping or regex search on backend.
  // For now, let's rely on the backend case-insensitive regex if we used it, 
  // BUT we are using exact match in current controller for everything except search.
  // Let's modify frontend to send exact enum match if possible, or update backend to be case insensitive for category.
  // Actually, I'll update backend to handle category via query param directly which is case sensitive usually.
  // Let's just try to map correctly.
  
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const fetchVideos = async () => {
      setLoading(true);
      try {
        // We will search by category. Since my backend logic uses req.query to match fields,
        // ?category=Value should work if Value matches exactly.
        // Let's try to match the enum values.
        let catParam = categoryName;
        if (slug === '4k-ultra-hd') catParam = '4K Ultra HD';
        if (slug === 'pov') catParam = 'POV';

        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/videos?category=${encodeURIComponent(catParam)}&page=${page}&limit=12`);
        setVideos(res.data.data);
        setTotalPages(res.data.totalPages || 1);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchVideos();
    }
  }, [slug, categoryName, page]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{categoryName} Videos</h1>
      
      {loading ? (
        <div className="flex justify-center mt-20">
          <Loader2 className="animate-spin text-primary" size={48} />
        </div>
      ) : videos.length === 0 ? (
        <div className="text-center text-gray-500 mt-20">
            <p className="text-xl">No videos found in this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
          {videos.map((video) => (
            <VideoCard key={video._id} video={video} />
          ))}
        </div>
        )}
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
  );
}
