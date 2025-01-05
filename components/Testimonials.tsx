'use client'

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'International Student',
    image: '/testimonials/sarah.jpg',
    score: '8.5',
    quote: 'The AI feedback helped me improve my writing score from 6.5 to 8.0. The practice tests were incredibly similar to the actual exam.',
  },
  {
    name: 'Mohammed Ali',
    role: 'Medical Professional',
    image: '/testimonials/mohammed.jpg',
    score: '7.5',
    quote: 'The structured approach and personalized study plan made all the difference. I achieved my target score in just 2 months!',
  },
  {
    name: 'Elena Popov',
    role: 'Business Analyst',
    image: '/testimonials/elena.jpg',
    score: '8.0',
    quote: 'The speaking practice with AI gave me confidence. The community support was amazing throughout my preparation.',
  },
]

export default function Testimonials() {
  return (
    <section id="testimonials" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-text mb-4">
            Success Stories
          </h2>
          <p className="text-xl text-text/70 mb-16">
            Join thousands of successful IELTS test-takers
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
                  IELTS Score: {testimonial.score}
                </span>
              </div>

              <blockquote>
                <p className="text-text/80 italic">"{testimonial.quote}"</p>
              </blockquote>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
