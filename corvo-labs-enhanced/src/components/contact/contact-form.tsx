'use client'

import { useState } from 'react'
import { ArrowRight, AlertCircle, Send } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { ShimmerButton } from '@/components/magicui/shimmer-button'

const initialFormData = {
  // Step 1: Basic Information
  fullName: '',
  email: '',
  organization: '',
  jobTitle: '',
  phone: '',

  // Step 2: Project Details
  areaOfInterest: '',
  timeline: '',
  projectDescription: '',
  hearAboutUs: '',
}

/**
 * Client island for the contact form. The form flow (two steps, validation,
 * POST to /api/contact) is unchanged from the pre-rebuild page; entrance
 * animations are omitted here and return with the approved design.
 */
export function ContactForm() {
  const [formStep, setFormStep] = useState(1)
  const [formData, setFormData] = useState(initialFormData)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState<string | null>(null)

  const validateStep = (step: number) => {
    const newErrors: Record<string, string> = {}

    if (step === 1) {
      if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required'
      if (!formData.email.trim()) newErrors.email = 'Email is required'
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Valid email is required'
      if (!formData.organization.trim()) newErrors.organization = 'Organization is required'
      if (!formData.jobTitle.trim()) newErrors.jobTitle = 'Job title is required'
    }

    if (step === 2) {
      if (!formData.areaOfInterest) newErrors.areaOfInterest = 'Area of interest is required'
      if (!formData.timeline) newErrors.timeline = 'Timeline is required'
      if (!formData.projectDescription.trim()) newErrors.projectDescription = 'Project description is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNextStep = () => {
    if (validateStep(formStep)) {
      setFormStep(formStep + 1)
    }
  }

  const handlePrevStep = () => {
    setFormStep(formStep - 1)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Only allow submission if we're on step 2
    if (formStep !== 2) {
      return
    }

    if (!validateStep(formStep)) return

    setIsSubmitting(true)

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `Failed to send email: ${response.status} ${response.statusText}`)
      }

      setIsSubmitted(true)
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Failed to send email. Please try again or contact us directly at info@corvolabs.com')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  if (isSubmitted) {
    return (
      <section className="min-h-[calc(100vh-200px)] flex items-center justify-center bg-white py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <div className="w-24 h-24 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="h-12 w-12 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <path d="m9 11 3 3L22 4" />
              </svg>
            </div>

            <h1
              className="text-display text-4xl md:text-5xl xl:text-6xl text-gray-900 mb-4"
              style={{
                fontFamily: 'var(--font-cabinet-grotesk)',
                fontWeight: 900,
                lineHeight: 0.85,
                letterSpacing: '-0.02em',
              }}
            >
              Thank You!
            </h1>
            <p className="text-body text-xl md:text-2xl text-gray-600 mb-12 leading-relaxed">
              Your consultation request has been submitted successfully. Someone from our team will get back to you within 24 hours.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <a href="/projects" className="btn-organic px-8 py-3 text-lg inline-flex items-center justify-center">
                View Corvo Labs Projects
                <ArrowRight className="ml-2 h-4 w-4" />
              </a>

              <Link
                href="/"
                className="px-8 py-3 text-lg inline-flex items-center justify-center border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors duration-200"
              >
                Back to Home
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <div className="bg-white rounded-xl p-8 md:p-12 shadow-sm">
      {/* Progress Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-center gap-8 mb-4" aria-hidden="true">
          {[
            { step: 1, label: 'Basic Information' },
            { step: 2, label: 'Project Details' },
          ].map(({ step, label }) => (
            <div key={step} className="flex flex-col items-center">
              <div
                className={cn(
                  'w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors flex-shrink-0 mb-2',
                  formStep >= step ? 'bg-accent text-white' : 'bg-gray-200 text-gray-600'
                )}
              >
                {step}
              </div>
              <span
                className={cn(
                  'text-sm text-center',
                  formStep >= step ? 'text-accent font-medium' : 'text-gray-600'
                )}
              >
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        onKeyDown={(e) => {
          // Prevent Enter key from EVER submitting the form.
          // Form can only be submitted via explicit "Submit Request" button click.
          if (e.key === 'Enter') {
            e.preventDefault()
          }
        }}
      >
        {/* Step 1: Basic Information */}
        {formStep === 1 && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="contact-full-name" className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  id="contact-full-name"
                  name="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  className={cn(
                    'w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50',
                    errors.fullName && 'border-red-500'
                  )}
                  placeholder="John Doe"
                />
                {errors.fullName && (
                  <p className="text-red-500 text-sm mt-1 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-sm font-medium text-gray-700 mb-2">
                  Work Email *
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className={cn(
                    'w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50',
                    errors.email && 'border-red-500'
                  )}
                  placeholder="john@hospital.com"
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="contact-organization" className="block text-sm font-medium text-gray-700 mb-2">
                  Organization *
                </label>
                <input
                  id="contact-organization"
                  name="organization"
                  type="text"
                  value={formData.organization}
                  onChange={(e) => handleInputChange('organization', e.target.value)}
                  className={cn(
                    'w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50',
                    errors.organization && 'border-red-500'
                  )}
                  placeholder="General Hospital"
                />
                {errors.organization && (
                  <p className="text-red-500 text-sm mt-1 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.organization}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="contact-job-title" className="block text-sm font-medium text-gray-700 mb-2">
                  Job Title *
                </label>
                <input
                  id="contact-job-title"
                  name="jobTitle"
                  type="text"
                  value={formData.jobTitle}
                  onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                  className={cn(
                    'w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50',
                    errors.jobTitle && 'border-red-500'
                  )}
                  placeholder="CTO, Medical Director, etc."
                />
                {errors.jobTitle && (
                  <p className="text-red-500 text-sm mt-1 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.jobTitle}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="contact-phone" className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              <input
                id="contact-phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50"
                placeholder="+1 (555) 123-4567"
              />
            </div>
          </div>
        )}

        {/* Step 2: Project Details */}
        {formStep === 2 && (
          <div className="space-y-6">
            <div>
              <label htmlFor="contact-area-of-interest" className="block text-sm font-medium text-gray-700 mb-2">
                Area of Interest *
              </label>
              <select
                id="contact-area-of-interest"
                name="areaOfInterest"
                value={formData.areaOfInterest}
                onChange={(e) => handleInputChange('areaOfInterest', e.target.value)}
                className={cn(
                  'w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50',
                  errors.areaOfInterest && 'border-red-500'
                )}
              >
                <option value="">Select an option</option>
                <option value="strategy">AI Strategy Assessment</option>
                <option value="automation">Workflow Automation</option>
                <option value="implementation">Implementation Project</option>
                <option value="consulting">General Consulting</option>
                <option value="other">Other</option>
              </select>
              {errors.areaOfInterest && (
                <p className="text-red-500 text-sm mt-1 flex items-center">
                  <AlertCircle className="h-4 w-4 mr-1" />
                  {errors.areaOfInterest}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-timeline" className="block text-sm font-medium text-gray-700 mb-2">
                Project Timeline *
              </label>
              <select
                id="contact-timeline"
                name="timeline"
                value={formData.timeline}
                onChange={(e) => handleInputChange('timeline', e.target.value)}
                className={cn(
                  'w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50',
                  errors.timeline && 'border-red-500'
                )}
              >
                <option value="">Select timeline</option>
                <option value="immediate">Immediate (0-3 months)</option>
                <option value="short-term">Short-term (3-6 months)</option>
                <option value="planning">Planning stage (6+ months)</option>
                <option value="exploring">Just exploring options</option>
              </select>
              {errors.timeline && (
                <p className="text-red-500 text-sm mt-1 flex items-center">
                  <AlertCircle className="h-4 w-4 mr-1" />
                  {errors.timeline}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-project-description" className="block text-sm font-medium text-gray-700 mb-2">
                Project Description *
              </label>
              <textarea
                id="contact-project-description"
                name="projectDescription"
                value={formData.projectDescription}
                onChange={(e) => handleInputChange('projectDescription', e.target.value)}
                className={cn(
                  'w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50 h-32 resize-none',
                  errors.projectDescription && 'border-red-500'
                )}
                placeholder="Please describe your project, current challenges, and what you hope to achieve with AI..."
              />
              {errors.projectDescription && (
                <p className="text-red-500 text-sm mt-1 flex items-center">
                  <AlertCircle className="h-4 w-4 mr-1" />
                  {errors.projectDescription}
                </p>
              )}
              <p className="text-gray-500 text-sm mt-1">
                {formData.projectDescription.length}/500 characters
              </p>
            </div>

            <div>
              <label htmlFor="contact-hear-about-us" className="block text-sm font-medium text-gray-700 mb-2">
                How did you hear about us?
              </label>
              <select
                id="contact-hear-about-us"
                name="hearAboutUs"
                value={formData.hearAboutUs}
                onChange={(e) => handleInputChange('hearAboutUs', e.target.value)}
                className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50"
              >
                <option value="">Select an option</option>
                <option value="referral">Referral</option>
                <option value="search">Search Engine</option>
                <option value="linkedin">LinkedIn</option>
                <option value="conference">Conference/Event</option>
                <option value="blog">Blog/Article</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
        )}

        {/* Error Message */}
        {submitError && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-start space-x-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-red-800 font-semibold mb-1">Submission Error</h4>
                <p className="text-red-700 text-sm">{submitError}</p>
                <p className="text-red-600 text-xs mt-2">
                  You can also contact us directly at{' '}
                  <a href="mailto:info@corvolabs.com" className="underline font-medium">
                    info@corvolabs.com
                  </a>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Form Actions */}
        <div className="flex justify-between mt-8">
          <div>
            {formStep > 1 && (
              <button
                type="button"
                onClick={handlePrevStep}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors duration-200"
              >
                Previous
              </button>
            )}
          </div>

          <div className="flex space-x-4">
            {formStep < 2 ? (
              <ShimmerButton
                type="button"
                onClick={handleNextStep}
                className="px-8 py-3 rounded-lg font-semibold inline-flex items-center"
              >
                <span className="text-white font-semibold">Next</span>
                <ArrowRight className="ml-2 h-4 w-4" />
              </ShimmerButton>
            ) : (
              <ShimmerButton
                type="submit"
                disabled={isSubmitting}
                className="px-8 py-3 rounded-lg font-semibold inline-flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    <span className="text-white">Submitting...</span>
                  </>
                ) : (
                  <>
                    <span className="text-white font-semibold">Submit Request</span>
                    <Send className="ml-2 h-4 w-4" />
                  </>
                )}
              </ShimmerButton>
            )}
          </div>
        </div>
      </form>
    </div>
  )
}
