'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useUser } from '@supabase/auth-helpers-react'
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline'
import { UserMenu } from './UserMenu'

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const user = useUser()

  const navigation = [
    { name: 'Courses', href: '/courses' },
    { name: 'About', href: '/about' },
    { name: 'Community', href: '/community' },
    { name: 'Contact', href: '/contact' },
  ]

  return (
    <header className="bg-white shadow-sm border-b border-accent-400 sticky top-0 z-50">
      <div className="container-max section-padding py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 brand-gradient rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">IBS</span>
            </div>
            <div className="hidden sm:block">
              <div className="font-playfair font-bold text-xl text-primary">
                Internet Business School
              </div>
              <div className="text-xs text-gray-500">by Kenny Nwokoye</div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="font-montserrat font-medium text-gray-700 hover:text-secondary transition-colors duration-200"
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Auth Section */}
          <div className="flex items-center space-x-4">
            {user ? (
              <UserMenu user={user} />
            ) : (
              <div className="hidden sm:flex items-center space-x-3">
                <Link
                  href="/auth/login"
                  className="font-montserrat font-medium text-gray-700 hover:text-secondary transition-colors duration-200"
                >
                  Login
                </Link>
                <Link
                  href="/auth/register"
                  className="btn-primary"
                >
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              type="button"
              className="lg:hidden inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-secondary hover:bg-gray-100 transition-colors duration-200"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <span className="sr-only">Open main menu</span>
              {isMenuOpen ? (
                <XMarkIcon className="block h-6 w-6" aria-hidden="true" />
              ) : (
                <Bars3Icon className="block h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation - Fixed z-index and positioning */}
        {isMenuOpen && (
          <div className="lg:hidden fixed inset-x-0 top-full bg-white shadow-lg border-t border-accent-400 z-50 max-h-screen overflow-y-auto">
            <div className="container-max section-padding py-4">
              <div className="flex flex-col space-y-3">
                {navigation.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className="font-montserrat font-medium text-gray-700 hover:text-secondary transition-colors duration-200 py-3 px-2 rounded-lg hover:bg-gray-50"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item.name}
                  </Link>
                ))}
                
                {user ? (
                  <div className="pt-4 border-t border-accent-400">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                      <div>
                        <p className="font-medium text-gray-900 text-sm">
                          {user.user_metadata?.first_name || user.email}
                        </p>
                        <p className="text-xs text-gray-500">Member</p>
                      </div>
                    </div>
                    <Link
                      href="/member/dashboard"
                      className="block w-full text-left py-2 px-2 text-gray-700 hover:text-secondary transition-colors duration-200"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                  </div>
                ) : (
                  <div className="flex flex-col space-y-3 pt-4 border-t border-accent-400">
                    <Link
                      href="/auth/login"
                      className="font-montserrat font-medium text-gray-700 hover:text-secondary transition-colors duration-200 py-2 px-2"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Login
                    </Link>
                    <Link
                      href="/auth/register"
                      className="btn-primary text-center py-3"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Get Started
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}