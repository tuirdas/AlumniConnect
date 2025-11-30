import { useState, useEffect } from 'react'
import { useAuth } from '../../App'
import { Send, Flag, Trash2, MessageCircle } from 'lucide-react'

export default function AlumniDiscussion() {
  const { token } = useAuth()
  const [posts, setPosts] = useState([])
  const [newPost, setNewPost] = useState('')
  const [loading, setLoading] = useState(true)
  const [reply, setReply] = useState('')
  const [replyTo, setReplyTo] = useState<string | null>(null)

  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/discussion`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      setPosts(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePost = async () => {
    if (!newPost.trim()) return
    try {
      await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/discussion`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newPost })
      })
      setNewPost('')
      fetchPosts()
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const handleReply = async (postId: string) => {
    if (!reply.trim()) return
    try {
      await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/discussion/${postId}/reply`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: reply })
      })
      setReply('')
      setReplyTo(null)
      fetchPosts()
    } catch (error) {
      console.error('Error:', error)
    }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Alumni Discussion Board</h1>

      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <textarea
          value={newPost}
          onChange={(e) => setNewPost(e.target.value)}
          placeholder="Start a discussion..."
          className="w-full border rounded p-2 mb-3"
          rows={3}
        />
        <button
          onClick={handlePost}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center gap-2"
        >
          <Send size={18} /> Post
        </button>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="text-center p-6">Loading...</div>
        ) : posts.length === 0 ? (
          <div className="text-center p-6 text-gray-500">No discussions yet</div>
        ) : (
          posts.map((post: any) => (
            <div key={post.id} className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-600">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-semibold">{post.author}</p>
                  <p className="text-xs text-gray-400">{new Date(post.created_at).toLocaleString()}</p>
                </div>
                <div className="flex gap-2">
                  <button className="text-orange-600 hover:bg-orange-50 p-2 rounded"><Flag size={16} /></button>
                  <button className="text-red-600 hover:bg-red-50 p-2 rounded"><Trash2 size={16} /></button>
                </div>
              </div>
              <p className="text-gray-700 mb-3">{post.content}</p>
              
              <div className="flex items-center gap-4 mb-3 text-sm text-gray-500">
                <span>Replies: {post.reply_count || 0}</span>
              </div>

              {replyTo === post.id && (
                <div className="mt-3 pt-3 border-t">
                  <textarea
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    placeholder="Write a reply..."
                    className="w-full border rounded p-2 mb-2 text-sm"
                    rows={2}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleReply(post.id)}
                      className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                    >
                      Reply
                    </button>
                    <button
                      onClick={() => setReplyTo(null)}
                      className="bg-gray-300 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-400"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
