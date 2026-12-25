import CompanyManager from '../components/CompanyManager'
import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/react'

import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import ResumeUpload from '../components/ResumeUpload'
import ResumeList from '../components/ResumeList'


function Dashboard() {
  const { getToken } = useAuth()

  const [user, setUser] = useState(null)
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = await getToken()

        // Fetch logged-in user
        const userResponse = await fetch(
          'http://localhost:5000/api/auth/me',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const userData = await userResponse.json()

        if (!userResponse.ok) {
          throw new Error(userData.message || 'Failed to fetch user')
        }

        setUser(userData.user)

        // Fetch user's selected companies
        const companyResponse = await fetch(
          'http://localhost:5000/api/companies/my-companies',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const companyData = await companyResponse.json()

        if (!companyResponse.ok) {
          throw new Error(
            companyData.message || 'Failed to fetch companies'
          )
        }

        setCompanies(companyData.companies)

      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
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

          <h1 className="text-2xl font-bold text-slate-800">
            Welcome back, {user.full_name}!
          </h1>

          <p className="text-slate-500 mt-2">
            Here's your career overview.
          </p>

          {/* Job Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mt-8">

            {['Total Jobs', 'Applied Jobs', 'Saved Jobs', 'Resume Score'].map((title, index) => (
              <div key={title} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <h3 className="text-slate-500 font-medium">{title}</h3>
                <h2 className="text-3xl font-bold text-slate-800 mt-4">
                  {index === 3 ? '--' : '0'}
                </h2>
              </div>
            ))}

          </div>

          {/* Selected Companies */}
          <CompanyManager />

          {/* Recent Jobs */}
          <div className="mt-10">
            <h2 className="text-xl font-bold text-slate-800 mb-5">
              Recent Job Opportunities
            </h2>

            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
              <div className="text-5xl mb-4">💼</div>

              <h3 className="text-lg font-semibold text-slate-800">
                No Jobs Found Yet
              </h3>

              <p className="text-slate-500 mt-2">
                Job opportunities will appear here after discovery.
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
