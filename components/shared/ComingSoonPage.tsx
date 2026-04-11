import Link from 'next/link'

interface ComingSoonPageProps {
  title: string
  description: string
}

export default function ComingSoonPage({
  title,
  description,
}: ComingSoonPageProps) {
  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center py-12">
      <div className="max-w-2xl rounded-3xl border border-gray-200 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
          SOON
        </div>
        <h1 className="text-3xl font-bold text-text">{title}</h1>
        <p className="mt-4 text-lg text-text/70">{description}</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/app/practice/writing"
            className="rounded-full bg-primary px-6 py-3 font-medium text-white transition-colors hover:bg-primary/90"
          >
            Open Writing Practice
          </Link>
          <Link
            href="/demo"
            className="rounded-full border border-gray-200 px-6 py-3 font-medium text-text transition-colors hover:bg-gray-50"
          >
            View Public Demo
          </Link>
        </div>
      </div>
    </div>
  )
}
