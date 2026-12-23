
import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/react'

import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import ResumeUpload from '../components/ResumeUpload'
import ResumeList from '../components/ResumeList'

function Dashboard() {
  const { getToken } = useAuth()

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = await getToken()

        const response = await fetch(
          'http://localhost:5000/api/auth/me',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch user')
        }

        setUser(data.user)

      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [getToken])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h2>Loading Dashboard...</h2>
      </div>
    )
  }

  if (error) {
    return <p className="text-red-500 p-8">Error: {error}</p>
  }

  if (!user) return null

  return (
    <div className="flex min-h-screen bg-slate-100">

      <Sidebar />

      <div className="flex-1 min-w-0">

        <Navbar />

        <main className="p-8">

          {/* Welcome Section */}
          <h1 className="text-2xl font-bold text-slate-800">
            Welcome back, {user.full_name}!
          </h1>

          <p className="text-slate-500 mt-2">
            Here's your career overview.
          </p>

          {/* Job Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mt-8">

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-center">
                <h3 className="text-slate-500 font-medium">Total Jobs</h3>
                <span className="text-2xl">💼</span>
              </div>
              <h2 className="text-3xl font-bold text-slate-800 mt-4">0</h2>
              <p className="text-sm text-slate-400 mt-2">Jobs discovered</p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-center">
                <h3 className="text-slate-500 font-medium">Applied Jobs</h3>
                <span className="text-2xl">📨</span>
              </div>
              <h2 className="text-3xl font-bold text-slate-800 mt-4">0</h2>
              <p className="text-sm text-slate-400 mt-2">Applications submitted</p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-center">
                <h3 className="text-slate-500 font-medium">Saved Jobs</h3>
                <span className="text-2xl">🔖</span>
              </div>
              <h2 className="text-3xl font-bold text-slate-800 mt-4">0</h2>
              <p className="text-sm text-slate-400 mt-2">Saved for later</p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-center">
                <h3 className="text-slate-500 font-medium">Resume Score</h3>
                <span className="text-2xl">📄</span>
              </div>
              <h2 className="text-3xl font-bold text-slate-800 mt-4">--</h2>
              <p className="text-sm text-slate-400 mt-2">Analysis pending</p>
            </div>

          </div>


          {/* Recent Job Opportunities */}
          <div className="mt-10">

            {/* Section Heading */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Recent Job Opportunities
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Discover jobs matching your career goals.
                </p>
              </div>
            </div>

            {/* Empty State */}
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center shadow-sm">

              <div className="text-5xl mb-4">
                💼
              </div>

              <h3 className="text-lg font-semibold text-slate-800">
                No Jobs Found Yet
              </h3>

              <p className="text-slate-500 mt-2 max-w-md mx-auto">
                Your job opportunities will appear here once
                JobPilot AI starts discovering matching jobs.
              </p>

              <p className="text-sm text-blue-600 font-medium mt-5">
                Job Discovery System: Coming Soon
              </p>

            </div>

          </div>
          <ResumeUpload />
          <ResumeList />

          {/* User Profile */}
          <div className="mt-8 bg-white p-6 rounded-xl shadow-sm">
            <h2 className="text-lg font-semibold mb-4">
              Your Profile
            </h2>

            <div className="space-y-3 text-slate-600">
              <p><strong>Name:</strong> {user.full_name}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p className="break-all">
                <strong>Database ID:</strong> {user.id}
              </p>
              <p className="break-all">
                <strong>Clerk ID:</strong> {user.clerk_user_id}
              </p>
            </div>
          </div>

        </main>
      </div>
    </div>
  )
}

export default Dashboard
