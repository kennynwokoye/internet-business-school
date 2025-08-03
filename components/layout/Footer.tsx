'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { 
  EnvelopeIcon, 
  PhoneIcon, 
  MapPinIcon,
  HeartIcon
} from '@heroicons/react/24/outline'

const footerLinks = {
  courses: [
    { name: 'Digital Marketing Mastery', href: '/courses/digital-marketing' },
    { name: 'E-commerce Empire Builder', href: '/courses/ecommerce' },
    { name: 'Affiliate Marketing Blueprint', href: '/courses/affiliate-marketing' },
    { name: 'Content Creation & Branding', href: '/courses/content-creation' },
    { name: 'Social Media Empire', href: '/courses/social-media' },
    { name: 'Email Marketing Automation', href: '/courses/email-marketing' }
  ],
  company: [
    { name: 'About Kenny', href: '/about' },
    { name: 'Success Stories', href: '/testimonials' },
    { name: 'Affiliate Program', href: '/affiliate' },
    { name: 'Contact Us', href: '/contact' },
    { name: 'Blog', href: '/blog' },
    { name: 'Careers', href: '/careers' }
  ],
  support: [
    { name: 'Help Center', href: '/help' },
    { name: 'Student Portal', href: '/member/dashboard' },
    { name: 'Affiliate Center', href: '/affiliate/dashboard' },
    { name: 'Technical Support', href: '/support' },
    { name: 'Community Forum', href: '/community' },
    { name: 'Live Chat', href: '/chat' }
  ],
  legal: [
    { name: 'Privacy Policy', href: '/privacy' },
    { name: 'Terms of Service', href: '/terms' },
    { name: 'Cookie Policy', href: '/cookies' },
    { name: 'Refund Policy', href: '/refund' },
    { name: 'Academic Integrity', href: '/integrity' },
    { name: 'Accessibility', href: '/accessibility' }
  ]
}

const socialLinks = [
  { 
    name: 'Instagram', 
    href: 'https://instagram.com/kennynokoye',
    icon: (
      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 6.62 5.367 11.987 11.988 11.987s11.987-5.367 11.987-11.987C24.004 5.367 18.637.001 12.017.001zM8.449 16.988c-1.297 0-2.448-.542-3.293-1.445-.845-.902-1.292-2.081-1.292-3.378s.447-2.476 1.292-3.378c.845-.903 1.996-1.445 3.293-1.445s2.448.542 3.293 1.445c.845.902 1.292 2.081 1.292 3.378s-.447 2.476-1.292 3.378c-.845.903-1.996 1.445-3.293 1.445zm7.718 0c-1.297 0-2.448-.542-3.293-1.445-.845-.902-1.292-2.081-1.292-3.378s.447-2.476 1.292-3.378c.845-.903 1.996-1.445 3.293-1.445s2.448.542 3.293 1.445c.845.902 1.292 2.081 1.292 3.378s-.447 2.476-1.292 3.378c-.845.903-1.996 1.445-3.293 1.445z"/>
      </svg>
    )
  },
  { 
    name: 'YouTube', 
    href: 'https://youtube.com/@kennynokoye',
    icon: (
      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
      </svg>
    )
  },
  { 
    name: 'LinkedIn', 
    href: 'https://linkedin.com/in/kennynokoye',
    icon: (
      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
      </svg>
    )
  },
  { 
    name: 'Twitter', 
    href: 'https://twitter.com/kennynokoye',
    icon: (
      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
      </svg>
    )
  },
  { 
    name: 'Facebook', 
    href: 'https://facebook.com/kennynokoye',
    icon: (
      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
      </svg>
    )
  }
]

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-primary text-white">
      <div className="container-max section-padding py-16">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center mb-6">
              <div className="h-12 w-12 brand-gradient rounded-lg flex items-center justify-center mr-3">
                <span className="text-white font-bold text-xl">IBS</span>
              </div>
              <div>
                <div className="font-playfair font-bold text-2xl text-white">
                  Internet Business School
                </div>
                <div className="text-accent-200 font-montserrat">
                  by Kenny Nwokoye
                </div>
              </div>
            </Link>
            
            <p className="text-accent-200 font-helvetica leading-relaxed mb-6 max-w-md">
              Empowering entrepreneurs across Africa to build profitable online businesses 
              through proven strategies and world-class education.
            </p>
            
            {/* Contact Info */}
            <div className="space-y-3">
              <div className="flex items-center text-accent-200">
                <EnvelopeIcon className="h-5 w-5 mr-3" />
                <span className="font-montserrat">support@ibsbyvov.com</span>
              </div>
              <div className="flex items-center text-accent-200">
                <PhoneIcon className="h-5 w-5 mr-3" />
                <span className="font-montserrat">+234 (0) 803 123 4567</span>
              </div>
              <div className="flex items-center text-accent-200">
                <MapPinIcon className="h-5 w-5 mr-3" />
                <span className="font-montserrat">Lagos, Nigeria</span>
              </div>
            </div>
          </div>

          {/* Courses Links */}
          <div>
            <h3 className="font-playfair font-bold text-lg text-white mb-4">
              Courses
            </h3>
            <ul className="space-y-3">
              {footerLinks.courses.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-accent-200 hover:text-accent-300 transition-colors duration-200 font-montserrat text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="font-playfair font-bold text-lg text-white mb-4">
              Company
            </h3>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-accent-200 hover:text-accent-300 transition-colors duration-200 font-montserrat text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h3 className="font-playfair font-bold text-lg text-white mb-4">
              Support
            </h3>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-accent-200 hover:text-accent-300 transition-colors duration-200 font-montserrat text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Newsletter Signup */}
        <div className="bg-secondary bg-opacity-20 rounded-2xl p-8 mb-12">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="font-playfair font-bold text-2xl text-white mb-2">
                Stay Updated
              </h3>
              <p className="text-accent-200 font-helvetica leading-relaxed">
                Get the latest business tips, course updates, and exclusive offers 
                delivered straight to your inbox.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                placeholder="Enter your email address"
                className="flex-1 px-4 py-3 rounded-lg bg-white text-primary font-montserrat placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-accent-300"
              />
              <button className="bg-accent-300 hover:bg-white text-primary font-montserrat font-semibold px-6 py-3 rounded-lg transition-colors duration-300 whitespace-nowrap">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Social Links */}
        <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-accent-400">
          <div className="flex items-center space-x-6 mb-6 md:mb-0">
            <span className="text-accent-200 font-montserrat font-semibold">
              Follow Kenny:
            </span>
            {socialLinks.map((social) => (
              <motion.a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className="text-accent-200 hover:text-accent-300 transition-colors duration-200"
                aria-label={`Follow on ${social.name}`}
              >
                {social.icon}
              </motion.a>
            ))}
          </div>
          
          <div className="flex items-center text-accent-200 font-montserrat text-sm">
            <span>Made with</span>
            <HeartIcon className="h-4 w-4 mx-1 text-red-400" />
            <span>for African entrepreneurs</span>
          </div>
        </div>

        {/* Legal Links & Copyright */}
        <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-accent-400 mt-8">
          <div className="flex flex-wrap items-center gap-6 mb-4 md:mb-0">
            {footerLinks.legal.map((link, index) => (
              <span key={link.name} className="flex items-center">
                <Link
                  href={link.href}
                  className="text-accent-200 hover:text-accent-300 transition-colors duration-200 font-montserrat text-sm"
                >
                  {link.name}
                </Link>
                {index < footerLinks.legal.length - 1 && (
                  <span className="text-accent-400 mx-2">•</span>
                )}
              </span>
            ))}
          </div>
          
          <div className="text-accent-200 font-montserrat text-sm">
            © {currentYear} Internet Business School by VOV. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  )
}