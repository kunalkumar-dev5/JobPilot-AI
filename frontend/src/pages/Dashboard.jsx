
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
  const [jobs, setJobs] = useState([])
  const [totalJobs, setTotalJobs] = useState(0)
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [jobError, setJobError] = useState('')

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = await getToken()

        const headers = {
          Authorization: `Bearer ${token}`
        }

        // Fetch user
        const userResponse = await fetch(
          'http://localhost:5000/api/auth/me',
          { headers }
        )

        const userData = await userResponse.json()

        if (!userResponse.ok) {
          throw new Error(userData.message || 'Failed to fetch user')
        }

        setUser(userData.user)

        // Fetch selected companies
        const companyResponse = await fetch(
          'http://localhost:5000/api/companies/my-companies',
          { headers }
        )

        const companyData = await companyResponse.json()

        if (!companyResponse.ok) {
          throw new Error(companyData.message || 'Failed to fetch companies')
        }

        setCompanies(companyData.companies || [])

        // Fetch job matches
        const jobResponse = await fetch(
          'http://localhost:5000/api/jobs/match',
          { headers }
        )

        const jobData = await jobResponse.json()

        if (!jobResponse.ok) {
          setJobError(jobData.message || 'Unable to fetch job matches')
        } else {
          setJobs(jobData.jobs || [])
          setTotalJobs(jobData.total_jobs || 0)
        }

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

            {[
              'Total Jobs',
              'Applied Jobs',
              'Saved Jobs',
              'Resume Score'
            ].map((title, index) => (
              <div
                key={title}
                className="bg-white p-6 rounded-xl shadow-sm border border-slate-100"
              >
                <h3 className="text-slate-500 font-medium">
                  {title}
                </h3>

                <h2 className="text-3xl font-bold text-slate-800 mt-4">
                  {index === 0 ? totalJobs : index === 3 ? '--' : '0'}
                </h2>
              </div>
            ))}

          </div>

          {/* Selected Companies */}
          <CompanyManager />

          {/* Job Matches */}
          <section className="mt-10">

            <h2 className="text-xl font-bold text-slate-800 mb-5">
              Job Matches
            </h2>

            {jobError ? (
              <div className="bg-white rounded-xl p-8 text-center border border-slate-200">
                <p className="text-amber-600 font-medium">
                  {jobError}
                </p>
                <p className="text-slate-500 text-sm mt-2">
                  Upload and parse your resume to see job matches.
                </p>
              </div>
            ) : jobs.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
                <div className="text-5xl mb-4">💼</div>

                <h3 className="text-lg font-semibold text-slate-800">
                  No Jobs Found Yet
                </h3>

                <p className="text-slate-500 mt-2">
                  Job opportunities will appear here after discovery.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

                {jobs.map((job) => (
                  <div
                    key={job.id}
                    className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm"
                  >

                    <div className="flex justify-between items-start gap-4">

                      <div>
                        <h3 className="text-lg font-bold text-slate-800">
                          {job.title}
                        </h3>

                        <p className="text-slate-500 mt-1">
                          {job.company}
                        </p>

                        <p className="text-sm text-slate-500 mt-2">
                          📍 {job.location || 'Location not specified'}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-2xl font-bold text-blue-600">
                          {job.match_percentage}%
                        </p>
                        <p className="text-xs text-slate-500">
                          Skill Match
                        </p>
                      </div>

                    </div>

                    {/* Match Progress */}
                    <div className="w-full bg-slate-100 rounded-full h-2 mt-5">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{
                          width: `${Math.min(100, Math.max(0, Number(job.match_percentage) || 0))}%`
                        }}
                      />
                    </div>

                    {/* Matched Skills */}
                    <div className="mt-5">
                      <h4 className="font-semibold text-sm text-green-700 mb-2">
                        Matched Skills ({job.matched_count})
                      </h4>

                      <div className="flex flex-wrap gap-2">
                        {job.matched_skills.length > 0 ? (
                          job.matched_skills.map((skill) => (
                            <span
                              key={skill}
                              className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs"
                            >
                              {skill}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-slate-400">
                            No matching skills
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Missing Skills */}
                    <div className="mt-4">
                      <h4 className="font-semibold text-sm text-red-700 mb-2">
                        Missing Skills ({job.missing_skills.length})
                      </h4>

                      <div className="flex flex-wrap gap-2">
                        {job.missing_skills.length > 0 ? (
                          job.missing_skills.map((skill) => (
                            <span
                              key={skill}
                              className="px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs"
                            >
                              {skill}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-slate-400">
                            No missing skills
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Job Details */}
                    <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap justify-between items-center gap-3">

                      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                        job.status === 'open'
                          ? 'bg-green-100 text-green-700'
                          : job.status === 'closed'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}>
                        {job.status || 'unverified'}
                      </span>

                      {job.experience_level && (
                        <span className="text-xs text-slate-500">
                          Experience: {job.experience_level}
                        </span>
                      )}

                      {job.job_url && (
                        <a
                          href={job.job_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm font-semibold text-blue-600 hover:text-blue-800"
                        >
                          View Job ↗
                        </a>
                      )}

                    </div>

                  </div>
                ))}

              </div>
            )}

          </section>

          {/* Resume Section */}
          <ResumeUpload />
          <ResumeList />

          {/* User Profile */}
          <div className="mt-8 bg-white p-6 rounded-xl shadow-sm">

            <h2 className="text-lg font-semibold mb-4">
              Your Profile
            </h2>

            <div className="space-y-3 text-slate-600">
              <p>
                <strong>Name:</strong> {user.full_name}
              </p>

              <p>
                <strong>Email:</strong> {user.email}
              </p>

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
