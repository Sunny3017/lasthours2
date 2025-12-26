'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from './AuthProvider';
import { toast } from 'react-hot-toast';
import { Trash2, Send, ThumbsUp, ThumbsDown } from 'lucide-react';
import Link from 'next/link';

const CommentSection = ({ videoId }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchComments();
  }, [videoId]);

  const fetchComments = async () => {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/videos/${videoId}/comments`);
      setComments(res.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    if (!user) {
        return toast.error('Please login to comment');
    }

    setLoading(true);
    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/videos/${videoId}/comments`,
        { text },
        { withCredentials: true }
      );
      setComments([res.data.data, ...comments]);
      setText('');
      toast.success('Comment added');
    } catch (error) {
      console.error(error);
      toast.error('Failed to add comment');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
      if (!confirm('Are you sure?')) return;
      try {
          await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/comments/${id}`, { withCredentials: true });
          setComments(comments.filter(c => c._id !== id));
          toast.success('Comment deleted');
      } catch (error) {
          toast.error('Failed to delete comment');
      }
  };

  return (
    <div className="mt-8">
      <h3 className="text-xl font-bold mb-6">{comments.length} Comments</h3>
      
      {/* Add Comment Form */}
      <div className="flex gap-4 mb-8">
        <img 
            src={user?.avatar || 'https://via.placeholder.com/40'} 
            alt="User" 
            className="w-10 h-10 rounded-full object-cover"
        />
        <form onSubmit={handleSubmit} className="flex-1">
            <input 
                type="text" 
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Add a comment..."
                className="w-full bg-transparent border-b border-gray-700 pb-2 focus:border-white outline-none transition-colors focus:border-b-2"
                onFocus={(e) => e.target.placeholder = ''}
                onBlur={(e) => e.target.placeholder = 'Add a comment...'}
            />
            <div className="flex justify-end mt-2 gap-2">
                <button 
                    type="button"
                    onClick={() => setText('')}
                    className="px-4 py-2 text-sm font-bold text-gray-400 hover:text-white transition-colors"
                    disabled={!text.trim()}
                >
                    Cancel
                </button>
                <button 
                    type="submit" 
                    disabled={!text.trim() || loading}
                    className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${!text.trim() || loading ? 'bg-gray-800 text-gray-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 text-white'}`}
                >
                    Comment
                </button>
            </div>
        </form>
      </div>

      {/* Comments List */}
      <div className="space-y-6">
          {comments.map(comment => (
              <div key={comment._id} className="flex gap-4 group">
                   <Link href={`/profile/${comment.user?.username}`} className="flex-shrink-0">
                       <img 
                           src={comment.user?.avatar || 'https://via.placeholder.com/40'} 
                           alt={comment.user?.username} 
                           className="w-10 h-10 rounded-full object-cover"
                       />
                   </Link>
                   <div className="flex-1">
                       <div className="flex items-center gap-2 mb-1">
                           <Link href={`/profile/${comment.user?.username}`} className="text-sm font-bold hover:text-primary">
                               {comment.user?.username || 'Unknown User'}
                           </Link>
                           <span className="text-xs text-gray-500">
                               {new Date(comment.createdAt).toLocaleDateString()}
                           </span>
                       </div>
                       <p className="text-sm text-gray-300 mb-2">{comment.text}</p>
                       
                       <div className="flex items-center gap-4 text-xs text-gray-400">
                           <button className="flex items-center gap-1 hover:text-white">
                               <ThumbsUp size={14} />
                               <span>0</span>
                           </button>
                           <button className="flex items-center gap-1 hover:text-white">
                               <ThumbsDown size={14} />
                           </button>
                           <button className="hover:text-white">Reply</button>
                           
                           {(user?._id === comment.user?._id || user?.role === 'admin') && (
                               <button 
                                   onClick={() => handleDelete(comment._id)} 
                                   className="ml-auto text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                               >
                                   <Trash2 size={16} />
                               </button>
                           )}
                       </div>
                   </div>
              </div>
          ))}
      </div>
    </div>
  );
};
export default CommentSection;
