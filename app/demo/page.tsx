import Link from 'next/link'

export default function DemoLandingPage() {
  return (
    <main className="min-h-screen bg-background px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-10">
        <div className="text-center">
          <span className="inline-flex rounded-full bg-primary/10 px-4 py-1 text-sm font-medium text-primary">
            Public Demo
          </span>
          <h1 className="mt-6 text-4xl font-bold text-text sm:text-5xl">
            Try The Writing MVP Without Signing In
          </h1>
          <p className="mx-auto mt-4 max-w-3xl text-lg text-text/70">
            This demo exposes the part of CrackMyIELTS that currently works: IELTS writing practice with AI-generated feedback. Other modules are intentionally left out of the public demo.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-semibold text-text">What You Can Test</h2>
            <ul className="mt-4 space-y-3 text-text/70">
              <li>General Training Task 1 and Task 2 writing flows</li>
              <li>Topic selection and timed writing editor</li>
              <li>AI scoring, category comments, and corrected output</li>
            </ul>
            <Link
              href="/demo/writing"
              className="mt-8 inline-flex rounded-full bg-primary px-6 py-3 font-medium text-white transition-colors hover:bg-primary/90"
            >
              Start Writing Demo
            </Link>
          </div>

          <div className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-semibold text-text">Need The App?</h2>
            <p className="mt-4 text-text/70">
              Sign in with Google if you want the authenticated dashboard experience. The demo is best for a quick product walkthrough.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/auth/login"
                className="inline-flex rounded-full border border-gray-200 px-6 py-3 font-medium text-text transition-colors hover:bg-gray-50"
              >
                Sign In
              </Link>
              <Link
                href="/"
                className="inline-flex rounded-full border border-gray-200 px-6 py-3 font-medium text-text transition-colors hover:bg-gray-50"
              >
                Back To Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
