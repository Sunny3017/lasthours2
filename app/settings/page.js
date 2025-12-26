'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../components/AuthProvider';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function SettingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    bio: ''
  });
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
        router.push('/login');
    }
    if (user) {
        setFormData({
            username: user.username,
            email: user.email,
            bio: user.bio || ''
        });
        setPreview(user.avatar);
    }
  }, [user, authLoading, router]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
        setAvatar(file);
        setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    data.append('username', formData.username);
    data.append('email', formData.email);
    data.append('bio', formData.bio);
    if (avatar) {
        data.append('avatar', avatar);
    }

    try {
        await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/users/profile`, data, {
            headers: {
                'Content-Type': 'multipart/form-data'
            },
            withCredentials: true
        });
        toast.success('Profile updated successfully');
        // Ideally reload user context, but simple reload works
        window.location.reload();
    } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to update profile');
        setLoading(false);
    }
  };

  if (authLoading || !user) return <div className="flex justify-center mt-20"><Loader2 className="animate-spin text-primary" size={48} /></div>;

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6 bg-gray-900 rounded-lg border border-gray-800">
      <h1 className="text-3xl font-bold mb-8 text-primary">Settings</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex flex-col items-center mb-6">
            <img 
                src={preview || 'https://via.placeholder.com/150'} 
                alt="Avatar" 
                className="w-32 h-32 rounded-full object-cover mb-4 border-2 border-primary"
            />
            <label className="cursor-pointer bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg text-sm font-bold transition-colors">
                Change Avatar
                <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
            </label>
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Username</label>
            <input 
                type="text" 
                name="username" 
                value={formData.username} 
                onChange={handleChange}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-3 focus:border-primary outline-none"
            />
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
            <input 
                type="email" 
                name="email" 
                value={formData.email} 
                onChange={handleChange}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-3 focus:border-primary outline-none"
            />
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Bio</label>
            <textarea 
                name="bio" 
                value={formData.bio} 
                onChange={handleChange}
                rows="4"
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-3 focus:border-primary outline-none"
            ></textarea>
        </div>

        <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-primary hover:bg-red-700 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50 flex justify-center"
        >
            {loading ? <Loader2 className="animate-spin" /> : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
