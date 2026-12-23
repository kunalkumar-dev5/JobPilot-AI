import React from 'react'
import { UserButton } from '@clerk/react'

const Navbar = () => {
  return (
    <div>
      <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between">

        {/* Page Title */}
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Dashboard Overview
          </h2>
          <p className="text-sm text-slate-500">
            Welcome to your JobPilot AI workspace
          </p>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-5">

          {/* Search */}
          <input
            type="text"
            placeholder="Search jobs..."
            className="w-64 px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
          />
          {/* User Profile */}
          <UserButton />

        </div>
      </header>
    </div>
  )
}

export default Navbar
