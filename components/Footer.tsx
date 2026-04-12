import Link from 'next/link'
import Image from 'next/image'

const navigation = {
  links: [
    { name: 'Features', href: '#features' },
    { name: 'Demo', href: '/demo' },
    { name: 'FAQ', href: '#faq' },
  ],
}

export default function Footer() {
  return (
    <footer
      className="border-t border-gray-200 bg-background"
      aria-labelledby="footer-heading"
    >
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md space-y-4">
            <Link href="/" className="flex items-center">
              <Image
                src="/logo/crackmyielts-logo.png"
                alt="CrackMyIELTS Logo"
                width={150}
                height={40}
                className="h-10 w-auto"
              />
            </Link>
            <p className="text-text/70 text-base">
              CrackMyIELTS is a focused General Training writing MVP with demo access and AI feedback.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-text">
              Explore
            </h3>
            <ul className="mt-4 space-y-3">
              {navigation.links.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-base text-text/70 transition-colors hover:text-text"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-12 border-t border-gray-200 pt-8">
          <p className="text-base text-text/70 xl:text-center">
            &copy; {new Date().getFullYear()} CrackMyIELTS. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
