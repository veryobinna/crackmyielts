import Link from 'next/link'
import Navigation from '../components/Navigation'
import Pricing from '../components/Pricing'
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
                Master the IELTS with Confidence
              </h1>
              <p className="mt-6 text-xl sm:text-2xl text-text/80 max-w-3xl mx-auto">
                Achieve your target score with our AI-powered platform. Just like Duolingo, but specifically designed for IELTS success.
              </p>
              <div className="mt-10 flex items-center justify-center gap-4">
                <Link 
                  href="/auth/register"
                  className="px-8 py-4 rounded-full bg-primary text-white font-semibold text-lg shadow-lg hover:bg-primary/90 transform hover:scale-105 transition-all duration-200"
                >
                  Start Free Trial
                </Link>
                <Link
                  href="#features"
                  className="px-8 py-4 rounded-full bg-white text-primary font-semibold text-lg shadow-lg hover:bg-gray-50 transform hover:scale-105 transition-all duration-200"
                >
                  Learn More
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
              Everything You Need to Succeed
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

        <Pricing />
        <Testimonials />
        <FAQ />
      </main>
      <Footer />
    </>
  )
}

const features = [
  {
    title: "Adaptive Learning",
    description: "Personalized study plans that adapt to your progress and learning style",
    icon: "🎯"
  },
  {
    title: "AI-Powered Scoring",
    description: "Get instant, detailed feedback on your writing and speaking tasks",
    icon: "🤖"
  },
  {
    title: "Exam Simulations",
    description: "Practice with realistic exam conditions and timing",
    icon: "📝"
  },
  {
    title: "All IELTS Modules",
    description: "Complete coverage of Writing, Reading, Listening, and Speaking",
    icon: "📚"
  }
]
