'use client'

import { useState } from 'react'
import { Award, Calendar, Filter, MapPin } from 'lucide-react'
import { cn } from '@/lib/utils'
import { projectCategories, projects } from '@/components/projects/projects-data'

/**
 * Client island for the interactive parts of the Projects page: category
 * filtering and per-project expansion. Project data is imported from the
 * server-safe projects-data module.
 */
export function ProjectsExplorer() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [expandedProject, setExpandedProject] = useState<number | null>(null)

  const filteredProjects = selectedCategory === 'all'
    ? projects
    : projects.filter((project) => project.category === selectedCategory)

  return (
    <>
      {/* Filter Section */}
      <section className="py-12 bg-white border-b border-gray-200">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center mb-6">
            <Filter className="h-5 w-5 text-gray-500 mr-2" />
            <span className="text-gray-700 font-medium">Filter by Category:</span>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {projectCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                aria-pressed={selectedCategory === category.id}
                className={cn(
                  'flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-200',
                  selectedCategory === category.id
                    ? 'bg-accent text-white shadow-[0_0_20px_rgba(255,107,71,0.4)]'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300 hover:border-accent/50'
                )}
              >
                <span>{category.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Projects Grid */}
      <section className="py-20 relative">
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-6xl mx-auto">
            <div className="space-y-8">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className="glass-card bg-gradient-to-br from-white to-gray-50 rounded-2xl overflow-hidden hover:shadow-[0_0_40px_rgba(255,107,71,0.2)] transition-all duration-300 border border-gray-200/50"
                >
                  <div className="p-8 md:p-12">
                    <div className="flex flex-col md:flex-row md:items-start md:space-x-8">
                      {/* Project Header */}
                      <div className="md:w-1/3 mb-6 md:mb-0">
                        <div className="flex items-center space-x-2 text-accent font-semibold mb-3">
                          <MapPin className="h-4 w-4" />
                          <span>{project.location}</span>
                        </div>
                        <h3 className="text-heading text-2xl font-bold text-gray-900 mb-3">{project.title}</h3>
                        <p className="text-body text-lg text-gray-700 font-medium mb-4">{project.client}</p>

                        <div className="space-y-2 mb-4">
                          <div className="flex items-center text-gray-500">
                            <Calendar className="h-4 w-4 mr-2" />
                            <span className="text-sm">{project.duration}</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {project.technologies.slice(0, 3).map((tech) => (
                            <span key={tech} className="px-3 py-1 bg-accent/10 text-accent rounded-full text-xs border border-accent/20">
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Project Details */}
                      <div className="md:w-2/3">
                        <div className="mb-6">
                          <h4 className="text-heading text-lg font-semibold text-gray-900 mb-2">Challenge</h4>
                          <p className="text-body text-gray-600">{project.challenge}</p>
                        </div>

                        <div className="mb-6">
                          <h4 className="text-heading text-lg font-semibold text-gray-900 mb-2">Solution</h4>
                          <p className="text-body text-gray-600">{project.solution}</p>
                        </div>

                        <div className="mb-6">
                          <h4 className="text-heading text-lg font-semibold text-gray-900 mb-3">Key Results</h4>
                          <div className="grid md:grid-cols-2 gap-3">
                            {(expandedProject === project.id ? project.results : project.results.slice(0, 2)).map((result) => (
                              <div key={result} className="flex items-start space-x-2">
                                <Award className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                                <span className="text-gray-700">{result}</span>
                              </div>
                            ))}
                          </div>
                          {project.results.length > 2 && (
                            <button
                              onClick={() => setExpandedProject(expandedProject === project.id ? null : project.id)}
                              aria-expanded={expandedProject === project.id}
                              className="text-accent font-semibold text-sm mt-3 hover:text-accent-600 transition-colors"
                            >
                              {expandedProject === project.id ? 'Show Less' : `Show ${project.results.length - 2} More Results`}
                            </button>
                          )}
                        </div>

                        {expandedProject === project.id && (
                          <div className="border-t border-gray-200 pt-6">
                            <h4 className="text-heading text-lg font-semibold text-gray-900 mb-3">Implementation Process</h4>
                            <ol className="space-y-2">
                              {project.process.map((step, idx) => (
                                <li key={step} className="flex items-start space-x-3">
                                  <span className="w-6 h-6 bg-accent text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                                    {idx + 1}
                                  </span>
                                  <span className="text-body text-gray-700">{step}</span>
                                </li>
                              ))}
                            </ol>

                            <div className="mt-6">
                              <h4 className="text-heading text-lg font-semibold text-gray-900 mb-3">Technologies Used</h4>
                              <div className="flex flex-wrap gap-2">
                                {project.technologies.map((tech) => (
                                  <span key={tech} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm border border-gray-200">
                                    {tech}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          {filteredProjects.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No projects found in this category.</p>
            </div>
          )}
        </div>
      </div>
      </section>
    </>
  )
}
