

import { useState } from 'react'

import {
  SignInButton,
  SignUpButton,
  UserButton,
  useAuth
} from '@clerk/react'

function App() {
  const { getToken, isLoaded, isSignedIn } = useAuth()

  const [backendUser, setBackendUser] = useState(null)
  const [error, setError] = useState('')

  const checkBackend = async () => {
    try {
      setError('')
      setBackendUser(null)

      // Get Clerk JWT Token
      const token = await getToken()

      // Send token to Express Backend
      const response = await fetch(
        'http://localhost:5000/api/auth/me',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message)
      }

      setBackendUser(data)

    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="app">
      <h1>JobPilot AI</h1>
      <p>Your AI-powered Job Discovery Platform</p>

      {isLoaded && !isSignedIn && (
        <div className="auth-buttons">
          <SignInButton mode="modal">
            <button>Login</button>
          </SignInButton>

          <SignUpButton mode="modal">
            <button>Register</button>
          </SignUpButton>
        </div>
      )}

      {isLoaded && isSignedIn && (
        <>
        <h2>Welcome to JobPilot AI!</h2>

        <UserButton />

        <button onClick={checkBackend}>
          Verify Backend Authentication
        </button>

        {backendUser && (
          <pre>{JSON.stringify(backendUser, null, 2)}</pre>
        )}

        {error && (
          <p>{error}</p>
        )}
        </>
      )}
    </div>
  )
}

export default App
