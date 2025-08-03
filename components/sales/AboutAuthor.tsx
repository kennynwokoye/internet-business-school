'use client';

import { useState } from 'react';
import { Award, BookOpen, Users, TrendingUp, Play, ExternalLink, Quote } from 'lucide-react';

interface Achievement {
  icon: string;
  title: string;
  description: string;
  year?: string;
}

interface AboutAuthorProps {
  name: string;
  title: string;
  bio: string;
  image?: string;
  achievements: Achievement[];
  credentials: string[];
  stats: {
    studentsHelped: number;
    revenueGenerated: string;
    yearsExperience: number;
    coursesCreated: number;
  };
  mediaFeatures: {
    title: string;
    outlet: string;
    link?: string;
  }[];
  testimonialAboutAuthor?: {
    quote: string;
    author: string;
    role: string;
  };
}

export default function AboutAuthor({
  name,
  title,
  bio,
  image,
  achievements,
  credentials,
  stats,
  mediaFeatures,
  testimonialAboutAuthor
}: AboutAuthorProps) {
  const [showFullBio, setShowFullBio] = useState(false);
  const [activeTab, setActiveTab] = useState('story');

  const tabs = [
    { id: 'story', label: 'My Story', icon: BookOpen },
    { id: 'achievements', label: 'Achievements', icon: Award },
    { id: 'media', label: 'Media', icon: ExternalLink }
  ];

  return (
    <section className="py-16 bg-gradient-to-br from-[#1a252c] to-[#182228]">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          
          {/* Section Header */}
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-[#E8E9ED] mb-4">
              Meet Your Mentor
            </h2>
            <p className="text-xl text-[#E8E9ED]/80">
              Learn from someone who's walked the path and achieved extraordinary results
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-start">
            
            {/* Left Column - Image and Stats */}
            <div className="space-y-8">
              
              {/* Author Image */}
              <div className="relative">
                <div className="aspect-square bg-gradient-to-br from-[#AA7B58]/20 to-[#182228]/50 rounded-2xl overflow-hidden border border-[#AA7B58]/30">
                  {image ? (
                    <img
                      src={image}
                      alt={name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="w-32 h-32 bg-[#AA7B58] rounded-full flex items-center justify-center">
                        <span className="text-4xl font-bold text-[#182228]">
                          {name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Floating Achievement Badge */}
                <div className="absolute -bottom-4 -right-4 bg-[#AA7B58] text-[#182228] p-4 rounded-xl shadow-xl">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{stats.yearsExperience}+</div>
                    <div className="text-xs font-semibold">Years Experience</div>
                  </div>
                </div>
              </div>

              {/* Key Stats Grid */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  {
                    icon: <Users className="w-6 h-6" />,
                    value: stats.studentsHelped.toLocaleString() + '+',
                    label: 'Students Helped'
                  },
                  {
                    icon: <TrendingUp className="w-6 h-6" />,
                    value: stats.revenueGenerated,
                    label: 'Revenue Generated'
                  },
                  {
                    icon: <BookOpen className="w-6 h-6" />,
                    value: stats.coursesCreated + '+',
                    label: 'Courses Created'
                  },
                  {
                    icon: <Award className="w-6 h-6" />,
                    value: '98%',
                    label: 'Success Rate'
                  }
                ].map((stat, index) => (
                  <div key={index} className="bg-[#182228]/50 border border-[#AA7B58]/20 rounded-xl p-4 text-center">
                    <div className="text-[#AA7B58] mb-2 flex justify-center">
                      {stat.icon}
                    </div>
                    <div className="text-xl font-bold text-[#E8E9ED] mb-1">
                      {stat.value}
                    </div>
                    <div className="text-xs text-[#E8E9ED]/70">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Testimonial About Author */}
              {testimonialAboutAuthor && (
                <div className="bg-gradient-to-br from-[#AA7B58]/10 to-[#182228]/50 border border-[#AA7B58]/30 rounded-xl p-6">
                  <Quote className="w-8 h-8 text-[#AA7B58] mb-4" />
                  <blockquote className="text-[#E8E9ED] mb-4 leading-relaxed">
                    "{testimonialAboutAuthor.quote}"
                  </blockquote>
                  <div className="text-right">
                    <div className="font-bold text-[#E8E9ED]">
                      {testimonialAboutAuthor.author}
                    </div>
                    <div className="text-[#E8E9ED]/70 text-sm">
                      {testimonialAboutAuthor.role}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Content */}
            <div className="space-y-8">
              
              {/* Author Header */}
              <div>
                <h3 className="text-3xl md:text-4xl font-bold text-[#E8E9ED] mb-2">
                  {name}
                </h3>
                <p className="text-xl text-[#AA7B58] font-semibold mb-4">
                  {title}
                </p>
                
                {/* Credentials */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {credentials.map((credential, index) => (
                    <span
                      key={index}
                      className="bg-[#AA7B58]/20 text-[#E8E9ED] px-3 py-1 rounded-full text-sm border border-[#AA7B58]/30"
                    >
                      {credential}
                    </span>
                  ))}
                </div>
              </div>

              {/* Tab Navigation */}
              <div className="border-b border-[#AA7B58]/20">
                <div className="flex space-x-8">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center space-x-2 pb-4 transition-colors ${
                          activeTab === tab.id
                            ? 'text-[#AA7B58] border-b-2 border-[#AA7B58]'
                            : 'text-[#E8E9ED]/70 hover:text-[#E8E9ED]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="font-semibold">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tab Content */}
              <div className="min-h-96">
                
                {/* Story Tab */}
                {activeTab === 'story' && (
                  <div className="space-y-6">
                    <div className="prose prose-invert max-w-none">
                      <p className="text-[#E8E9ED]/90 leading-relaxed text-lg">
                        {showFullBio ? bio : bio.substring(0, 300) + (bio.length > 300 ? '...' : '')}
                      </p>
                      {bio.length > 300 && (
                        <button
                          onClick={() => setShowFullBio(!showFullBio)}
                          className="text-[#AA7B58] hover:text-[#AA7B58]/80 font-semibold"
                        >
                          {showFullBio ? 'Show Less' : 'Read More'}
                        </button>
                      )}
                    </div>
                    
                    {/* Key Milestones */}
                    <div className="space-y-4">
                      <h4 className="text-xl font-bold text-[#E8E9ED]">Key Milestones</h4>
                      <div className="space-y-3">
                        {[
                          { year: '2018', milestone: 'Started first business with ₦50,000' },
                          { year: '2020', milestone: 'Reached ₦1M in annual revenue' },
                          { year: '2022', milestone: 'Helped 10,000+ students succeed' },
                          { year: '2024', milestone: 'Generated ₦2.8B+ for students' }
                        ].map((item, index) => (
                          <div key={index} className="flex items-center space-x-4">
                            <div className="bg-[#AA7B58] text-[#182228] w-16 h-8 rounded-full flex items-center justify-center text-sm font-bold">
                              {item.year}
                            </div>
                            <div className="text-[#E8E9ED]/90">
                              {item.milestone}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Achievements Tab */}
                {activeTab === 'achievements' && (
                  <div className="space-y-6">
                    <div className="grid gap-4">
                      {achievements.map((achievement, index) => (
                        <div key={index} className="bg-[#182228]/50 border border-[#AA7B58]/20 rounded-xl p-6 hover:border-[#AA7B58]/40 transition-colors">
                          <div className="flex items-start space-x-4">
                            <div className="text-3xl">{achievement.icon}</div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-2">
                                <h4 className="text-lg font-bold text-[#E8E9ED]">
                                  {achievement.title}
                                </h4>
                                {achievement.year && (
                                  <span className="text-[#AA7B58] text-sm font-semibold">
                                    {achievement.year}
                                  </span>
                                )}
                              </div>
                              <p className="text-[#E8E9ED]/80">
                                {achievement.description}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Media Tab */}
                {activeTab === 'media' && (
                  <div className="space-y-6">
                    <h4 className="text-xl font-bold text-[#E8E9ED]">Featured In</h4>
                    <div className="grid gap-4">
                      {mediaFeatures.map((feature, index) => (
                        <div key={index} className="bg-[#182228]/50 border border-[#AA7B58]/20 rounded-xl p-6 hover:border-[#AA7B58]/40 transition-colors">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="text-lg font-semibold text-[#E8E9ED] mb-1">
                                {feature.title}
                              </h4>
                              <p className="text-[#AA7B58] font-semibold">
                                {feature.outlet}
                              </p>
                            </div>
                            {feature.link && (
                              <a
                                href={feature.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#AA7B58] hover:text-[#AA7B58]/80"
                              >
                                <ExternalLink className="w-5 h-5" />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* CTA Section */}
              <div className="bg-gradient-to-r from-[#AA7B58]/20 to-transparent border border-[#AA7B58]/30 rounded-xl p-6">
                <h4 className="text-xl font-bold text-[#E8E9ED] mb-2">
                  Ready to Learn from a Proven Expert?
                </h4>
                <p className="text-[#E8E9ED]/80 mb-4">
                  Join {stats.studentsHelped.toLocaleString()}+ students who have transformed their businesses with my proven methods.
                </p>
                <button className="bg-[#AA7B58] hover:bg-[#AA7B58]/90 text-[#182228] font-bold px-6 py-3 rounded-lg transition-all duration-300 transform hover:scale-105">
                  Start Learning Today
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}