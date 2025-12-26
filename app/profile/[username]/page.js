'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams } from 'next/navigation';
import VideoCard from '../../components/VideoCard';
import { Loader2, Users, Calendar } from 'lucide-react';
import { useAuth } from '../../components/AuthProvider';
import { toast } from 'react-hot-toast';

export default function ProfilePage() {
  const { username } = useParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [videos, setVideos] = useState([]); // This would ideally be fetched from a user videos endpoint
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users/${username}`);
        setProfile(res.data.data);
        // Assuming we have an endpoint for user videos or we filter them (not efficient but okay for now if endpoint missing)
        // Ideally: GET /api/videos?user=id
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [username]);

  const handleFollow = async () => {
      if (!currentUser) return toast.error('Login to follow');
      try {
          await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/users/${profile._id}/follow`, {}, { withCredentials: true });
          toast.success('Updated follow status');
          // Refresh profile to get new follower count
          const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users/${username}`);
          setProfile(res.data.data);
      } catch (error) {
          toast.error('Failed to update follow status');
      }
  };

  if (loading) return <div className="flex justify-center mt-20"><Loader2 className="animate-spin text-primary" size={48} /></div>;
  if (!profile) return <div className="text-center mt-20">User not found</div>;

  return (
    <div>
       <div className="h-48 bg-gradient-to-r from-gray-900 to-black relative">
           {/* Cover Image Placeholder */}
       </div>
       
       <div className="px-8 pb-8">
           <div className="flex justify-between items-end -mt-16 mb-8">
               <div className="flex items-end gap-6">
                   <img 
                    src={profile.avatar} 
                    alt={profile.username} 
                    className="w-32 h-32 rounded-full border-4 border-darker bg-gray-800 object-cover"
                   />
                   <div className="mb-2">
                       <h1 className="text-3xl font-bold">{profile.username}</h1>
                       <div className="flex items-center gap-4 text-gray-400 mt-1">
                           <span className="flex items-center gap-1"><Users size={16} /> {profile.followers.length} followers</span>
                           <span className="flex items-center gap-1"><Calendar size={16} /> Joined {new Date(profile.createdAt).getFullYear()}</span>
                       </div>
                   </div>
               </div>
               
               {currentUser && currentUser._id !== profile._id && (
                   <button 
                    onClick={handleFollow}
                    className="bg-primary hover:bg-red-700 text-white px-8 py-3 rounded-full font-bold transition-colors mb-4"
                   >
                       {profile.followers.some(f => f._id === currentUser._id || f === currentUser._id) ? 'Unfollow' : 'Follow'}
                   </button>
               )}
           </div>

           {profile.bio && (
               <div className="mb-8 max-w-2xl">
                   <h3 className="font-bold mb-2">About</h3>
                   <p className="text-gray-400">{profile.bio}</p>
               </div>
           )}

           <div className="border-t border-gray-800 pt-8">
               <h2 className="text-xl font-bold mb-6">Videos</h2>
               <div className="text-gray-500 italic">User videos list integration pending backend support for filtering by user.</div>
           </div>
       </div>
    </div>
  );
}
