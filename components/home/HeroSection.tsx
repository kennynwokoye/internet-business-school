'use client'

import Link from 'next/link'
import { ArrowRightIcon, PlayIcon } from '@heroicons/react/24/solid'
import { motion } from 'framer-motion'

export function HeroSection() {
  return (
    <section className="relative bg-gradient-to-br from-primary via-primary-800 to-secondary overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDUpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-20"></div>
      
      <div className="relative container-max section-padding py-20 lg:py-32">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center lg:text-left"
          >
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="hero-title text-white mb-6"
            >
              Master the Internet.
              <br />
              <span className="text-accent-300">Build Your Empire.</span>
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-xl text-accent-200 font-helvetica leading-relaxed mb-8 max-w-xl"
            >
              Learn proven strategies from Kenny Nwokoye and transform your entrepreneurial journey. 
              Join thousands of successful digital entrepreneurs who started right here.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="flex flex-col sm:flex-row gap-4 items-center justify-center lg:justify-start"
            >
              <Link
                href="/courses"
                className="group bg-accent-300 hover:bg-white text-primary font-montserrat font-semibold px-8 py-4 rounded-lg transition-all duration-300 transform hover:scale-105 flex items-center"
              >
                Explore Courses
                <ArrowRightIcon className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              
              <Link
                href="/about"
                className="group border-2 border-accent-300 text-accent-300 hover:bg-accent-300 hover:text-primary font-montserrat font-semibold px-8 py-4 rounded-lg transition-all duration-300 flex items-center"
              >
                <PlayIcon className="mr-2 h-5 w-5" />
                Watch Story
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="grid grid-cols-3 gap-6 mt-12 pt-8 border-t border-accent-400"
            >
              <div className="text-center lg:text-left">
                <div className="text-3xl font-playfair font-bold text-accent-300">50K+</div>
                <div className="text-accent-200 font-helvetica">Students</div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-3xl font-playfair font-bold text-accent-300">₦2B+</div>
                <div className="text-accent-200 font-helvetica">Revenue Generated</div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-3xl font-playfair font-bold text-accent-300">5K+</div>
                <div className="text-accent-200 font-helvetica">Success Stories</div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column - Hero Image/Video */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="relative"
          >
            <div className="relative bg-accent-300 rounded-2xl overflow-hidden shadow-2xl">
              {/* Placeholder for hero video/image */}
              <div className="aspect-video bg-gradient-to-br from-secondary to-secondary-700 flex items-center justify-center">
                <div className="text-center text-white">
                  <PlayIcon className="h-16 w-16 mx-auto mb-4 opacity-80" />
                  <div className="font-montserrat font-semibold text-lg">
                    Kenny Nwokoye Introduction
                  </div>
                  <div className="text-sm opacity-75">
                    Watch the full story (3:24)
                  </div>
                </div>
              </div>
              
              {/* Floating elements */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute -top-4 -right-4 bg-secondary text-white p-4 rounded-xl shadow-lg"
              >
                <div className="font-montserrat font-semibold">₦8,500</div>
                <div className="text-xs opacity-75">Starting Price</div>
              </motion.div>
              
              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute -bottom-4 -left-4 bg-accent-300 text-primary p-4 rounded-xl shadow-lg"
              >
                <div className="font-montserrat font-semibold">9 Courses</div>
                <div className="text-xs opacity-75">Available Now</div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg
          viewBox="0 0 1440 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-12"
        >
          <path
            d="M0 120L1440 120L1440 0C1440 0 1080 60 720 60C360 60 0 0 0 0L0 120Z"
            fill="#E8E9ED"
          />
        </svg>
      </div>
    </section>
  )
}