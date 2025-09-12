'use client'

import { getProviders, signIn, getSession } from 'next-auth/react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useEffect, useState, Suspense } from 'react'
import { FcGoogle } from 'react-icons/fc'

function SignInContent() {
  const [providers, setProviders] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const searchParams = useSearchParams()
  const router = useRouter()
  const error = searchParams.get('error')
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard'

  useEffect(() => {
    const setupProviders = async () => {
      const res = await getProviders()
      setProviders(res)
    }
    setupProviders()
  }, [])

  const handleSignIn = async (providerId: string) => {
    setLoading(true)
    try {
      const result = await signIn(providerId, {
        callbackUrl,
        redirect: false
      })
      
      if (result?.error) {
        console.error('Sign in error:', result.error)
        setLoading(false)
      } else if (result?.ok) {
        router.push(callbackUrl)
      }
    } catch (error) {
      console.error('Sign in error:', error)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-xl bg-gradient-to-r from-blue-500 to-purple-600">
            <span className="text-white font-bold text-xl">F</span>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Sign in to Fast Focus
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Welcome back to your productivity hub
          </p>
        </div>

        <div className="mt-8 space-y-6">
          {error && (
            <div className="rounded-md bg-red-50 p-4">
              <div className="text-sm text-red-700">
                {error === 'OAuthCallback' && 'There was an error with the OAuth callback. Please try again.'}
                {error === 'OAuthAccountNotLinked' && 'This account is already linked to another user.'}
                {error === 'EmailSignin' && 'Check your email for a sign in link.'}
                {error === 'CredentialsSignin' && 'Sign in failed. Please check your credentials.'}
                {error === 'SessionRequired' && 'Please sign in to access this page.'}
                {!['OAuthCallback', 'OAuthAccountNotLinked', 'EmailSignin', 'CredentialsSignin', 'SessionRequired'].includes(error) && 
                  `An error occurred: ${error}`
                }
              </div>
            </div>
          )}

          <div>
            {providers &&
              Object.values(providers).map((provider: any) => (
                <div key={provider.name} className="mt-6">
                  <button
                    onClick={() => handleSignIn(provider.id)}
                    disabled={loading}
                    className={`group relative w-full flex justify-center py-3 px-4 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 ${
                      loading ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    <span className="absolute left-0 inset-y-0 flex items-center pl-3">
                      <FcGoogle className="h-5 w-5" />
                    </span>
                    {loading ? 'Signing in...' : `Sign in with ${provider.name}`}
                  </button>
                </div>
              ))}
          </div>

          <div className="text-center">
            <p className="text-xs text-gray-500">
              By signing in, you agree to our terms of service and privacy policy
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function SignIn() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    }>
      <SignInContent />
    </Suspense>
  )
}