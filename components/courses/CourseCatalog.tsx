'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CourseCard } from './CourseCard'
import { 
  FunnelIcon, 
  MagnifyingGlassIcon,
  AdjustmentsHorizontalIcon 
} from '@heroicons/react/24/outline'

interface Course {
  id: number
  title: string
  description: string
  price: string
  original_price?: string
  duration: string
  level: 'Beginner' | 'Intermediate' | 'Advanced'
  student_count: number
  rating: number
  instructor: string
  category: string
  thumbnail_url?: string
  video_preview_url?: string
  is_featured?: boolean
  status: 'published' | 'draft' | 'archived'
  lessons_count: number
  certificate_eligible: boolean
}

interface CourseCatalogProps {
  courses: Course[]
  showFilters?: boolean
  showSearch?: boolean
  defaultCategory?: string
}

const categories = [
  'All Courses',
  'Digital Marketing',
  'E-commerce',
  'Affiliate Marketing',
  'Content Creation',
  'Social Media',
  'Email Marketing',
  'Personal Branding',
  'Sales & Conversion',
  'Business Strategy'
]

const levels = ['All Levels', 'Beginner', 'Intermediate', 'Advanced']
const sortOptions = [
  { label: 'Most Popular', value: 'popularity' },
  { label: 'Newest', value: 'newest' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Highest Rated', value: 'rating' }
]

export function CourseCatalog({ 
  courses, 
  showFilters = true, 
  showSearch = true,
  defaultCategory = 'All Courses'
}: CourseCatalogProps) {
  const [filteredCourses, setFilteredCourses] = useState<Course[]>(courses)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(defaultCategory)
  const [selectedLevel, setSelectedLevel] = useState('All Levels')
  const [sortBy, setSortBy] = useState('popularity')
  const [showMobileFilters, setShowMobileFilters] = useState(false)

  useEffect(() => {
    let filtered = [...courses]

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(course =>
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.category.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filter by category
    if (selectedCategory !== 'All Courses') {
      filtered = filtered.filter(course => course.category === selectedCategory)
    }

    // Filter by level
    if (selectedLevel !== 'All Levels') {
      filtered = filtered.filter(course => course.level === selectedLevel)
    }

    // Sort courses
    switch (sortBy) {
      case 'popularity':
        filtered.sort((a, b) => b.student_count - a.student_count)
        break
      case 'newest':
        filtered.sort((a, b) => b.id - a.id) // Assuming higher ID = newer
        break
      case 'price_asc':
        filtered.sort((a, b) => {
          const priceA = parseInt(a.price.replace(/[₦,]/g, ''))
          const priceB = parseInt(b.price.replace(/[₦,]/g, ''))
          return priceA - priceB
        })
        break
      case 'price_desc':
        filtered.sort((a, b) => {
          const priceA = parseInt(a.price.replace(/[₦,]/g, ''))
          const priceB = parseInt(b.price.replace(/[₦,]/g, ''))
          return priceB - priceA
        })
        break
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating)
        break
      default:
        break
    }

    setFilteredCourses(filtered)
  }, [courses, searchTerm, selectedCategory, selectedLevel, sortBy])

  const clearFilters = () => {
    setSearchTerm('')
    setSelectedCategory('All Courses')
    setSelectedLevel('All Levels')
    setSortBy('popularity')
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-playfair font-bold text-primary mb-2">
            Course Catalog
          </h1>
          <p className="text-lg text-gray-600 font-helvetica">
            {filteredCourses.length} course{filteredCourses.length !== 1 ? 's' : ''} available
          </p>
        </div>

        {/* Mobile Filter Toggle */}
        {showFilters && (
          <button
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="lg:hidden flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg font-montserrat font-semibold"
          >
            <AdjustmentsHorizontalIcon className="h-5 w-5" />
            Filters
          </button>
        )}
      </div>

      {/* Search Bar */}
      {showSearch && (
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search courses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-accent-400 rounded-lg font-montserrat focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>
      )}

      {/* Filters */}
      {showFilters && (
        <motion.div
          initial={false}
          animate={{ height: showMobileFilters ? 'auto' : { lg: 'auto', base: 0 } }}
          className="overflow-hidden lg:overflow-visible"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 lg:p-0 bg-accent-300 lg:bg-transparent rounded-lg lg:rounded-none">
            {/* Category Filter */}
            <div>
              <label className="block text-sm font-montserrat font-semibold text-primary mb-2">
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full p-2 border border-accent-400 rounded-lg font-montserrat focus:outline-none focus:ring-2 focus:ring-secondary"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Level Filter */}
            <div>
              <label className="block text-sm font-montserrat font-semibold text-primary mb-2">
                Level
              </label>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="w-full p-2 border border-accent-400 rounded-lg font-montserrat focus:outline-none focus:ring-2 focus:ring-secondary"
              >
                {levels.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Filter */}
            <div>
              <label className="block text-sm font-montserrat font-semibold text-primary mb-2">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full p-2 border border-accent-400 rounded-lg font-montserrat focus:outline-none focus:ring-2 focus:ring-secondary"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Clear Filters */}
            <div className="flex items-end">
              <button
                onClick={clearFilters}
                className="w-full bg-gray-100 hover:bg-gray-200 text-primary px-4 py-2 rounded-lg font-montserrat font-semibold transition-colors duration-200"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Active Filters */}
      {(selectedCategory !== 'All Courses' || selectedLevel !== 'All Levels' || searchTerm) && (
        <div className="flex flex-wrap gap-2">
          <span className="text-sm font-montserrat font-semibold text-gray-600">Active filters:</span>
          {searchTerm && (
            <span className="bg-secondary text-white px-3 py-1 rounded-full text-sm font-montserrat">
              Search: "{searchTerm}"
            </span>
          )}
          {selectedCategory !== 'All Courses' && (
            <span className="bg-secondary text-white px-3 py-1 rounded-full text-sm font-montserrat">
              {selectedCategory}
            </span>
          )}
          {selectedLevel !== 'All Levels' && (
            <span className="bg-secondary text-white px-3 py-1 rounded-full text-sm font-montserrat">
              {selectedLevel}
            </span>
          )}
        </div>
      )}

      {/* Course Grid */}
      <AnimatePresence mode="wait">
        {filteredCourses.length > 0 ? (
          <motion.div
            key="courses-grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {filteredCourses.map((course, index) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <CourseCard 
                  course={course} 
                  variant={course.is_featured ? 'featured' : 'default'} 
                />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="no-courses"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center py-16"
          >
            <div className="w-24 h-24 bg-accent-300 rounded-full flex items-center justify-center mx-auto mb-6">
              <FunnelIcon className="h-12 w-12 text-primary" />
            </div>
            <h3 className="text-2xl font-playfair font-bold text-primary mb-2">
              No courses found
            </h3>
            <p className="text-gray-600 font-helvetica mb-6 max-w-md mx-auto">
              Try adjusting your filters or search terms to find the perfect course for you.
            </p>
            <button
              onClick={clearFilters}
              className="bg-secondary hover:bg-secondary-700 text-white px-6 py-3 rounded-lg font-montserrat font-semibold transition-colors duration-300"
            >
              Clear All Filters
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Load More Button (if needed) */}
      {filteredCourses.length > 0 && filteredCourses.length % 9 === 0 && (
        <div className="text-center">
          <button className="bg-primary hover:bg-secondary text-white px-8 py-3 rounded-lg font-montserrat font-semibold transition-colors duration-300">
            Load More Courses
          </button>
        </div>
      )}
    </div>
  )
}