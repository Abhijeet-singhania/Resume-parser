import React from 'react'
import CandidateTable from '../components/CandidateTable'

export default function CandidatesPage() {
  return (
    <div className="min-h-screen bg-[#1A1E2D] flex flex-col items-start py-8 px-6">
      <div className="w-full">
        <CandidateTable />
      </div>
    </div>
  )
}
