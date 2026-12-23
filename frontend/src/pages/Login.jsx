import { SignIn } from '@clerk/react'

const Login = () => {
    return (
        <div>
            <h1>Login to jobPilot AI</h1>
            <SignIn
                routing="path"
                path="/login"
                signUpUrl="/signup"
                forceRedirectUrl="/dashboard"
            />
        </div>
    )
}

export default Login
