
import { SignUp } from '@clerk/react'

function Signup() {
  return (
    <div>
      <h1>Create Your JobPilot AI Account</h1>

      <SignUp
        routing="path"
        path="/signup"
        signInUrl="/login"
        forceRedirectUrl="/dashboard"
      />
    </div>
  )
}

export default Signup
