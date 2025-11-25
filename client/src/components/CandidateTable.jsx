import React, { useEffect, useState } from 'react'
import apiClient from '../apiClient'
import AgentTrigger from './AgentTrigger'

export default function CandidateTable() {
  const [candidates, setCandidates] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    apiClient.get('/candidates/')
      .then(r => {
        setCandidates(r.data)
      })
      .catch(e => {
        setError(e.response?.data?.error || 'Failed to load candidates.')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      setDeleteLoading(true)
      setError('')
      await apiClient.delete(`/candidates/${deleteTarget.id}/`)
      setCandidates(prev => prev.filter(c => c.id !== deleteTarget.id))
      setDeleteTarget(null)
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to delete candidate.')
    } finally {
      setDeleteLoading(false)
    }
  }

  if (loading) return <div>Loading candidates...</div>

  return (
    <div>
      {error && (
        <div className="mb-3 rounded-md bg-red-900/60 border border-red-700 px-4 py-2 text-sm text-red-100">
          {error}
        </div>
      )}
      <table className="w-full bg-[#23283A] rounded-2xl shadow-lg border border-[#23283A] table-auto">
        <thead>
          <tr className="bg-[#23283A]">
            <th className="px-4 py-3 text-left font-semibold text-blue-200">Name</th>
            <th className="px-4 py-3 text-left font-semibold text-blue-200">Email</th>
            <th className="px-4 py-3 text-left font-semibold text-blue-200">Phone</th>
            <th className="px-4 py-3 text-left font-semibold text-blue-200">Company / Role</th>
            <th className="px-4 py-3 text-left font-semibold text-blue-200">Confidence</th>
            <th className="px-4 py-3 text-left font-semibold text-blue-200">Status</th>
            <th className="px-4 py-3 text-left font-semibold text-blue-200 min-w-[220px]">Skills</th>
            <th className="px-4 py-3 text-left font-semibold text-blue-200">Resume</th>
            <th className="px-4 py-3 text-left font-semibold text-blue-200">Action</th>
          </tr>
        </thead>
        <tbody>
          {candidates.length === 0 ? (
            <tr>
              <td colSpan={8} className="text-center text-gray-500 py-8">No candidates yet.</td>
            </tr>
          ) : candidates.map(c => (
            <tr key={c.id} className="hover:bg-[#181C27] transition">
              <td className="px-4 py-3 font-medium text-white">{c.name}</td>
              <td className="px-4 py-3 text-blue-300">{c.email}</td>
              <td className="px-4 py-3 text-blue-200">{c.phone}</td>
              <td className="px-4 py-3 text-blue-200 text-sm">
                {c.company && <div className="text-blue-100 font-semibold">{c.company}</div>}
                {c.designation && <div className="text-blue-300 text-xs">{c.designation}</div>}
                {!c.company && !c.designation && <span className="text-gray-500 text-xs">N/A</span>}
              </td>
              <td className="px-4 py-3 text-purple-300 font-semibold">{c.confidence_score}</td>
              <td className="px-4 py-3">
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${c.extraction_status === 'COMPLETED' ? 'bg-green-900 text-green-300' : c.extraction_status === 'FAILED' ? 'bg-red-900 text-red-300' : 'bg-yellow-900 text-yellow-300'}`}>{c.extraction_status}</span>
              </td>
              <td className="px-4 py-3 text-blue-100 text-xs align-top min-w-[220px]">
                <div className="max-h-24 overflow-y-auto pr-1">
                  {(() => {
                    try {
                      const skills = JSON.parse(c.skills)
                      if (Array.isArray(skills) && skills.length > 0) {
                        return <span>{skills.join(', ')} </span>
                      }
                    } catch {}
                    return <span className="text-gray-500">N/A</span>
                  })()}
                </div>
              </td>
              <td className="px-4 py-3">
                {c.resume_file && (
                  <a
                    href={c.resume_file.startsWith('http') 
  ? c.resume_file 
  : `http://localhost:8000/${c.resume_file.replace(/^media[\\/]+/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:underline text-xs font-semibold"
                  >
                    View Resume
                  </a>
                )}
              </td>
              <td className="px-4 py-3 text-right align-middle whitespace-nowrap">
                <button
                  className="px-3 py-1 bg-gradient-to-r from-blue-700 to-purple-700 text-white rounded-lg font-bold shadow hover:from-blue-800 hover:to-purple-800 transition text-xs mr-2"
                  onClick={() => window.location.href = `/candidate/${c.id}`}
                >
                  View More
                </button>
                <button
                  className="w-7 h-7 inline-flex items-center justify-center rounded-full border border-red-500 text-red-400 hover:bg-red-500 hover:text-white transition align-middle"
                  title="Delete candidate"
                  onClick={() => setDeleteTarget(c)}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 6h18" />
                    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    <line x1="10" y1="11" x2="10" y2="17" />
                    <line x1="14" y1="11" x2="14" y2="17" />
                  </svg>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {deleteTarget && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black bg-opacity-70 px-4" onClick={() => deleteLoading ? null : setDeleteTarget(null)}>
          <div
            className="bg-[#23283A] rounded-2xl shadow-2xl max-w-sm w-full p-6 border border-[#2D3652]"
            onClick={e => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-blue-200 mb-2">Delete candidate?</h3>
            <p className="text-sm text-blue-100 mb-4">
              Are you sure you want to remove <span className="font-semibold">{deleteTarget.name || 'this candidate'}</span> from the system?
              This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                className="px-4 py-1 rounded-lg border border-gray-500 text-gray-200 text-sm hover:bg-[#1A1E2D]"
                onClick={() => setDeleteTarget(null)}
                disabled={deleteLoading}
              >
                Cancel
              </button>
              <button
                className="px-4 py-1 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-60"
                onClick={handleDelete}
                disabled={deleteLoading}
              >
                {deleteLoading ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
