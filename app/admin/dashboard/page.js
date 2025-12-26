'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { Loader2, Check, X, LogOut, Video as VideoIcon, Users, BarChart3, Upload, Trash2, Eye, ThumbsUp } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview'); // overview, videos, users, upload, settings
  const [stats, setStats] = useState(null);
  const [pendingVideos, setPendingVideos] = useState([]);
  const [allVideos, setAllVideos] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(true);
  const router = useRouter();

  // Upload state
  const [uploadLoading, setUploadLoading] = useState(false);
  const [files, setFiles] = useState({ video: null, thumbnail: null });
  const [previews, setPreviews] = useState({ video: null, thumbnail: null });
  const [uploadForm, setUploadForm] = useState({ title: '', description: '', tags: '', category: 'Other' });
  const [otpSettings, setOtpSettings] = useState({ otpRegistrationEnabled: true, otpForgotEnabled: true, otpSuspiciousEnabled: true });

  // Check Admin Auth
  useEffect(() => {
    const checkAuth = async () => {
      try {
        await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/me`, { withCredentials: true });
        fetchData();
      } catch (err) {
        router.push('/admin/login');
      } finally {
        setAuthLoading(false);
      }
    };
    checkAuth();
  }, [router]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, pendingRes, allVideosRes, usersRes, settingsRes] = await Promise.all([
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/analytics`, { withCredentials: true }),
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/videos/pending`, { withCredentials: true }),
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/videos`, { withCredentials: true }),
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/users`, { withCredentials: true }),
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/settings/otp`, { withCredentials: true })
      ]);
      setStats(analyticsRes.data.data);
      setPendingVideos(pendingRes.data.data);
      setAllVideos(allVideosRes.data.data);
      setUsers(usersRes.data.data);
      setOtpSettings(settingsRes.data.data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/admin/videos/${id}/approve`, {}, { withCredentials: true });
      setPendingVideos(pendingVideos.filter(v => v._id !== id));
      // Refresh all videos list
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/videos`, { withCredentials: true });
      setAllVideos(res.data.data);
      toast.success('Video approved');
    } catch (error) {
      toast.error('Action failed');
    }
  };

  const handleReject = async (id) => {
    try {
      await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/admin/videos/${id}/reject`, {}, { withCredentials: true });
      setPendingVideos(pendingVideos.filter(v => v._id !== id));
      toast.success('Video rejected');
    } catch (error) {
      toast.error('Action failed');
    }
  };

  const handleDeleteVideo = async (id) => {
      if (!confirm('Are you sure you want to delete this video?')) return;
      try {
          await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/admin/videos/${id}`, { withCredentials: true });
          setAllVideos(allVideos.filter(v => v._id !== id));
          setPendingVideos(pendingVideos.filter(v => v._id !== id));
          toast.success('Video deleted');
      } catch (error) {
          toast.error('Failed to delete video');
      }
  };

  const handleDeleteUser = async (id) => {
      if (!confirm('Are you sure you want to delete this user? All their videos will be deleted too.')) return;
      try {
          await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/admin/users/${id}`, { withCredentials: true });
          setUsers(users.filter(u => u._id !== id));
          toast.success('User deleted');
      } catch (error) {
          toast.error('Failed to delete user');
      }
  };

  const handleLogout = async () => {
    try {
      await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/logout`, { withCredentials: true });
      router.push('/admin/login');
    } catch (error) {
      console.error(error);
    }
  };

  // Upload Handlers
  const handleFileChange = (e, type) => {
      const file = e.target.files[0];
      if (file) {
          setFiles({ ...files, [type]: file });
          setPreviews({ ...previews, [type]: URL.createObjectURL(file) });
      }
  };

  const handleUploadSubmit = async (e) => {
      e.preventDefault();
      if (!files.video || !files.thumbnail) return toast.error('Please select both video and thumbnail');
      
      setUploadLoading(true);
      const data = new FormData();
      data.append('video', files.video);
      data.append('thumbnail', files.thumbnail);
      data.append('title', uploadForm.title);
      data.append('description', uploadForm.description);
      data.append('tags', uploadForm.tags);
      data.append('category', uploadForm.category);

      try {
          // We must attach adminToken as Bearer or rely on cookies.
          // Since we used admin middleware that checks cookies, cookies are enough.
          await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/admin/videos/upload`, data, {
              headers: { 'Content-Type': 'multipart/form-data' },
              withCredentials: true
          });
          toast.success('Video uploaded successfully!');
          setActiveTab('videos');
          fetchData(); // Refresh data
          // Reset form
          setFiles({ video: null, thumbnail: null });
          setPreviews({ video: null, thumbnail: null });
          setUploadForm({ title: '', description: '', tags: '', category: 'Other' });
      } catch (error) {
          console.error(error);
          toast.error('Upload failed');
      } finally {
          setUploadLoading(false);
      }
  };

  if (authLoading) return <div className="min-h-screen bg-gray-900 flex justify-center items-center"><Loader2 className="animate-spin text-red-500" size={48} /></div>;

  return (
    <div className="min-h-screen bg-gray-900 text-white flex">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-800 border-r border-gray-700 hidden md:block">
          <div className="p-6">
              <h1 className="text-2xl font-bold text-red-500">Admin Panel</h1>
          </div>
          <nav className="mt-4">
              <button onClick={() => setActiveTab('overview')} className={`w-full flex items-center gap-3 px-6 py-3 hover:bg-gray-700 transition-colors ${activeTab === 'overview' ? 'bg-gray-700 border-r-4 border-red-500' : ''}`}>
                  <BarChart3 size={20} /> Overview
              </button>
              <button onClick={() => setActiveTab('videos')} className={`w-full flex items-center gap-3 px-6 py-3 hover:bg-gray-700 transition-colors ${activeTab === 'videos' ? 'bg-gray-700 border-r-4 border-red-500' : ''}`}>
                  <VideoIcon size={20} /> Manage Videos
              </button>
              <button onClick={() => setActiveTab('users')} className={`w-full flex items-center gap-3 px-6 py-3 hover:bg-gray-700 transition-colors ${activeTab === 'users' ? 'bg-gray-700 border-r-4 border-red-500' : ''}`}>
                  <Users size={20} /> Manage Users
              </button>
              <button onClick={() => setActiveTab('upload')} className={`w-full flex items-center gap-3 px-6 py-3 hover:bg-gray-700 transition-colors ${activeTab === 'upload' ? 'bg-gray-700 border-r-4 border-red-500' : ''}`}>
                  <Upload size={20} /> Upload Video
              </button>
              <button onClick={() => setActiveTab('settings')} className={`w-full flex items-center gap-3 px-6 py-3 hover:bg-gray-700 transition-colors ${activeTab === 'settings' ? 'bg-gray-700 border-r-4 border-red-500' : ''}`}>
                  <Users size={20} /> Settings
              </button>
          </nav>
          <div className="absolute bottom-0 w-64 p-4 border-t border-gray-700">
              <button onClick={handleLogout} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
                  <LogOut size={18} /> Logout
              </button>
          </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
          {/* Header for Mobile */}
          <div className="md:hidden flex justify-between items-center mb-8">
              <h1 className="text-2xl font-bold text-red-500">Admin Panel</h1>
              <button onClick={handleLogout}><LogOut /></button>
          </div>

          {loading ? (
               <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin text-red-500" size={48} /></div>
          ) : (
              <>
                  {activeTab === 'overview' && stats && (
                      <div className="space-y-8">
                          <h2 className="text-3xl font-bold">Dashboard Overview</h2>
                          {/* Stats Grid */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                              <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
                                  <div className="flex justify-between items-start">
                                      <div>
                                          <p className="text-gray-400 text-sm">Total Users</p>
                                          <h3 className="text-3xl font-bold mt-1">{stats.totalUsers}</h3>
                                      </div>
                                      <div className="p-3 bg-blue-500/10 rounded-lg"><Users className="text-blue-500" size={24} /></div>
                                  </div>
                              </div>
                              <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
                                  <div className="flex justify-between items-start">
                                      <div>
                                          <p className="text-gray-400 text-sm">Total Videos</p>
                                          <h3 className="text-3xl font-bold mt-1">{stats.totalVideos}</h3>
                                      </div>
                                      <div className="p-3 bg-red-500/10 rounded-lg"><VideoIcon className="text-red-500" size={24} /></div>
                                  </div>
                              </div>
                              <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
                                  <div className="flex justify-between items-start">
                                      <div>
                                          <p className="text-gray-400 text-sm">Total Views</p>
                                          <h3 className="text-3xl font-bold mt-1">{stats.totalViews}</h3>
                                      </div>
                                      <div className="p-3 bg-green-500/10 rounded-lg"><Eye className="text-green-500" size={24} /></div>
                                  </div>
                              </div>
                              <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
                                  <div className="flex justify-between items-start">
                                      <div>
                                          <p className="text-gray-400 text-sm">Total Likes</p>
                                          <h3 className="text-3xl font-bold mt-1">{stats.totalLikes}</h3>
                                      </div>
                                      <div className="p-3 bg-purple-500/10 rounded-lg"><ThumbsUp className="text-purple-500" size={24} /></div>
                                  </div>
                              </div>
                          </div>

                          {/* Pending Videos */}
                          <div>
                              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                                  Pending Approvals <span className="bg-red-600 text-xs px-2 py-1 rounded-full">{pendingVideos.length}</span>
                              </h3>
                              {pendingVideos.length === 0 ? (
                                  <p className="text-gray-500 bg-gray-800 p-6 rounded-xl">No pending videos.</p>
                              ) : (
                                  <div className="bg-gray-800 rounded-xl overflow-hidden border border-gray-700">
                                      <table className="w-full text-left">
                                          <thead className="bg-gray-900/50 text-gray-400 text-xs uppercase">
                                              <tr>
                                                  <th className="px-6 py-3">Video</th>
                                                  <th className="px-6 py-3">User</th>
                                                  <th className="px-6 py-3 text-right">Action</th>
                                              </tr>
                                          </thead>
                                          <tbody className="divide-y divide-gray-700">
                                              {pendingVideos.map(video => (
                                                  <tr key={video._id}>
                                                      <td className="px-6 py-4">
                                                          <div className="flex items-center gap-3">
                                                              <img src={video.thumbnailUrl} className="w-16 h-10 object-cover rounded" />
                                                              <span className="font-medium">{video.title}</span>
                                                          </div>
                                                      </td>
                                                      <td className="px-6 py-4 text-gray-300">{video.user?.username}</td>
                                                      <td className="px-6 py-4 text-right">
                                                          <div className="flex justify-end gap-2">
                                                              <button onClick={() => handleApprove(video._id)} className="p-2 bg-green-500/10 text-green-500 rounded hover:bg-green-500/20"><Check size={16} /></button>
                                                              <button onClick={() => handleReject(video._id)} className="p-2 bg-red-500/10 text-red-500 rounded hover:bg-red-500/20"><X size={16} /></button>
                                                          </div>
                                                      </td>
                                                  </tr>
                                              ))}
                                          </tbody>
                                      </table>
                                  </div>
                              )}
                          </div>
                      </div>
                  )}

                  {activeTab === 'videos' && (
                      <div className="space-y-6">
                          <h2 className="text-3xl font-bold">Manage Videos</h2>
                          <div className="bg-gray-800 rounded-xl overflow-hidden border border-gray-700">
                              <table className="w-full text-left">
                                  <thead className="bg-gray-900/50 text-gray-400 text-xs uppercase">
                                      <tr>
                                          <th className="px-6 py-3">Thumbnail</th>
                                          <th className="px-6 py-3">Title</th>
                                          <th className="px-6 py-3">Status</th>
                                          <th className="px-6 py-3">User</th>
                                          <th className="px-6 py-3">Views</th>
                                          <th className="px-6 py-3 text-right">Actions</th>
                                      </tr>
                                  </thead>
                                  <tbody className="divide-y divide-gray-700">
                                      {allVideos.map(video => (
                                          <tr key={video._id} className="hover:bg-gray-700/30">
                                              <td className="px-6 py-4"><img src={video.thumbnailUrl} className="w-20 h-12 object-cover rounded" /></td>
                                              <td className="px-6 py-4 font-medium">{video.title}</td>
                                              <td className="px-6 py-4">
                                                  <span className={`px-2 py-1 rounded-full text-xs ${
                                                      video.status === 'approved' ? 'bg-green-500/10 text-green-500' :
                                                      video.status === 'rejected' ? 'bg-red-500/10 text-red-500' :
                                                      'bg-yellow-500/10 text-yellow-500'
                                                  }`}>
                                                      {video.status}
                                                  </span>
                                              </td>
                                              <td className="px-6 py-4 text-gray-300">{video.user?.username}</td>
                                              <td className="px-6 py-4 text-gray-300">{video.views}</td>
                                              <td className="px-6 py-4 text-right">
                                                  <button onClick={() => handleDeleteVideo(video._id)} className="text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                                              </td>
                                          </tr>
                                      ))}
                                  </tbody>
                              </table>
                          </div>
                      </div>
                  )}

                  {activeTab === 'users' && (
                      <div className="space-y-6">
                          <h2 className="text-3xl font-bold">Manage Users</h2>
                          <div className="bg-gray-800 rounded-xl overflow-hidden border border-gray-700">
                              <table className="w-full text-left">
                                  <thead className="bg-gray-900/50 text-gray-400 text-xs uppercase">
                                      <tr>
                                          <th className="px-6 py-3">User</th>
                                          <th className="px-6 py-3">Email</th>
                                          <th className="px-6 py-3">Role</th>
                                          <th className="px-6 py-3">Joined</th>
                                          <th className="px-6 py-3 text-right">Actions</th>
                                      </tr>
                                  </thead>
                                  <tbody className="divide-y divide-gray-700">
                                      {users.map(user => (
                                          <tr key={user._id} className="hover:bg-gray-700/30">
                                              <td className="px-6 py-4 flex items-center gap-3">
                                                  <img src={user.avatar || 'https://via.placeholder.com/40'} className="w-8 h-8 rounded-full" />
                                                  <span className="font-medium">{user.username}</span>
                                              </td>
                                              <td className="px-6 py-4 text-gray-300">{user.email}</td>
                                              <td className="px-6 py-4 text-gray-300 capitalize">{user.role}</td>
                                              <td className="px-6 py-4 text-gray-400 text-sm">{new Date(user.createdAt).toLocaleDateString()}</td>
                                              <td className="px-6 py-4 text-right">
                                                  {user.role !== 'admin' && (
                                                      <button onClick={() => handleDeleteUser(user._id)} className="text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                                                  )}
                                              </td>
                                          </tr>
                                      ))}
                                  </tbody>
                              </table>
                          </div>
                      </div>
                  )}

                  {activeTab === 'settings' && (
                      <div className="space-y-6">
                          <h2 className="text-3xl font-bold">Security Settings</h2>
                          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 space-y-4">
                              <label className="flex items-center justify-between">
                                  <span className="text-gray-300">OTP for Registration</span>
                                  <input
                                      type="checkbox"
                                      checked={otpSettings.otpRegistrationEnabled}
                                      onChange={(e) => setOtpSettings({ ...otpSettings, otpRegistrationEnabled: e.target.checked })}
                                  />
                              </label>
                              <label className="flex items-center justify-between">
                                  <span className="text-gray-300">OTP for Forgot Password</span>
                                  <input
                                      type="checkbox"
                                      checked={otpSettings.otpForgotEnabled}
                                      onChange={(e) => setOtpSettings({ ...otpSettings, otpForgotEnabled: e.target.checked })}
                                  />
                              </label>
                              <label className="flex items-center justify-between">
                                  <span className="text-gray-300">OTP for Suspicious Login</span>
                                  <input
                                      type="checkbox"
                                      checked={otpSettings.otpSuspiciousEnabled}
                                      onChange={(e) => setOtpSettings({ ...otpSettings, otpSuspiciousEnabled: e.target.checked })}
                                  />
                              </label>
                              <button
                                  onClick={async () => {
                                      try {
                                          const res = await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/admin/settings/otp`, otpSettings, { withCredentials: true });
                                          setOtpSettings(res.data.data);
                                          toast.success('Settings updated');
                                      } catch (err) {
                                          toast.error('Failed to update settings');
                                      }
                                  }}
                                  className="bg-primary hover:bg-red-700 text-white font-bold px-4 py-2 rounded-lg"
                              >
                                  Save Changes
                              </button>
                          </div>
                      </div>
                  )}

                  {activeTab === 'upload' && (
                      <div className="max-w-3xl">
                          <h2 className="text-3xl font-bold mb-8">Upload Video as Admin</h2>
                          <form onSubmit={handleUploadSubmit} className="space-y-6 bg-gray-800 p-8 rounded-xl border border-gray-700">
                              <div className="grid grid-cols-2 gap-6">
                                  {/* Video Upload */}
                                  <div>
                                      <label className="block text-sm font-medium text-gray-400 mb-2">Video File</label>
                                      <div className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center hover:border-red-500 transition-colors relative cursor-pointer">
                                          {!previews.video ? (
                                              <>
                                                  <Upload className="mx-auto text-gray-500 mb-2" />
                                                  <span className="text-sm text-gray-400">Select Video</span>
                                                  <input type="file" accept="video/*" onChange={(e) => handleFileChange(e, 'video')} className="absolute inset-0 opacity-0 cursor-pointer" />
                                              </>
                                          ) : (
                                              <video src={previews.video} className="w-full h-32 object-cover rounded" controls />
                                          )}
                                      </div>
                                  </div>

                                  {/* Thumbnail Upload */}
                                  <div>
                                      <label className="block text-sm font-medium text-gray-400 mb-2">Thumbnail</label>
                                      <div className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center hover:border-red-500 transition-colors relative cursor-pointer">
                                          {!previews.thumbnail ? (
                                              <>
                                                  <Upload className="mx-auto text-gray-500 mb-2" />
                                                  <span className="text-sm text-gray-400">Select Image</span>
                                                  <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'thumbnail')} className="absolute inset-0 opacity-0 cursor-pointer" />
                                              </>
                                          ) : (
                                              <img src={previews.thumbnail} className="w-full h-32 object-cover rounded" />
                                          )}
                                      </div>
                                  </div>
                              </div>

                              <div>
                                  <label className="block text-sm font-medium text-gray-400 mb-2">Title</label>
                                  <input type="text" required value={uploadForm.title} onChange={e => setUploadForm({...uploadForm, title: e.target.value})} className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-2 focus:border-red-500 outline-none" />
                              </div>

                              <div>
                                  <label className="block text-sm font-medium text-gray-400 mb-2">Description</label>
                                  <textarea rows="4" required value={uploadForm.description} onChange={e => setUploadForm({...uploadForm, description: e.target.value})} className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-2 focus:border-red-500 outline-none" />
                              </div>

                              <div className="grid grid-cols-2 gap-6">
                                  <div>
                                      <label className="block text-sm font-medium text-gray-400 mb-2">Category</label>
                                      <select value={uploadForm.category} onChange={e => setUploadForm({...uploadForm, category: e.target.value})} className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-2 focus:border-red-500 outline-none">
                                          {['Amateur', 'Professional', 'POV', 'Virtual Reality', '4K Ultra HD', 'Other'].map(c => (
                                              <option key={c} value={c}>{c}</option>
                                          ))}
                                      </select>
                                  </div>
                                  <div>
                                      <label className="block text-sm font-medium text-gray-400 mb-2">Tags (comma separated)</label>
                                      <input type="text" value={uploadForm.tags} onChange={e => setUploadForm({...uploadForm, tags: e.target.value})} className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-2 focus:border-red-500 outline-none" placeholder="fun, hd, summer" />
                                  </div>
                              </div>

                              <button type="submit" disabled={uploadLoading} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg transition-colors flex justify-center items-center gap-2">
                                  {uploadLoading && <Loader2 className="animate-spin" size={20} />}
                                  Upload Video
                              </button>
                          </form>
                      </div>
                  )}
              </>
          )}
      </main>
    </div>
  );
}
