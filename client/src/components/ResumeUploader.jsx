import React, { useState } from 'react'
import apiClient from '../apiClient'

export default function ResumeUploader() {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleFileChange = (e) => {
    setFile(e.target.files[0])
    setMessage('')
  }

  const handleUpload = async () => {
    if (!file) return
    setLoading(true)
    setMessage('')
    const formData = new FormData()
    formData.append('resume_file', file)
    try {
      await apiClient.post('/candidates/upload/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setMessage('Resume uploaded and parsed!')
      setFile(null)
    } catch (e) {
      const backendMessage = e.response?.data?.error
      setMessage(backendMessage || 'Upload failed. Invalid resume file.')
    }
    setLoading(false)
  }

  return (
    <div className="bg-[#23283A] rounded-3xl shadow-lg p-10 w-full border border-[#23283A] flex flex-col items-center">
      <div className="mb-4 flex flex-col items-center">
        <svg width="40" height="40" fill="none" viewBox="0 0 24 24"><rect width="20" height="24" x="2" y="2" rx="4" fill="#6366F1"/><path d="M8 10h8M8 14h5" stroke="#fff" strokeWidth="2" strokeLinecap="round"/></svg>
        <div className="mt-2 font-bold text-lg text-blue-200">Upload Resume (PDF)</div>
      </div>
      <div
        className={`w-full flex flex-col items-center px-4 py-10 border-2 border-dashed rounded-lg cursor-pointer transition mb-4 ${file ? 'border-blue-400 bg-[#23283A]' : 'border-[#2D3652] bg-[#23283A] hover:bg-[#262C3E]'}`}
        onDragOver={e => { e.preventDefault(); e.stopPropagation(); }}
        onDrop={e => {
          e.preventDefault();
          e.stopPropagation();
          if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
            setMessage('');
          }
        }}
        onClick={() => document.getElementById('resume-upload-input').click()}
      >
        <span className="mt-2 text-base leading-normal text-blue-200 font-medium">
          {file ? file.name : 'Drag & drop a PDF here, or click to select'}
        </span>
        <input
          id="resume-upload-input"
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
      <button
        className="w-full mt-2 px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-700 text-white rounded-lg font-bold shadow-lg hover:from-blue-700 hover:to-purple-800 transition disabled:opacity-50"
        disabled={!file || loading}
        onClick={handleUpload}
      >{loading ? 'Uploading...' : 'Upload'}</button>
      {message && <div className="mt-4 text-green-400 font-medium">{message}</div>}
    </div>
  )
}
