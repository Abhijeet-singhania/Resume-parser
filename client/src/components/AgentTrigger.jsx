import React, { useState } from 'react'
import axios from 'axios'

export default function AgentTrigger({ candidateId, candidateName, designation }) {
  const [email, setEmail] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleRequest = async () => {
    setLoading(true)
    try {
      const res = await axios.post(`/api/candidates/${candidateId}/request-docs/`)
      setEmail(res.data.email)
      setShow(true)
    } catch {
      setEmail('Error generating email.')
      setShow(true)
    }
    setLoading(false)
  }

  return (
    <>
      <button
        className="px-3 py-2 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-lg font-semibold shadow hover:from-green-600 hover:to-teal-600 transition flex items-center gap-1"
        onClick={handleRequest}
        disabled={loading}
      >
        <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><path d="M4 4h16v16H4z" fill="#fff" opacity="0.1"/><path d="M8 12h8M12 8v8" stroke="#fff" strokeWidth="2" strokeLinecap="round"/></svg>
        {loading ? 'Requesting...' : 'Request Documents'}
      </button>
      {show && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-lg w-full border-2 border-green-200 relative">
            <button className="absolute top-2 right-2 text-gray-400 hover:text-gray-700" onClick={() => setShow(false)}>&times;</button>
            <div className="flex items-center gap-2 mb-3">
              <svg width="24" height="24" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#22c55e"/><path d="M8 12h8M12 8v8" stroke="#fff" strokeWidth="2" strokeLinecap="round"/></svg>
              <span className="font-semibold text-green-700">Agent Generated Email</span>
            </div>
            <pre className="whitespace-pre-wrap text-gray-700 bg-green-50 rounded p-3 text-sm overflow-x-auto">{email}</pre>
          </div>
        </div>
      )}
    </>
  )
}
