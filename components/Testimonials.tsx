'use client'

const testimonials = [
  {
    name: 'Early User',
    role: 'IELTS Candidate',
    image: '',
    score: 'Writing MVP',
    quote: 'The writing flow is simple to use, and the corrected version makes it easy to see how I could improve my answer.',
  },
  {
    name: 'Demo Tester',
    role: 'Job Review Session',
    image: '',
    score: 'Fast Setup',
    quote: 'Being able to open a demo link and go straight into writing practice is much better than being blocked by sign-in first.',
  },
  {
    name: 'Product Focus',
    role: 'Current Direction',
    image: '',
    score: 'Writing First',
    quote: 'This version feels honest about what is live now: writing practice works, and the other modules are clearly marked as coming soon.',
  },
]

export default function Testimonials() {
  return (
    <section id="testimonials" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-text mb-4">
            Early Feedback
          </h2>
          <p className="text-xl text-text/70 mb-16">
            A clearer, more honest presentation of the current MVP
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
            <div
              key={testimonial.name}
              className="bg-background rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow"
            >
              <div className="flex items-center mb-6">
                <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center text-2xl">
                  {testimonial.name[0]}
                </div>
                <div className="ml-4">
                  <h3 className="font-semibold text-lg">{testimonial.name}</h3>
                  <p className="text-text/70">{testimonial.role}</p>
                </div>
              </div>
              
              <div className="mb-4">
                <span className="inline-block bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                  {testimonial.score}
                </span>
              </div>

              <blockquote>
                <p className="text-text/80 italic">&ldquo;{testimonial.quote}&rdquo;</p>
              </blockquote>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
