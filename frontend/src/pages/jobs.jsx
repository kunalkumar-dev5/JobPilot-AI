
import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '@clerk/react'

import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'

function Jobs() {
    const { getToken } = useAuth()

    const [jobs, setJobs] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [search, setSearch] = useState('')
    const [location, setLocation] = useState('')
    const [status, setStatus] = useState('all')
    const [experience, setExperience] = useState('all')

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const token = await getToken()

                const response = await fetch(
                    'http://localhost:5000/api/jobs/match',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                )

                const data = await response.json()

                if (!response.ok) {
                    throw new Error(data.message || 'Failed to fetch jobs')
                }

                setJobs(data.jobs || [])

            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        fetchJobs()
    }, [getToken])
      

    const matchesExperience = (level) => {
    if (!level) return false

    const text = level.toLowerCase().trim()

    if (
        text.includes('fresher') ||
        text.includes('entry level') ||
        text.includes('intern') ||
        text.includes('0 years')
    ) {
        return experience === 'fresher'
    }

    const isPlus = text.includes('+')
    const numbers = text.match(/\d+/g)?.map(Number)

    if (!numbers || numbers.length === 0) return false

    const min = numbers[0]
    const max = numbers.length > 1 ? numbers[1] : min

    if (experience === 'fresher') {
        return false
    }

    if (experience === '0-2') {
        return !isPlus && min <= 2 && max <= 2
    }

   if (experience === '3-5') {
    return min >= 3 && min <= 5
}

    if (experience === '6+') {
        return min >= 6
    }

    return true
}
      


    // Apply search and filters
    const filteredJobs = useMemo(() => {
        return jobs.filter((job) => {
            const searchText = search.toLowerCase()
            const locationText = location.toLowerCase()

            const matchesSearch =
                job.title?.toLowerCase().includes(searchText) ||
                job.company?.toLowerCase().includes(searchText) ||
                job.matched_skills?.some(skill =>
                    skill.toLowerCase().includes(searchText)
                ) ||
                job.missing_skills?.some(skill =>
                    skill.toLowerCase().includes(searchText)
                )

            const matchesLocation =
                job.location?.toLowerCase().includes(locationText)

            const matchesStatus =
                status === 'all' ||
                job.status?.toLowerCase() === status

            const matchesExperienceFilter =
                experience === 'all' ||
                matchesExperience(job.experience_level)

            return (
                matchesSearch &&
                matchesLocation &&
                matchesStatus &&
                matchesExperienceFilter
            )
        })
    }, [jobs, search, location, status, experience])

    return (
        <div className="flex min-h-screen bg-slate-100">

            <Sidebar />

            <div className="flex-1 min-w-0">
                <Navbar />

                <main className="p-8">

                    <h1 className="text-2xl font-bold text-slate-800">
                        Find Jobs
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Discover jobs and check how well they match your resume.
                    </p>

                    {/* Search and Filters */}
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 mt-8">

                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

                            <input
                                type="text"
                                placeholder="Search job, company or skill..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />

                            <input
                                type="text"
                                placeholder="Filter by location..."
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />

                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="all">All Job Status</option>
                                <option value="open">Open</option>
                                <option value="unverified">Unverified</option>
                                <option value="closed">Closed</option>
                                <option value="expired">Expired</option>
                            </select>

                            {/* Experience */}
                            <select
                                value={experience}
                                onChange={(e) => setExperience(e.target.value)}
                                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="all">All Experience Levels</option>
                                <option value="fresher">Fresher</option>
                                <option value="0-2">0–2 Years</option>
                                <option value="3-5">3–5 Years</option>
                                <option value="6+">6+ Years</option>
                            </select>
                        </div>

                    </div>

                    {/* Job Count */}
                    <div className="flex justify-between items-center mt-8 mb-5">
                        <h2 className="text-lg font-semibold text-slate-800">
                            Available Jobs
                        </h2>

                        <span className="text-sm text-slate-500">
                            {filteredJobs.length} jobs found
                        </span>
                    </div>

                    {/* Loading */}
                    {loading && (
                        <div className="bg-white p-10 rounded-xl text-center">
                            Loading jobs...
                        </div>
                    )}

                    {/* Error */}
                    {!loading && error && (
                        <div className="bg-white p-8 rounded-xl text-center">
                            <p className="text-red-600">{error}</p>
                        </div>
                    )}

                    {/* Empty */}
                    {!loading && !error && filteredJobs.length === 0 && (
                        <div className="bg-white p-10 rounded-xl text-center border border-slate-200">
                            <div className="text-5xl mb-4">🔎</div>

                            <h3 className="text-lg font-semibold text-slate-800">
                                No Jobs Found
                            </h3>

                            <p className="text-slate-500 mt-2">
                                Try changing your search or filters.
                            </p>
                        </div>
                    )}

                    {/* Job Cards */}
                    {!loading && !error && filteredJobs.length > 0 && (
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

                            {filteredJobs.map((job) => (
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

                                        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${job.status === 'open'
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

                </main>
            </div>
        </div>
    )
}

export default Jobs
