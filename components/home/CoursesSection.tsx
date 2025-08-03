'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRightIcon, PlayIcon, UserGroupIcon } from '@heroicons/react/24/solid'

interface CoursesProps {
  courses?: any[]
}

export function CoursesSection({ courses: coursesProp }: CoursesProps) {
  // Fallback courses data if none provided
  const defaultCourses = [
    {
      id: 1,
      title: "Digital Marketing Mastery",
      description: "Master the art of digital marketing from social media to paid advertising. Perfect for beginners looking to build a profitable online presence.",
      price: "₦8,500",
      originalPrice: "₦15,000",
      students: "12,450",
      image: "/api/placeholder/400/240",
      category: "Marketing",
      duration: "8 weeks",
      level: "Beginner",
      featured: true
    },
  {
    id: 2,
    title: "E-commerce Empire Builder",
    description: "Build and scale a profitable e-commerce business from scratch. Learn product research, supplier management, and conversion optimization.",
    price: "₦12,000",
    originalPrice: "₦25,000",
    students: "8,921",
    image: "/api/placeholder/400/240",
    category: "E-commerce",
    duration: "10 weeks",
    level: "Intermediate"
  },
  {
    id: 3,
    title: "Affiliate Marketing Blueprint",
    description: "Discover how to earn passive income through affiliate marketing. Learn high-converting strategies and commission optimization techniques.",
    price: "₦10,000",
    originalPrice: "₦20,000",
    students: "15,632",
    image: "/api/placeholder/400/240",
    category: "Affiliate",
    duration: "6 weeks",
    level: "Beginner"
  },
  {
    id: 4,
    title: "Content Creation & Personal Branding",
    description: "Build a powerful personal brand that attracts clients and opportunities. Master content creation across all major platforms.",
    price: "₦9,500",
    originalPrice: "₦18,000",
    students: "11,234",
    image: "/api/placeholder/400/240",
    category: "Branding",
    duration: "7 weeks",
    level: "Beginner"
  },
  {
    id: 5,
    title: "Social Media Empire",
    description: "Dominate social media platforms and monetize your following. Learn growth hacking, engagement strategies, and monetization methods.",
    price: "₦11,500",
    originalPrice: "₦22,000",
    students: "9,876",
    image: "/api/placeholder/400/240",
    category: "Social Media",
    duration: "9 weeks",
    level: "Intermediate"
  },
  {
    id: 6,
    title: "Email Marketing Automation",
    description: "Build automated email systems that convert subscribers into customers. Master list building and email sequence optimization.",
    price: "₦8,000",
    originalPrice: "₦16,000",
    students: "7,543",
    image: "/api/placeholder/400/240",
    category: "Email Marketing",
    duration: "5 weeks",
    level: "Beginner"
  }
  ]

  const courses = coursesProp && coursesProp.length > 0 ? coursesProp : defaultCourses
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6
      }
    }
  }

  return (
    <section className="py-20 bg-accent-300">
      <div className="container-max section-padding">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="section-title text-primary mb-6">
            Transform Your Business with
            <br />
            <span className="text-secondary">Proven Course Collection</span>
          </h2>
          <p className="text-xl text-gray-600 font-helvetica leading-relaxed max-w-3xl mx-auto">
            Join over 50,000 entrepreneurs who've transformed their businesses with Kenny's 
            battle-tested strategies. Each course is designed to deliver immediate results.
          </p>
        </motion.div>

        {/* Featured Course */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
          className="mb-16"
        >
          <div className="brand-gradient rounded-2xl p-8 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDUpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-20"></div>
            
            <div className="relative grid lg:grid-cols-2 gap-8 items-center">
              <div>
                <div className="inline-flex items-center bg-accent-300 bg-opacity-20 text-accent-200 px-4 py-2 rounded-full text-sm font-montserrat font-semibold mb-4">
                  <span className="w-2 h-2 bg-accent-300 rounded-full mr-2"></span>
                  MOST POPULAR
                </div>
                <h3 className="text-3xl font-playfair font-bold mb-4">
                  {courses[0].title}
                </h3>
                <p className="text-xl text-accent-200 leading-relaxed mb-6">
                  {courses[0].description}
                </p>
                <div className="flex items-center gap-6 mb-6">
                  <div className="flex items-center text-accent-200">
                    <UserGroupIcon className="h-5 w-5 mr-2" />
                    <span className="font-montserrat font-semibold">{courses[0].students} students</span>
                  </div>
                  <div className="flex items-center text-accent-200">
                    <PlayIcon className="h-5 w-5 mr-2" />
                    <span className="font-montserrat">{courses[0].duration}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-3xl font-playfair font-bold text-accent-300">
                    {courses[0].price}
                  </div>
                  <div className="text-accent-200 line-through">
                    {courses[0].originalPrice}
                  </div>
                </div>
              </div>
              
              <div className="relative">
                <div className="aspect-video bg-gradient-to-br from-accent-400 to-accent-500 rounded-xl flex items-center justify-center">
                  <PlayIcon className="h-16 w-16 text-white opacity-80" />
                </div>
                <Link
                  href={`/courses/${courses[0].id}`}
                  className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 hover:bg-opacity-20 transition-all duration-300 rounded-xl group"
                >
                  <div className="bg-white text-primary px-6 py-3 rounded-lg font-montserrat font-semibold opacity-0 group-hover:opacity-100 transform scale-95 group-hover:scale-100 transition-all duration-300">
                    Preview Course
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Course Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {courses.slice(1).map((course) => (
            <motion.div
              key={course.id}
              variants={itemVariants}
              className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden"
            >
              <div className="relative aspect-video bg-gradient-to-br from-primary to-secondary overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <PlayIcon className="h-12 w-12 text-accent-300 opacity-80" />
                </div>
                <div className="absolute top-4 left-4 bg-secondary text-white px-3 py-1 rounded-full text-sm font-montserrat font-semibold">
                  {course.category}
                </div>
                <div className="absolute top-4 right-4 bg-white bg-opacity-90 text-primary px-3 py-1 rounded-full text-sm font-montserrat font-semibold">
                  {course.level}
                </div>
              </div>
              
              <div className="p-6">
                <h3 className="text-xl font-playfair font-bold text-primary mb-3 group-hover:text-secondary transition-colors">
                  {course.title}
                </h3>
                <p className="text-gray-600 font-helvetica leading-relaxed mb-4">
                  {course.description}
                </p>
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center text-gray-500">
                    <UserGroupIcon className="h-4 w-4 mr-1" />
                    <span className="text-sm font-montserrat">{course.students}</span>
                  </div>
                  <div className="flex items-center text-gray-500">
                    <PlayIcon className="h-4 w-4 mr-1" />
                    <span className="text-sm font-montserrat">{course.duration}</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="text-2xl font-playfair font-bold text-secondary">
                      {course.price}
                    </div>
                    <div className="text-gray-400 line-through text-sm">
                      {course.originalPrice}
                    </div>
                  </div>
                  
                  <Link
                    href={`/courses/${course.id}`}
                    className="group bg-primary hover:bg-secondary text-white px-4 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 flex items-center"
                  >
                    <span className="font-montserrat font-semibold text-sm mr-2">Learn More</span>
                    <ArrowRightIcon className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          viewport={{ once: true }}
          className="text-center mt-16"
        >
          <Link
            href="/courses"
            className="group bg-secondary hover:bg-secondary-700 text-white font-montserrat font-bold px-8 py-4 rounded-lg transition-all duration-300 transform hover:scale-105 inline-flex items-center"
          >
            View All Courses
            <ArrowRightIcon className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}