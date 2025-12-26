'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams } from 'next/navigation';
import VideoPlayer from '../../components/VideoPlayer';
import CommentSection from '../../components/CommentSection';
import RelatedVideos from '../../components/RelatedVideos';
import { ThumbsUp, ThumbsDown, Share2, Flag, Loader2 } from 'lucide-react';
import { useAuth } from '../../components/AuthProvider';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

export default function VideoDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    const fetchVideo = async () => {
      try {
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/videos/${id}`);
        setVideo(res.data.data);
        if (user) {
            if (res.data.data.likes.includes(user._id)) setLiked(true);
            if (res.data.data.dislikes && res.data.data.dislikes.includes(user._id)) setDisliked(true);
            if (res.data.data.user?.followers && res.data.data.user.followers.some(f => f === user._id || f?._id === user._id)) {
                setSubscribed(true);
            }
        }
        
        // Add to history
        if (user) {
            axios.put(`${process.env.NEXT_PUBLIC_API_URL}/users/history/${id}`, {}, { withCredentials: true });
        }
      } catch (error) {
        console.error(error);
        toast.error('Failed to load video');
      } finally {
        setLoading(false);
      }
    };

    fetchVideo();
  }, [id, user]);

  const handleLike = async () => {
      if (!user) return toast.error('Please login to like videos');
      
      try {
          const res = await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/videos/${id}/like`, {}, { withCredentials: true });
          setVideo({ 
              ...video, 
              likes: res.data.data.likes, 
              dislikes: res.data.data.dislikes 
          });
          
          setLiked(!liked);
          if (disliked) setDisliked(false);
      } catch (error) {
          toast.error('Something went wrong');
      }
  };

  const handleDislike = async () => {
      if (!user) return toast.error('Please login to dislike videos');
      
      try {
          const res = await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/videos/${id}/dislike`, {}, { withCredentials: true });
          setVideo({ 
              ...video, 
              likes: res.data.data.likes, 
              dislikes: res.data.data.dislikes 
          });
          
          setDisliked(!disliked);
          if (liked) setLiked(false);
      } catch (error) {
          toast.error('Something went wrong');
      }
  };

  const handleSubscribe = async () => {
      if (!user) return toast.error('Please login to subscribe');
      try {
          const targetId = video.user?._id;
          if (!targetId) return;
          const res = await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/users/${targetId}/follow`, {}, { withCredentials: true });
          toast.success(res.data.message || 'Subscription updated');
          // Flip local subscribed state
          setSubscribed(prev => !prev);
          // Optionally update follower count if available
          if (video.user?.followers) {
              const isNowSub = !subscribed;
              const currentFollowers = Array.isArray(video.user.followers) ? video.user.followers : [];
              let updatedFollowers = currentFollowers;
              if (isNowSub) {
                  updatedFollowers = [...currentFollowers, user._id];
              } else {
                  updatedFollowers = currentFollowers.filter(f => (f?._id || f) !== user._id);
              }
              setVideo({ ...video, user: { ...video.user, followers: updatedFollowers } });
          }
      } catch (error) {
          toast.error('Failed to update subscription');
      }
  };

  if (loading) return <div className="flex justify-center mt-20"><Loader2 className="animate-spin text-primary" size={48} /></div>;
  if (!video) return <div className="text-center mt-20">Video not found</div>;

  return (
    <div className="max-w-6xl mx-auto pb-8">
      <div className="mb-6">
        <VideoPlayer src={video.videoUrl} poster={video.thumbnailUrl} />
      </div>

      <h1 className="text-2xl font-bold mb-2">{video.title}</h1>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-4 mb-4">
        <div className="flex items-center gap-4">
            <Link href={`/profile/${video.user?.username}`}>
                <img 
                    src={video.user?.avatar || 'https://via.placeholder.com/50'} 
                    alt={video.user?.username} 
                    className="w-12 h-12 rounded-full object-cover"
                />
            </Link>
            <div>
                <Link href={`/profile/${video.user?.username}`} className="font-bold hover:text-primary">
                    {video.user?.username}
                </Link>
                <div className="text-sm text-gray-500">{video.user?.followers?.length || 0} subscribers</div>
            </div>
            <button onClick={handleSubscribe} className="bg-white text-black px-4 py-2 rounded-full font-bold hover:bg-gray-200 ml-4">
                {subscribed ? 'Subscribed' : 'Subscribe'}
            </button>
        </div>

        <div className="flex items-center gap-2">
            <div className="flex bg-gray-800 rounded-full overflow-hidden">
                <button 
                    onClick={handleLike}
                    className={`flex items-center gap-2 px-4 py-2 hover:bg-gray-700 transition-colors border-r border-gray-700 ${liked ? 'text-primary' : 'text-white'}`}
                >
                    <ThumbsUp size={20} fill={liked ? 'currentColor' : 'none'} />
                    <span>{video.likes?.length || 0}</span>
                </button>
                <button 
                    onClick={handleDislike}
                    className={`flex items-center gap-2 px-4 py-2 hover:bg-gray-700 transition-colors ${disliked ? 'text-white' : 'text-white'}`}
                >
                    <ThumbsDown size={20} fill={disliked ? 'currentColor' : 'none'} />
                </button>
            </div>
            
            <button className="flex items-center gap-2 px-4 py-2 rounded-full hover:bg-gray-800 transition-colors bg-gray-800">
                <Share2 size={20} />
                <span>Share</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-2 rounded-full hover:bg-gray-800 transition-colors bg-gray-800">
                <Flag size={20} />
            </button>
        </div>
      </div>

      <div className="bg-gray-900 rounded-xl p-4">
          <div className="flex gap-4 text-sm font-bold text-gray-400 mb-2">
              <span>{video.views} views</span>
              <span>{new Date(video.createdAt).toLocaleDateString()}</span>
          </div>
          <p className="text-gray-300 whitespace-pre-wrap">{video.description}</p>
          <div className="mt-4 flex gap-2">
              {video.tags.map(tag => (
                  <span key={tag} className="text-primary text-sm">#{tag}</span>
              ))}
          </div>
      </div>

      <CommentSection videoId={id} />
    </div>
  );
}
