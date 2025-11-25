import React from 'react'
import { Link, useLocation } from 'react-router-dom'

const navItems = [
  { name: 'Home', path: '/' },
  { name: 'Candidates', path: '/candidates' },
]

export default function Sidebar() {
  const location = useLocation()
  return (
    <aside className="h-screen w-52 bg-[#181C27] text-white flex flex-col py-6 px-4 shadow-xl border-r border-[#23283A]">
      <div className="flex items-center gap-3 mb-10 px-2">
        <svg width="32" height="32" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#6366F1"/><path d="M8 12h8M12 8v8" stroke="#fff" strokeWidth="2" strokeLinecap="round"/></svg>
        <span className="text-2xl font-extrabold tracking-tight">Resume Parser</span>
      </div>
      <nav className="flex-1 flex flex-col gap-2">
        {navItems.map(item => (
          <Link
            key={item.name}
            to={item.path}
            className={`flex items-center gap-2 px-4 py-3 rounded-lg font-medium transition hover:bg-[#23283A] ${location.pathname === item.path ? 'bg-[#23283A] text-blue-400' : ''}`}
          >
            {item.name}
          </Link>
        ))}
      </nav>
      <div className="mt-auto px-2 text-xs text-[#8B95B6]">AI Powered</div>
    </aside>
  )
}
