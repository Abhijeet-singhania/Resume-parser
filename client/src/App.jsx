import React from 'react'
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom'
import Home from './pages/Home'
import CandidatesPage from './pages/CandidatesPage'
import CandidateProfile from './pages/CandidateProfile'
import UploadDocs from './pages/UploadDocs'
import Sidebar from './components/Sidebar'

function ShellLayout() {
  return (
    <div className="flex bg-[#151822] min-h-screen">
      <Sidebar />
      <main className="flex-1 min-h-screen bg-[#1A1E2D]">
        <Outlet />
      </main>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* HR app with sidebar */}
        <Route element={<ShellLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/candidates" element={<CandidatesPage />} />
          <Route path="/candidate/:id" element={<CandidateProfile />} />
        </Route>

        {/* Public document upload page for candidates using secure token link (no sidebar) */}
        <Route path="/upload/:token" element={<UploadDocs />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
