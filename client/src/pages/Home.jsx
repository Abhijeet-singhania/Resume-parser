import React from 'react'
import ResumeUploader from '../components/ResumeUploader'

export default function Home() {
  return (
    <div className="min-h-screen bg-[#1A1E2D] flex flex-col items-center py-10 px-2">
      <div className="w-full max-w-xl flex flex-col gap-10">
        <div className="flex flex-col justify-center items-center bg-[#23283A] rounded-3xl shadow-xl p-10 border border-[#23283A] hover:shadow-2xl transition">
          <h2 className="text-2xl font-bold mb-3 text-blue-300 tracking-tight">Welcome!</h2>
          <p className="text-gray-300 text-center text-lg max-w-xs">Upload resumes and manage document requests with AI assistance.<br/>Fast, secure, and easy to use.</p>
        </div>
        <div className="w-full">
          <ResumeUploader />
        </div>
      </div>
    </div>
  )
}
