import Link from 'next/link'

const plans = [
  {
    name: 'Basic',
    price: '$9.99',
    period: 'month',
    description: 'Perfect for getting started with IELTS preparation',
    features: [
      'Access to practice tests',
      'Basic AI writing feedback',
      '2 mock exams per month',
      'Community forum access',
    ],
    cta: 'Start Basic',
    popular: false,
  },
  {
    name: 'Pro',
    price: '$19.99',
    period: 'month',
    description: 'Most popular choice for serious IELTS candidates',
    features: [
      'Everything in Basic',
      'Advanced AI writing feedback',
      'Unlimited mock exams',
      'Priority support',
      'Progress analytics',
    ],
    cta: 'Go Pro',
    popular: true,
  },
  {
    name: 'Premium',
    price: '$39.99',
    period: 'month',
    description: 'The ultimate IELTS preparation experience',
    features: [
      'Everything in Pro',
      'One-on-one tutoring sessions',
      'Custom study plans',
      'Speaking practice with AI',
      'Score guarantee',
    ],
    cta: 'Get Premium',
    popular: false,
  },
]

export default function Pricing() {
  return (
    <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-text mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-xl text-text/70 mb-16">
            Choose the perfect plan for your IELTS journey
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl bg-white p-8 shadow-lg transition-transform hover:-translate-y-1 ${
                plan.popular ? 'ring-2 ring-primary' : ''
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-primary text-white px-3 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center">
                <h3 className="text-2xl font-bold text-text">{plan.name}</h3>
                <div className="mt-4 flex items-baseline justify-center">
                  <span className="text-4xl font-bold text-text">{plan.price}</span>
                  <span className="ml-1 text-text/70">/{plan.period}</span>
                </div>
                <p className="mt-4 text-text/70">{plan.description}</p>
              </div>

              <ul className="mt-8 space-y-4">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center">
                    <svg
                      className="h-5 w-5 text-primary"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path d="M5 13l4 4L19 7"></path>
                    </svg>
                    <span className="ml-3 text-text/80">{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                <Link
                  href="/signup"
                  className={`block w-full rounded-full py-3 px-6 text-center font-medium transition-colors ${
                    plan.popular
                      ? 'bg-primary text-white hover:bg-primary/90'
                      : 'bg-background text-primary hover:bg-gray-100'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
