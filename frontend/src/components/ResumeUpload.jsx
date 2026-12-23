
import { useState } from 'react'
import { useAuth } from '@clerk/react'

function ResumeUpload() {
  const { getToken } = useAuth()

  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [uploading, setUploading] = useState(false)

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0]

    setError('')
    setSuccess('')
    setFile(null)

    if (!selectedFile) return

    if (selectedFile.type !== 'application/pdf') {
      setError('Please select a PDF file only.')
      event.target.value = ''
      return
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5 MB.')
      event.target.value = ''
      return
    }

    setFile(selectedFile)
  }

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a PDF first.')
      return
    }

    try {
      setUploading(true)
      setError('')
      setSuccess('')

      // Get Clerk authentication token
      const token = await getToken()

      if (!token) {
        throw new Error('Please login first.')
      }

      // Prepare PDF for backend
      const formData = new FormData()
      formData.append('resume', file)

      // Send PDF to backend
      const response = await fetch(
        'http://localhost:5000/api/resume/upload',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Upload failed.')
      }

      setSuccess(data.message)
      setFile(null)

    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="mt-10 bg-white p-6 rounded-xl shadow-sm border border-slate-100">

      <h2 className="text-xl font-bold text-slate-800">
        Resume Upload
      </h2>

      <p className="text-sm text-slate-500 mt-2">
        Upload your resume to get AI-powered job recommendations.
      </p>

      <div className="mt-6 border-2 border-dashed border-slate-300 rounded-xl p-8 text-center">

        <div className="text-4xl mb-3">📄</div>

        <h3 className="font-semibold text-slate-700">
          Upload Your Resume
        </h3>

        <p className="text-sm text-slate-400 mt-2">
          PDF format only, maximum size 5 MB
        </p>

        <label className="inline-block mt-5 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg cursor-pointer transition">
          Choose PDF

          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {file && (
          <div className="mt-5 bg-blue-50 p-4 rounded-lg">

            <p className="text-blue-700 font-medium break-all">
              Selected: {file.name}
            </p>

            <p className="text-sm text-slate-500 mt-1">
              {(file.size / (1024 * 1024)).toFixed(2)} MB
            </p>

            <button
              onClick={handleUpload}
              disabled={uploading}
              className="mt-4 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg transition"
            >
              {uploading ? 'Uploading...' : 'Upload Resume'}
            </button>

          </div>
        )}

        {error && (
          <p className="text-red-500 text-sm mt-4">
            {error}
          </p>
        )}

        {success && (
          <p className="text-green-600 font-medium mt-4">
            {success}
          </p>
        )}

      </div>
    </div>
  )
}

export default ResumeUpload
