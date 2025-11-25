import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function CandidateProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [candidate, setCandidate] = useState(null)
  const [loading, setLoading] = useState(true)
  const [docs, setDocs] = useState([])
  const [requestModalOpen, setRequestModalOpen] = useState(false)
  const [requestEmailText, setRequestEmailText] = useState('')
  const [requestUploadLink, setRequestUploadLink] = useState('')
  const [requestLoading, setRequestLoading] = useState(false)

  useEffect(() => {
    axios.get('/api/candidates/').then(r => {
      const found = r.data.find(c => String(c.id) === String(id))
      setCandidate(found)
      setLoading(false)
    })
  }, [id])

  useEffect(() => {
    if (!id) return
    axios.get(`/api/candidates/${id}/docs/`).then(r => {
      setDocs(r.data || [])
    }).catch(() => {
      setDocs([])
    })
  }, [id])

  if (loading) return <div className="p-8 text-center">Loading...</div>
  if (!candidate) return <div className="p-8 text-center text-red-500">Candidate not found.</div>

  let skills = []
  try { skills = JSON.parse(candidate.skills) } catch {}

  return (
    <div className="max-w-2xl mx-auto mt-10 bg-[#23283A] rounded-2xl shadow-lg p-10 border border-[#23283A]">
      <button onClick={() => navigate(-1)} className="mb-6 text-blue-400 hover:underline">&larr; Back</button>
      <h2 className="text-3xl font-black text-white mb-1">{candidate.name}</h2>
      {(candidate.company || candidate.designation) && (
        <div className="mb-2 text-blue-100 text-sm">
          {candidate.designation && <span className="font-semibold">{candidate.designation}</span>}
          {candidate.designation && candidate.company && <span> @ </span>}
          {candidate.company && <span>{candidate.company}</span>}
        </div>
      )}
      <div className="mb-6 flex flex-wrap gap-6">
        <div className="text-blue-200"><strong>Email:</strong> {candidate.email}</div>
        <div className="text-blue-200"><strong>Phone:</strong> {candidate.phone}</div>
        <div className="text-purple-300 font-bold"><strong>Confidence Score:</strong> {candidate.confidence_score}</div>
        <div className="text-blue-200"><strong>Status:</strong> <span className={`px-2 py-1 rounded-full text-xs font-semibold ${candidate.extraction_status === 'COMPLETED' ? 'bg-green-900 text-green-300' : candidate.extraction_status === 'FAILED' ? 'bg-red-900 text-red-300' : 'bg-yellow-900 text-yellow-300'}`}>{candidate.extraction_status}</span></div>
      </div>
      <div className="mb-4 text-blue-100">
        <strong>Skills:</strong> {skills.length ? skills.join(', ') : 'N/A'}
      </div>
      {candidate.education && (
        <div className="mb-4 text-blue-100">
          <strong>Education:</strong> {candidate.education}
        </div>
      )}
      <div className="mb-4 text-blue-100">
        <strong>Resume:</strong> {candidate.resume_file && (
          <a
            href={candidate.resume_file.startsWith('http') 
  ? candidate.resume_file 
  : `http://localhost:8000/${candidate.resume_file.replace(/^media[\\/]+/, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:underline ml-2"
          >
            View Resume
          </a>
        )}
      </div>

      {/* Document Request Button */}
      <div className="mb-6">
        <button
          className="px-5 py-2 bg-gradient-to-r from-blue-700 to-purple-700 text-white rounded-lg font-bold shadow hover:from-blue-800 hover:to-purple-800 transition"
          onClick={async () => {
            try {
              setRequestLoading(true)
              const res = await axios.post(`/api/candidates/${candidate.id}/request-docs/`)
              setRequestEmailText(res.data.email)
              setRequestUploadLink(res.data.upload_link)
              setRequestModalOpen(true)
            } catch (e) {
              window.alert('Failed to request documents: ' + (e.response?.data?.error || e.message))
            } finally {
              setRequestLoading(false)
            }
          }}
        >
          {requestLoading ? 'Requesting…' : 'Request Identity Documents'}
        </button>
      </div>

      {/* Section to view submitted documents */}
      <div className="mb-4 bg-[#1A1E2D] rounded-xl p-6 border border-[#23283A]">
        <h3 className="text-lg font-semibold text-blue-200 mb-3">Submitted Documents</h3>
        {docs.length === 0 && (
          <div className="mb-3 text-blue-100">No documents uploaded yet.</div>
        )}
        {docs.length > 0 && (
          <div className="space-y-3">
            {docs.map(d => (
              <div key={d.id} className="text-blue-100 text-sm flex flex-wrap gap-3 items-center">
                <span className="px-2 py-1 rounded-full text-xs font-semibold bg-[#23283A] border border-[#2D3652]">
                  Request #{d.id} - {d.status}
                </span>
                {d.pan_image && (
                  <a
                    href={`http://localhost:8000/api/candidates/doc-requests/${d.id}/pan/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:underline"
                  >
                    View PAN
                  </a>
                )}
                {d.aadhaar_image && (
                  <a
                    href={`http://localhost:8000/api/candidates/doc-requests/${d.id}/aadhaar/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:underline"
                  >
                    View Aadhaar
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {requestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 px-4" onClick={() => setRequestModalOpen(false)}>
          <div
            className="bg-[#23283A] rounded-2xl shadow-2xl max-w-2xl w-full p-6 border border-[#2D3652] relative"
            onClick={e => e.stopPropagation()}
          >
            <button
              className="absolute top-3 right-3 text-gray-400 hover:text-white"
              onClick={() => setRequestModalOpen(false)}
            >
              ✕
            </button>
            <h3 className="text-xl font-bold text-blue-200 mb-3">AI Generated Request</h3>
            <div className="max-h-80 overflow-auto text-blue-100 whitespace-pre-line text-sm mb-4 border border-[#2D3652] rounded-lg p-3 bg-[#1A1E2D]">
              {requestEmailText || 'No content'}
            </div>
            {requestUploadLink && (
              <div className="mt-2 text-sm">
                <span className="text-blue-100 font-medium mr-2">Upload link:</span>
                <a
                  href={requestUploadLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:underline break-all"
                >
                  {requestUploadLink}
                </a>
              </div>
            )}
            <p className="mt-4 text-xs text-gray-400">
              You can copy this message and send it to the candidate via email, SMS, or WhatsApp.
            </p>
          </div>
        </div>
      )}

    </div>
  )
}
