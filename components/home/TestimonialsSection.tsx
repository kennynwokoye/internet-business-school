'use client'

import { motion } from 'framer-motion'
import { StarIcon, QuoteIcon } from '@heroicons/react/24/solid'

const testimonials = [
  {
    id: 1,
    name: "Sarah Okafor",
    role: "E-commerce Entrepreneur",
    business: "Fashion Forward NG",
    image: "/api/placeholder/100/100",
    quote: "Kenny's Digital Marketing Mastery course completely transformed my fashion business. In just 3 months, I went from ₦50k monthly revenue to over ₦800k. The strategies are practical and work!",
    revenue: "₦800k/month",
    timeframe: "3 months",
    course: "Digital Marketing Mastery",
    rating: 5,
    featured: true
  },
  {
    id: 2,
    name: "Michael Adebayo", 
    role: "Affiliate Marketer",
    business: "Digital Income Stream",
    image: "/api/placeholder/100/100",
    quote: "The Affiliate Marketing Blueprint opened my eyes to income opportunities I never knew existed. I'm now earning consistent ₦300k monthly in commissions.",
    revenue: "₦300k/month",
    timeframe: "4 months",
    course: "Affiliate Marketing Blueprint",
    rating: 5
  },
  {
    id: 3,
    name: "Jennifer Okwu",
    role: "Content Creator",
    business: "JennyCreates",
    image: "/api/placeholder/100/100",
    quote: "Before Kenny's course, I struggled to monetize my content. Now I have multiple income streams and work with top brands. The personal branding strategies are game-changing!",
    revenue: "₦450k/month",
    timeframe: "2 months",
    course: "Content Creation & Personal Branding",
    rating: 5
  },
  {
    id: 4,
    name: "David Okonkwo",
    role: "E-commerce Store Owner",
    business: "TechHub Nigeria",
    image: "/api/placeholder/100/100",
    quote: "Kenny's E-commerce Empire Builder course showed me how to scale systematically. My store now processes over 200 orders daily with automated systems.",
    revenue: "₦1.2M/month",
    timeframe: "6 months",
    course: "E-commerce Empire Builder",
    rating: 5
  },
  {
    id: 5,
    name: "Grace Nnadi",
    role: "Social Media Manager",
    business: "Social Growth Agency",
    image: "/api/placeholder/100/100",
    quote: "The Social Media Empire course didn't just teach me tactics - it taught me strategy. I now run a successful agency with 15+ clients and growing rapidly.",
    revenue: "₦650k/month",
    timeframe: "5 months",
    course: "Social Media Empire",
    rating: 5
  },
  {
    id: 6,
    name: "Emmanuel Taiwo",
    role: "Email Marketer",
    business: "ConvertCraft",
    image: "/api/placeholder/100/100",
    quote: "Kenny's email marketing strategies helped me build automated systems that convert. My email campaigns now generate 40% of my total revenue consistently.",
    revenue: "₦280k/month",
    timeframe: "3 months",
    course: "Email Marketing Automation",
    rating: 5
  }
]

const stats = [
  {
    number: "50,000+",
    label: "Students Transformed",
    icon: "👥"
  },
  {
    number: "₦2.8B+",
    label: "Revenue Generated",
    icon: "💰"
  },
  {
    number: "98%",
    label: "Success Rate",
    icon: "📈"
  },
  {
    number: "4.9/5",
    label: "Average Rating",
    icon: "⭐"
  }
]

export function TestimonialsSection() {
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
    <section className="py-20 bg-primary">
      <div className="container-max section-padding">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="section-title text-white mb-6">
            Real Students,
            <br />
            <span className="text-accent-300">Real Results</span>
          </h2>
          <p className="text-xl text-accent-200 font-helvetica leading-relaxed max-w-3xl mx-auto">
            Don't just take our word for it. See how Kenny's students are transforming 
            their businesses and building profitable online empires.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-16"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className="text-center bg-gradient-to-br from-accent-400 to-accent-500 rounded-xl p-6"
            >
              <div className="text-4xl mb-2">{stat.icon}</div>
              <div className="text-3xl font-playfair font-bold text-primary mb-2">
                {stat.number}
              </div>
              <div className="text-primary font-montserrat font-semibold">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Featured Testimonial */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
          className="mb-16"
        >
          <div className="bg-gradient-to-br from-accent-300 to-accent-400 rounded-2xl p-8 lg:p-12 relative overflow-hidden">
            <div className="absolute top-8 left-8 text-6xl text-primary opacity-20">
              <QuoteIcon className="h-16 w-16" />
            </div>
            
            <div className="relative grid lg:grid-cols-3 gap-8 items-center">
              <div className="lg:col-span-2">
                <div className="flex items-center mb-4">
                  {[...Array(testimonials[0].rating)].map((_, i) => (
                    <StarIcon key={i} className="h-5 w-5 text-secondary" />
                  ))}
                </div>
                
                <blockquote className="text-2xl font-playfair text-primary leading-relaxed mb-6">
                  "{testimonials[0].quote}"
                </blockquote>
                
                <div className="flex items-center gap-6">
                  <div className="bg-secondary text-white px-4 py-2 rounded-full font-montserrat font-bold">
                    {testimonials[0].revenue}
                  </div>
                  <div className="text-primary font-montserrat">
                    in {testimonials[0].timeframe}
                  </div>
                </div>
              </div>
              
              <div className="text-center lg:text-right">
                <div className="w-24 h-24 bg-gradient-to-br from-primary to-secondary rounded-full mx-auto lg:ml-auto lg:mr-0 mb-4 flex items-center justify-center">
                  <div className="w-20 h-20 bg-accent-300 rounded-full flex items-center justify-center text-primary font-bold text-lg">
                    SO
                  </div>
                </div>
                <div className="font-playfair font-bold text-xl text-primary mb-1">
                  {testimonials[0].name}
                </div>
                <div className="text-primary font-montserrat font-semibold mb-1">
                  {testimonials[0].role}
                </div>
                <div className="text-primary opacity-75 text-sm">
                  {testimonials[0].business}
                </div>
                <div className="text-secondary font-montserrat font-semibold text-sm mt-2">
                  {testimonials[0].course}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Testimonials Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {testimonials.slice(1).map((testimonial) => (
            <motion.div
              key={testimonial.id}
              variants={itemVariants}
              className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <div className="flex items-center mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <StarIcon key={i} className="h-4 w-4 text-secondary" />
                ))}
              </div>
              
              <blockquote className="text-gray-700 font-helvetica leading-relaxed mb-6">
                "{testimonial.quote}"
              </blockquote>
              
              <div className="flex items-center justify-between mb-4">
                <div className="bg-secondary text-white px-3 py-1 rounded-full text-sm font-montserrat font-bold">
                  {testimonial.revenue}
                </div>
                <div className="text-gray-500 text-sm font-montserrat">
                  in {testimonial.timeframe}
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-white font-bold text-sm">
                  {testimonial.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <div className="font-playfair font-bold text-primary">
                    {testimonial.name}
                  </div>
                  <div className="text-gray-600 text-sm font-montserrat">
                    {testimonial.role}
                  </div>
                  <div className="text-secondary text-xs font-montserrat font-semibold">
                    {testimonial.course}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Trust Indicators */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          viewport={{ once: true }}
          className="text-center mt-16 pt-16 border-t border-accent-400"
        >
          <h3 className="text-2xl font-playfair font-bold text-white mb-8">
            Join Thousands of Successful Entrepreneurs
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 opacity-60">
            <div className="text-center">
              <div className="text-accent-300 font-montserrat font-bold text-lg">Lagos</div>
              <div className="text-accent-200 text-sm">12,450 Students</div>
            </div>
            <div className="text-center">
              <div className="text-accent-300 font-montserrat font-bold text-lg">Abuja</div>
              <div className="text-accent-200 text-sm">8,920 Students</div>
            </div>
            <div className="text-center">
              <div className="text-accent-300 font-montserrat font-bold text-lg">Port Harcourt</div>
              <div className="text-accent-200 text-sm">6,780 Students</div>
            </div>
            <div className="text-center">
              <div className="text-accent-300 font-montserrat font-bold text-lg">Diaspora</div>
              <div className="text-accent-200 text-sm">22,100 Students</div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}