'use client';

import { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { Upload as UploadIcon, Loader2, X } from 'lucide-react';

export default function UploadPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState({
    video: null,
    thumbnail: null
  });
  const [previews, setPreviews] = useState({
      video: null,
      thumbnail: null
  });
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    tags: '',
    category: 'Other'
  });

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      setFiles({ ...files, [type]: file });
      setPreviews({ ...previews, [type]: URL.createObjectURL(file) });
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!files.video || !files.thumbnail) {
        return toast.error('Please select both video and thumbnail');
    }

    setLoading(true);
    const data = new FormData();
    data.append('video', files.video);
    data.append('thumbnail', files.thumbnail);
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('tags', formData.tags);

    try {
      const token = localStorage.getItem('token');
      const headers = {
        ...(token && { Authorization: `Bearer ${token}` })
      };

      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/videos`, data, {
        headers,
        withCredentials: true
      });
      
      toast.success('Video uploaded successfully! Pending approval.');
      router.push('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8">Upload Video</h1>
      
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-gray-900 border-2 border-dashed border-gray-700 rounded-xl p-8 text-center hover:border-primary transition-colors cursor-pointer relative">
             {!previews.video ? (
                 <>
                    <input 
                        type="file" 
                        accept="video/*" 
                        onChange={(e) => handleFileChange(e, 'video')} 
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <UploadIcon size={48} className="mx-auto text-gray-500 mb-4" />
                    <p className="font-medium text-lg">Drag and drop video files to upload</p>
                    <p className="text-sm text-gray-500 mt-2">Your videos will be private until you publish them.</p>
                </>
             ) : (
                 <div className="relative">
                     <video src={previews.video} controls className="w-full rounded-lg max-h-[400px]" />
                     <button 
                        type="button"
                        onClick={() => {
                            setFiles({...files, video: null});
                            setPreviews({...previews, video: null});
                        }}
                        className="absolute top-2 right-2 bg-red-600 p-1 rounded-full text-white hover:bg-red-700"
                    >
                        <X size={20} />
                    </button>
                 </div>
             )}
          </div>

          <div className="space-y-4">
             <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Title</label>
                <input 
                    type="text" 
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 focus:border-primary outline-none"
                    placeholder="Video title"
                />
             </div>
             <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Description</label>
                <textarea 
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                    rows="4"
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 focus:border-primary outline-none resize-none"
                    placeholder="Tell viewers about your video"
                />
             </div>
             <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Category</label>
                <select 
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 focus:border-primary outline-none"
                >
                    <option value="Amateur">Amateur</option>
                    <option value="Professional">Professional</option>
                    <option value="POV">POV</option>
                    <option value="Virtual Reality">Virtual Reality</option>
                    <option value="4K Ultra HD">4K Ultra HD</option>
                    <option value="Other">Other</option>
                </select>
             </div>
             <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Tags (comma separated)</label>
                <input 
                    type="text" 
                    name="tags"
                    value={formData.tags}
                    onChange={handleChange}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 focus:border-primary outline-none"
                    placeholder="amateur, hd, pov"
                />
             </div>
          </div>
        </div>

        <div className="space-y-6">
            <div className="bg-gray-900 p-4 rounded-xl border border-gray-800">
                <label className="block text-sm font-medium text-gray-400 mb-3">Thumbnail</label>
                <div className="aspect-video bg-black rounded-lg overflow-hidden relative border border-gray-700">
                    {previews.thumbnail ? (
                        <img src={previews.thumbnail} alt="Thumbnail" className="w-full h-full object-cover" />
                    ) : (
                        <div className="flex items-center justify-center h-full text-gray-500 text-sm">
                            No thumbnail selected
                        </div>
                    )}
                    <input 
                        type="file" 
                        accept="image/*" 
                        onChange={(e) => handleFileChange(e, 'thumbnail')} 
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                    Select or upload a picture that shows what's in your video.
                </p>
            </div>

            <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-primary hover:bg-red-700 text-white font-bold py-3 rounded-lg transition-colors flex justify-center items-center gap-2"
            >
                {loading ? <Loader2 className="animate-spin" /> : <><UploadIcon size={20} /> Upload Video</>}
            </button>
        </div>
      </form>
    </div>
  );
}
