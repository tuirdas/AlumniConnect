import { useState } from 'react'
import { useAuth } from '../../App'
import { Plus, Trash2 } from 'lucide-react'

export default function AchievementManage() {
  const { user, token } = useAuth()
  const [achievements, setAchievements] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  
  const handleCreate = async () => {
    try {
      await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/faculty/achievements`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ title, description })
      })
      setTitle('')
      setDescription('')
    } catch (error) {
      console.error('Error:', error)
    }
  }
  
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Manage Achievements</h1>
      
      <div className="bg-white p-6 rounded-lg border mb-6">
        <h2 className="text-xl font-semibold mb-4">Add Achievement</h2>
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border rounded p-2 mb-4"
        />
        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border rounded p-2 mb-4"
          rows={4}
        />
        <button
          onClick={handleCreate}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus size={18} /> Add Achievement
        </button>
      </div>
      
      <div className="grid gap-4">
        {achievements.map((ach: any) => (
          <div key={ach.id} className="bg-white p-4 rounded-lg border">
            <h3 className="font-semibold">{ach.title}</h3>
            <p className="text-gray-600 text-sm">{ach.description}</p>
            <button className="text-red-600 mt-2"><Trash2 size={18} /></button>
          </div>
        ))}
      </div>
    </div>
  )
}
