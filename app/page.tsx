import Link from 'next/link'
import Navigation from '../components/Navigation'
import Testimonials from '../components/Testimonials'
import Footer from '../components/Footer'
import FAQ from '../components/FAQ'

export default function Home() {
  return (
    <>
      <Navigation />
      <main className="pt-16">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-b from-primary/10 to-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
            <div className="text-center">
              <h1 className="text-5xl sm:text-6xl font-bold text-text animate-fade-in">
                Practice IELTS Writing With AI Feedback
              </h1>
              <p className="mt-6 text-xl sm:text-2xl text-text/80 max-w-3xl mx-auto">
                CrackMyIELTS is an early-stage IELTS prep app. The current MVP focuses on General Training writing practice, with more modules coming soon.
              </p>
              <div className="mt-10 flex items-center justify-center gap-4">
                <Link 
                  href="/demo"
                  className="px-8 py-4 rounded-full bg-primary text-white font-semibold text-lg shadow-lg hover:bg-primary/90 transform hover:scale-105 transition-all duration-200"
                >
                  Try Demo
                </Link>
                <Link
                  href="/auth/login"
                  className="px-8 py-4 rounded-full bg-white text-primary font-semibold text-lg shadow-lg hover:bg-gray-50 transform hover:scale-105 transition-all duration-200"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
          
          {/* Decorative background elements */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-40 -right-32 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-40 -left-32 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold text-center text-text mb-16">
              Current MVP
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => (
                <div 
                  key={index}
                  className="p-6 rounded-2xl bg-background hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1"
                >
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-2xl">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-text/70">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Testimonials />
        <FAQ />
      </main>
      <Footer />
    </>
  )
}

const features = [
  {
    title: "Writing Practice",
    description: "Practice General Training Task 1 letters and Task 2 essays with realistic IELTS-style prompts",
    icon: "🎯"
  },
  {
    title: "AI Feedback",
    description: "Get a band estimate, category feedback, and a corrected version of your essay",
    icon: "🤖"
  },
  {
    title: "Timed Sessions",
    description: "Use built-in timers, word counts, and writing hints while you practice",
    icon: "📝"
  },
  {
    title: "More Modules Soon",
    description: "Reading, Listening, Speaking, and Exam Mode are planned but not part of the current MVP",
    icon: "📚"
  }
]
