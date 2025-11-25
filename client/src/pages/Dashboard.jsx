import React from 'react'
import ResumeUploader from '../components/ResumeUploader'
import CandidateTable from '../components/CandidateTable'

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-[#1A1E2D] flex flex-col items-center py-10 px-2">
      <div className="w-full max-w-6xl">
        <header className="flex flex-col md:flex-row items-center justify-between mb-14 gap-4">
          <div className="flex items-center gap-3">
            <svg width="44" height="44" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#6366F1"/><path d="M8 12h8M12 8v8" stroke="#fff" strokeWidth="2" strokeLinecap="round"/></svg>
            <h1 className="text-4xl font-black text-white tracking-tight drop-shadow-sm">Resume Parser</h1>
          </div>
          <span className="text-sm bg-gradient-to-r from-purple-800 to-blue-800 text-white px-4 py-2 rounded-xl font-bold shadow-md border border-[#23283A]">AI Powered</span>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <ResumeUploader />
          <div className="flex flex-col justify-center items-center bg-[#23283A] rounded-3xl shadow-xl p-10 border border-[#23283A] hover:shadow-2xl transition">
            <h2 className="text-2xl font-bold mb-3 text-blue-300 tracking-tight">Welcome!</h2>
            <p className="text-gray-300 text-center text-lg max-w-xs">Upload resumes and manage document requests with AI assistance.<br/>Fast, secure, and easy to use.</p>
          </div>
        </div>
        <div className="mt-16">
          <CandidateTable />
        </div>
      </div>
    </div>
  )
}
