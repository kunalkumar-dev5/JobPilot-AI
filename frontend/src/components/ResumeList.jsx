
import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/react'

function ResumeList() {
    const { getToken } = useAuth()

    const [resumes, setResumes] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [deletingId, setDeletingId] = useState(null)

    const fetchResumes = async () => {
        try {
            const token = await getToken()

            const response = await fetch(
                'http://localhost:5000/api/resume/my-resumes',
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch resumes')
            }

            setResumes(data.resumes || [])

        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchResumes()
    }, [])

    const handleDelete = async (resumeId) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this resume?'
        )

        if (!confirmed) return

        try {
            setDeletingId(resumeId)
            setError('')

            const token = await getToken()

            const response = await fetch(
                `http://localhost:5000/api/resume/${resumeId}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Delete failed')
            }

            setResumes((previous) =>
                previous.filter((resume) => resume.id !== resumeId)
            )

        } catch (err) {
            setError(err.message)
        } finally {
            setDeletingId(null)
        }
    }

    if (loading) {
        return <p className="p-5 text-slate-500">Loading resumes...</p>
    }

    return (
        <div className="mt-8 space-y-6">

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <h2 className="text-xl font-bold text-slate-800">
                    My Resumes
                </h2>

                <p className="text-sm text-slate-500 mt-2">
                    Total Resumes: {resumes.length}
                </p>

                {error && (
                    <p className="text-red-500 text-sm mt-4">{error}</p>
                )}

                {resumes.length === 0 ? (
                    <p className="mt-5 text-slate-500">
                        No resumes uploaded yet.
                    </p>
                ) : (
                    <div className="mt-5 space-y-3">
                        {resumes.map((resume) => (
                            <div
                                key={resume.id}
                                className="flex items-center justify-between gap-4 border rounded-lg p-4"
                            >
                                <div className="min-w-0">
                                    <h3 className="font-semibold text-slate-700 break-all">
                                        📄 {resume.original_filename}
                                    </h3>

                                    <p className="text-sm text-slate-500 mt-1">
                                        {(resume.file_size / 1024).toFixed(2)} KB
                                    </p>

                                    <p className="text-xs text-slate-400 mt-1">
                                        Uploaded: {new Date(resume.created_at).toLocaleDateString()}
                                    </p>

                                    <p className="text-xs mt-2">
                                        Parsing Status:{' '}
                                        <span className={
                                            resume.parsing_status === 'completed'
                                                ? 'text-green-600 font-semibold'
                                                : 'text-orange-500 font-semibold'
                                        }>
                                            {resume.parsing_status || 'pending'}
                                        </span>
                                    </p>
                                </div>

                                <button
                                    onClick={() => handleDelete(resume.id)}
                                    disabled={deletingId === resume.id}
                                    className="shrink-0 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg text-sm transition"
                                >
                                    {deletingId === resume.id
                                        ? 'Deleting...'
                                        : 'Delete'}
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Parsed Resume Details */}

            {resumes
                .filter((resume) => resume.parsed_data)
                .map((resume) => {
                    const parsed = resume.parsed_data

                    return (
                        <div
                            key={`parsed-${resume.id}`}
                            className="bg-white p-6 rounded-xl shadow-sm border border-slate-100"
                        >
                            <div className="flex items-center justify-between flex-wrap gap-3">
                                <h2 className="text-xl font-bold text-slate-800">
                                    Resume Intelligence
                                </h2>

                                <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                                    AI Parsed
                                </span>
                            </div>

                            {/* Candidate Profile */}

                            <div className="mt-6 p-5 bg-slate-50 rounded-xl">
                                <h3 className="text-lg font-bold text-slate-800">
                                    {parsed.name || 'Candidate Name Not Found'}
                                </h3>

                                <p className="text-sm text-slate-600 mt-2">
                                    Email: {parsed.email || 'Not available'}
                                </p>

                                <p className="text-sm text-slate-600 mt-1">
                                    Phone: {parsed.phone || 'Not available'}
                                </p>
                            </div>

                            {/* Skills */}

                            <div className="mt-6">
                                <h3 className="font-bold text-slate-800 text-lg">
                                    Technical Skills
                                </h3>

                                <div className="flex flex-wrap gap-2 mt-3">
                                    {(parsed.skills || []).map((skill, index) => (
                                        <span
                                            key={index}
                                            className="bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg text-sm"
                                        >
                                            {skill}
                                        </span>
                                    ))}

                                    {(!parsed.skills || parsed.skills.length === 0) && (
                                        <p className="text-sm text-slate-400">
                                            No skills found.
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Education */}

                            <div className="mt-6">
                                <h3 className="font-bold text-slate-800 text-lg">
                                    Education
                                </h3>

                                <ul className="mt-3 space-y-2">
                                    {(parsed.education || []).map((item, index) => (
                                        <li
                                            key={index}
                                            className="text-sm text-slate-600 border-l-2 border-blue-500 pl-3"
                                        >
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Projects */}

                            <div className="mt-6">
                                <h3 className="font-bold text-slate-800 text-lg">
                                    Projects ({parsed.projects?.length || 0})
                                </h3>

                                <div className="mt-4 space-y-4">
                                    {(parsed.projects || []).map((project, index) => (
                                        <div
                                            key={index}
                                            className="border border-slate-200 rounded-xl p-5"
                                        >
                                            <h4 className="font-bold text-slate-800">
                                                {index + 1}. {project.title}
                                            </h4>

                                            {/* Technologies */}

                                            <div className="flex flex-wrap gap-2 mt-3">
                                                {(project.technologies || []).map(
                                                    (technology, techIndex) => (
                                                        <span
                                                            key={techIndex}
                                                            className="bg-purple-50 text-purple-700 px-2.5 py-1 rounded-md text-xs"
                                                        >
                                                            {technology}
                                                        </span>
                                                    )
                                                )}
                                            </div>

                                            {/* Description */}

                                            <ul className="mt-4 space-y-2">
                                                {(project.description || []).map(
                                                    (description, descIndex) => (
                                                        <li
                                                            key={descIndex}
                                                            className="text-sm text-slate-600 leading-6 list-disc ml-5"
                                                        >
                                                            {description}
                                                        </li>
                                                    )
                                                )}
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                            </div>

                        </div>
                    )
                })}

        </div>
    )
}

export default ResumeList
