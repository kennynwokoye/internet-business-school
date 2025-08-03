'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { PlayIcon, CheckCircleIcon, ArrowRightIcon } from '@heroicons/react/24/solid'

const achievements = [
  {
    title: "50,000+ Students Transformed",
    description: "Helped entrepreneurs across Nigeria and the diaspora build profitable online businesses"
  },
  {
    title: "₦2.8B+ Student Revenue Generated",
    description: "Our students have collectively generated billions in revenue using Kenny's strategies"
  },
  {
    title: "98% Student Success Rate", 
    description: "Nearly every student who completes our courses achieves measurable business growth"
  },
  {
    title: "7+ Years Teaching Experience",
    description: "Refined and perfected business strategies through years of hands-on teaching"
  },
  {
    title: "Multiple 7-Figure Businesses",
    description: "Built and scaled multiple successful online ventures from scratch"
  },
  {
    title: "Featured Speaker & Mentor",
    description: "Keynote speaker at major business conferences across Africa"
  }
]

const timeline = [
  {
    year: "2017",
    title: "Started Digital Journey",
    description: "Began first online business while studying at university"
  },
  {
    year: "2019", 
    title: "First Million Naira",
    description: "Generated first million naira in online revenue through e-commerce"
  },
  {
    year: "2020",
    title: "Teaching Begins",
    description: "Started teaching digital marketing to help others succeed online"
  },
  {
    year: "2021",
    title: "Internet Business School",
    description: "Launched comprehensive online education platform"
  },
  {
    year: "2023",
    title: "50,000 Students",
    description: "Reached milestone of 50,000+ students transformed"
  },
  {
    year: "2024",
    title: "Global Expansion",
    description: "Expanding reach to entrepreneurs across Africa and beyond"
  }
]

export function AboutSection() {
  return (
    <section className="py-20 bg-white">
      <div className="container-max section-padding">
        {/* Main About Content */}
        <div className="grid lg:grid-cols-2 gap-16 items-center mb-20">
          {/* Left Column - Content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="section-title text-primary mb-6">
              Meet Kenny Nwokoye
              <br />
              <span className="text-secondary">Your Digital Business Mentor</span>
            </h2>
            
            <div className="space-y-6 text-gray-700 font-helvetica leading-relaxed">
              <p className="text-lg">
                From struggling university student to building multiple 7-figure online businesses, 
                Kenny Nwokoye's journey proves that with the right strategies and mindset, anyone 
                can achieve financial freedom through digital entrepreneurship.
              </p>
              
              <p>
                After generating his first million naira online in 2019, Kenny realized that the 
                strategies that worked for him could help thousands of other aspiring entrepreneurs. 
                That's when he founded Internet Business School - a mission to democratize business 
                education and create wealth for African entrepreneurs.
              </p>
              
              <p>
                Today, Kenny is recognized as one of Nigeria's leading digital business educators, 
                having helped over 50,000 students build profitable online businesses. His 
                no-nonsense, results-focused approach has generated over ₦2.8 billion in student 
                revenue.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 mt-8">
              <Link
                href="/about"
                className="group bg-secondary hover:bg-secondary-700 text-white font-montserrat font-semibold px-6 py-3 rounded-lg transition-all duration-300 transform hover:scale-105 flex items-center justify-center"
              >
                Full Story
                <ArrowRightIcon className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              
              <Link
                href="/courses"
                className="group border-2 border-secondary text-secondary hover:bg-secondary hover:text-white font-montserrat font-semibold px-6 py-3 rounded-lg transition-all duration-300 flex items-center justify-center"
              >
                <PlayIcon className="mr-2 h-5 w-5" />
                Watch Introduction
              </Link>
            </div>
          </motion.div>

          {/* Right Column - Image/Video */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="relative">
              {/* Main Image/Video Container */}
              <div className="aspect-[4/5] bg-gradient-to-br from-primary to-secondary rounded-2xl overflow-hidden shadow-2xl">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white">
                    <PlayIcon className="h-20 w-20 mx-auto mb-4 opacity-80" />
                    <div className="font-montserrat font-semibold text-xl">
                      Kenny's Story
                    </div>
                    <div className="text-sm opacity-75">
                      From Zero to Millions (8:42)
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Floating Stats */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute -top-6 -left-6 bg-white p-4 rounded-xl shadow-lg border border-accent-400"
              >
                <div className="text-2xl font-playfair font-bold text-secondary">50K+</div>
                <div className="text-sm text-gray-600 font-montserrat">Students</div>
              </motion.div>
              
              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute -bottom-6 -right-6 bg-secondary text-white p-4 rounded-xl shadow-lg"
              >
                <div className="text-2xl font-playfair font-bold">₦2.8B+</div>
                <div className="text-sm opacity-90 font-montserrat">Revenue</div>
              </motion.div>
              
              <motion.div
                animate={{ x: [0, 5, 0] }}
                transition={{ duration: 5, repeat: Infinity }}
                className="absolute top-1/2 -right-4 bg-accent-300 text-primary p-3 rounded-xl shadow-lg"
              >
                <div className="text-lg font-playfair font-bold">98%</div>
                <div className="text-xs font-montserrat">Success</div>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Achievements Grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="mb-20"
        >
          <h3 className="text-3xl font-playfair font-bold text-center text-primary mb-12">
            Proven Track Record of <span className="text-secondary">Success</span>
          </h3>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {achievements.map((achievement, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-accent-300 rounded-xl p-6 hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-start gap-3">
                  <CheckCircleIcon className="h-6 w-6 text-secondary flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-playfair font-bold text-primary mb-2">
                      {achievement.title}
                    </h4>
                    <p className="text-gray-700 font-helvetica text-sm leading-relaxed">
                      {achievement.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <h3 className="text-3xl font-playfair font-bold text-center text-primary mb-12">
            The Journey to <span className="text-secondary">Building an Empire</span>
          </h3>
          
          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-accent-400 hidden md:block"></div>
            
            <div className="space-y-8">
              {timeline.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="relative flex items-start gap-6"
                >
                  {/* Timeline Dot */}
                  <div className="hidden md:flex w-16 h-16 bg-secondary rounded-full items-center justify-center text-white font-bold flex-shrink-0">
                    {item.year}
                  </div>
                  
                  {/* Content */}
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-accent-400 flex-1">
                    <div className="md:hidden text-secondary font-bold text-lg mb-2">{item.year}</div>
                    <h4 className="font-playfair font-bold text-xl text-primary mb-2">
                      {item.title}
                    </h4>
                    <p className="text-gray-700 font-helvetica leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mt-20 bg-gradient-to-br from-primary to-secondary rounded-2xl p-12 text-white"
        >
          <h3 className="text-3xl font-playfair font-bold mb-4">
            Ready to Write Your Success Story?
          </h3>
          <p className="text-xl text-accent-200 font-helvetica leading-relaxed mb-8 max-w-2xl mx-auto">
            Join thousands of entrepreneurs who've transformed their lives with Kenny's 
            proven strategies. Your journey to financial freedom starts here.
          </p>
          
          <Link
            href="/courses"
            className="group bg-accent-300 hover:bg-white text-primary font-montserrat font-bold px-8 py-4 rounded-lg transition-all duration-300 transform hover:scale-105 inline-flex items-center"
          >
            Start Your Journey Today
            <ArrowRightIcon className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}