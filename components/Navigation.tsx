'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState } from 'react'
import { usePathname } from 'next/navigation'
import ThemeToggle from './ThemeToggle'
import { useTheme } from '@/context/ThemeContext'

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const pathname = usePathname()
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const isDemoRoute = pathname.startsWith('/demo')
  const primaryLinks = isDemoRoute
    ? [{ label: 'Home', href: '/' }]
    : [
        { label: 'Features', href: '#features' },
        { label: 'Testimonials', href: '#testimonials' },
        { label: 'FAQ', href: '#faq' },
        { label: 'Demo', href: '/demo' },
      ]

  return (
    <nav
      className={`fixed w-full backdrop-blur-md z-50 border-b ${
        isDark
          ? 'border-gray-800 bg-gray-950/80'
          : 'border-gray-200 bg-white/80'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <Image
              src="/logo/crackmyielts-logo.png"
              alt="CrackMyIELTS Logo"
              width={150}
              height={40}
              className="h-10 w-auto"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {primaryLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-text hover:text-primary transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <ThemeToggle />
            <Link 
              href="/auth/login" 
              className="text-primary hover:text-primary/80 transition-colors"
            >
              Log in
            </Link>
            <Link 
              href="/auth/register"
              className="px-4 py-2 rounded-full bg-primary text-white hover:bg-primary/90 transition-colors"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-2">
            <ThemeToggle compact />
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-text p-2"
              aria-label="Toggle menu"
            >
              {!isMenuOpen ? (
                <svg className="h-6 w-6" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                  <path d="M4 6h16M4 12h16M4 18h16"></path>
                </svg>
              ) : (
                <svg className="h-6 w-6" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                  <path d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden">
          <div
            className={`px-2 pt-2 pb-3 space-y-1 border-b ${
              isDark
                ? 'border-gray-800 bg-gray-950'
                : 'border-gray-200 bg-white'
            }`}
          >
            {primaryLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="block px-3 py-2 text-text hover:text-primary transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="px-3 py-2">
              <ThemeToggle />
            </div>
            <Link 
              href="/auth/login"
              className="block px-3 py-2 text-primary hover:text-primary/80 transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              Log in
            </Link>
            <Link 
              href="/auth/register"
              className="block px-3 py-2 text-center rounded-full bg-primary text-white hover:bg-primary/90 transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
