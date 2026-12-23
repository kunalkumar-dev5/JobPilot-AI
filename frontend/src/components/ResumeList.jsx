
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

            setResumes(data.resumes)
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

            setResumes((previousResumes) =>
                previousResumes.filter(
                    (resume) => resume.id !== resumeId
                )
            )
        } catch (err) {
            setError(err.message)
        } finally {
            setDeletingId(null)
        }
    }

    if (loading) return <p>Loading resumes...</p>

    return (
        <div className="mt-8 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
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
    )
}

export default ResumeList
