'use client'

import { signIn, useSession } from 'next-auth/react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function Register() {
  const router = useRouter()
  const { status } = useSession()

  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/app')
    }
  }, [status, router])

  const handleGoogleSignIn = async () => {
    try {
      await signIn('google', { redirect: false })
    } catch (error) {
      console.error('Sign in error:', error)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse">
          <Image
            src="/logo/crackmyielts-logo.png"
            alt="CrackMyIELTS Logo"
            width={150}
            height={40}
            className="h-10 w-auto"
          />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="flex justify-center">
            <Image
              src="/logo/crackmyielts-logo.png"
              alt="CrackMyIELTS Logo"
              width={200}
              height={50}
              className="h-12 w-auto"
            />
          </div>
          <h2 className="mt-6 text-4xl font-bold text-text">
            Join CrackMyIELTS
          </h2>
          <p className="mt-2 text-lg text-text/70">
            Create your account and start preparing for success
          </p>
        </div>
        
        <div className="mt-8">
          <button
            onClick={handleGoogleSignIn}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-300 rounded-full shadow-sm bg-white text-text hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all duration-200"
          >
            <Image
              src="/google.svg"
              alt="Google logo"
              width={20}
              height={20}
              className="w-5 h-5"
            />
            <span>Sign up with Google</span>
          </button>
        </div>

        <div className="mt-4 text-center">
          <p className="text-sm text-text/70">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-primary hover:text-primary/80">
              Log in
            </Link>
          </p>
          <p className="mt-2 text-sm text-text/70">
            Want to try the writing flow first?{' '}
            <a href="/demo" className="text-primary hover:text-primary/80">
              Open the demo
            </a>
          </p>
          <p className="mt-2 text-sm text-text/70">
            By signing up, you agree to our{' '}
            <a href="#" className="text-primary hover:text-primary/80">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="#" className="text-primary hover:text-primary/80">
              Privacy Policy
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
