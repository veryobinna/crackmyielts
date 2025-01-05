'use client'

import { signIn } from 'next-auth/react'
import Image from 'next/image'

export default function Login() {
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
            Welcome to CrackMyIELTS!
          </h2>
          <p className="mt-2 text-lg text-text/70">
            Start your IELTS preparation journey
          </p>
        </div>
        
        <div className="mt-8">
          <button
            onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-300 rounded-full shadow-sm bg-white text-text hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all duration-200"
          >
            <Image
              src="/google.svg"
              alt="Google logo"
              width={20}
              height={20}
              className="w-5 h-5"
            />
            <span>Continue with Google</span>
          </button>
        </div>

        <div className="mt-4 text-center">
          <p className="text-sm text-text/70">
            By continuing, you agree to our{' '}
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
