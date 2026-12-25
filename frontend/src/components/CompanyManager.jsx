
import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/react'

function CompanyManager() {
  const { getToken } = useAuth()

  const [companies, setCompanies] = useState([])
  const [selectedCompanies, setSelectedCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const fetchCompanies = async () => {
    try {
      setLoading(true)
      setError('')

      const token = await getToken()

      const headers = {
        Authorization: `Bearer ${token}`
      }

      const [allResponse, selectedResponse] = await Promise.all([
        fetch('http://localhost:5000/api/companies', { headers }),
        fetch('http://localhost:5000/api/companies/my-companies', { headers })
      ])

      const allData = await allResponse.json()
      const selectedData = await selectedResponse.json()

      if (!allResponse.ok || !selectedResponse.ok) {
        throw new Error('Failed to load companies')
      }

      setCompanies(allData.companies)
      setSelectedCompanies(selectedData.companies)

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCompanies()
  }, [getToken])

  const toggleCompany = async (company) => {
    try {
      setBusyId(company.id)
      setError('')
      setMessage('')

      const token = await getToken()

      const isSelected = selectedCompanies.some(
        item => item.id === company.id
      )

      const response = await fetch(
        `http://localhost:5000/api/companies/my-companies/${company.id}`,
        {
          method: isSelected ? 'DELETE' : 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Operation failed')
      }

      setMessage(data.message)
      await fetchCompanies()

    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  if (loading) {
    return <p className="p-6">Loading companies...</p>
  }

  return (
    <div className="mt-8">

      <h2 className="text-2xl font-bold text-slate-800">
        Company Management
      </h2>

      <p className="text-slate-500 mt-2 mb-6">
        Select companies you want JobPilot AI to track.
      </p>

      {error && (
        <p className="text-red-600 mb-4">{error}</p>
      )}

      {message && (
        <p className="text-green-600 mb-4">{message}</p>
      )}

      <p className="text-blue-600 font-medium mb-5">
        Selected Companies: {selectedCompanies.length}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

        {companies.map(company => {
          const isSelected = selectedCompanies.some(
            item => item.id === company.id
          )

          return (
            <div
              key={company.id}
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm"
            >
              <h3 className="font-bold text-lg text-slate-800">
                {company.name}
              </h3>

              <p className="text-slate-500 mt-2">
                {company.industry || 'Industry not specified'}
              </p>

              <p className="text-slate-500 mt-1">
                {company.headquarters || 'Location not specified'}
              </p>

              <button
                onClick={() => toggleCompany(company)}
                disabled={busyId !== null}
                className={`mt-5 w-full py-2 rounded-lg font-medium text-white disabled:opacity-50 ${
                  isSelected
                    ? 'bg-red-500 hover:bg-red-600'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {busyId === company.id
                  ? 'Please wait...'
                  : isSelected
                    ? 'Remove Company'
                    : 'Add Company'}
              </button>

            </div>
          )
        })}

      </div>
    </div>
  )
}

export default CompanyManager
