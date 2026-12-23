import React from 'react'
import { NavLink } from 'react-router-dom'

const menuItems = [
    { name: 'Overview', path: '/dashboard', icon: '🏠' },
    { name: 'Find Jobs', path: '/jobs', icon: '💼' },
    { name: 'Resume', path: '/resume', icon: '📄' },
    { name: 'Companies', path: '/companies', icon: '🏢' },
    { name: 'Applications', path: '/applications', icon: '📊' },
]

const Sidebar = () => {
    return (
        <div>
            <aside className='w-64 min-h-screen bg-slate-900 text-white flex flex-col p-5' >

                {/* Logo */}
                <div className="mb-10">
                    <h1 className="text-2xl font-bold text-blue-400">
                        JobPilot AI
                    </h1>
                    <p className="text-xs text-slate-400 mt-1">
                        Your AI Career Assistant
                    </p>
                </div>

                {/* Navigation */}
                <nav className="flex flex-col gap-2">
                    {menuItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === '/dashboard'}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-3 rounded-lg transition ${isActive
                                    ? 'bg-blue-600 text-white'
                                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                                }`
                            }
                        >
                            <span>{item.icon}</span>
                            <span>{item.name}</span>
                        </NavLink>
                    ))}
                </nav>

                {/* Bottom Section */}
                <div className="mt-auto border-t border-slate-700 pt-5">
                    <p className="text-xs text-slate-400">
                        JobPilot AI © 2026
                    </p>
                </div>
            </aside>
        </div>
    )
}

export default Sidebar
