import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import apiClient from '../apiClient'

export default function UploadDocs() {
  const { token } = useParams()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [docRequest, setDocRequest] = useState(null)
  const [panFile, setPanFile] = useState(null)
  const [aadhaarFile, setAadhaarFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    apiClient.get(`/candidates/doc-requests/token/${token}/`)
      .then(res => {
        setDocRequest(res.data)
        setLoading(false)
      })
      .catch(err => {
        setError('Invalid or expired upload link.')
        setLoading(false)
      })
  }, [token])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!docRequest) return
    if (!panFile && !aadhaarFile) {
      setError('Please upload at least one document.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      const formData = new FormData()
      if (panFile) formData.append('pan_image', panFile)
      if (aadhaarFile) formData.append('aadhaar_image', aadhaarFile)
      await apiClient.post(`/candidates/doc-requests/token/${token}/submit/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setSuccess(true)
    } catch (err) {
      setError('Failed to upload documents. Please try again later.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-[#1A1E2D] text-blue-100">Loading...</div>
  if (error) return <div className="min-h-screen flex items-center justify-center bg-[#1A1E2D] text-red-400">{error}</div>
  if (success) return (
    <div className="min-h-screen flex items-center justify-center bg-[#1A1E2D]">
      <div className="bg-[#23283A] rounded-3xl shadow-xl p-10 border border-[#23283A] max-w-lg w-full text-center">
        <h1 className="text-2xl font-bold text-blue-200 mb-4">Thank you!</h1>
        <p className="text-blue-100">Your documents have been uploaded successfully.</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1A1E2D] px-4">
      <div className="bg-[#23283A] rounded-3xl shadow-xl p-10 border border-[#23283A] max-w-lg w-full">
        <h1 className="text-2xl font-bold text-blue-200 mb-2">Upload Documents</h1>
        <p className="text-blue-100 mb-6 text-sm">
          Please upload your PAN and Aadhaar cards for background verification.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-blue-100 font-medium mb-1">PAN Card (image)</label>
            <input
              type="file"
              accept="image/*"
              onChange={e => setPanFile(e.target.files[0] || null)}
              className="block w-full text-blue-200 bg-[#1A1E2D] border border-[#2D3652] rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-blue-100 font-medium mb-1">Aadhaar Card (image)</label>
            <input
              type="file"
              accept="image/*"
              onChange={e => setAadhaarFile(e.target.files[0] || null)}
              className="block w-full text-blue-200 bg-[#1A1E2D] border border-[#2D3652] rounded-lg px-3 py-2"
            />
          </div>
          {error && <div className="text-red-400 text-sm">{error}</div>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-4 px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-700 text-white rounded-lg font-bold shadow-lg hover:from-blue-700 hover:to-purple-800 transition disabled:opacity-50"
          >
            {submitting ? 'Uploading...' : 'Submit Documents'}
          </button>
        </form>
      </div>
    </div>
  )
}
