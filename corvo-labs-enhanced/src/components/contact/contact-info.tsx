import { Clock, Mail, MapPin, Phone } from 'lucide-react'

const contactInfo = [
  {
    icon: Mail,
    title: 'Email',
    content: 'info@corvolabs.com',
    description: "Send us an inquiry and we'll respond within 24 hours",
  },
  {
    icon: Phone,
    title: 'Phone',
    content: '510-703-5290',
    description: 'Monday - Friday, 9AM - 6PM EST',
  },
  {
    icon: MapPin,
    title: 'Office',
    content: 'San Francisco, CA',
    description: 'Serving healthcare organizations nationwide',
  },
]

const officeHours = [
  { day: 'Monday - Friday', hours: '9:00 AM - 6:00 PM EST' },
  { day: 'Saturday', hours: '10:00 AM - 2:00 PM EST' },
  { day: 'Sunday', hours: 'Closed' },
  { day: 'Emergency Support', hours: '24/7 for existing clients' },
]

/**
 * Static contact details and office hours — fully server-rendered.
 */
export function ContactInfo() {
  return (
    <div className="lg:col-span-1">
      <h2 className="text-heading text-2xl font-bold text-gray-900 mb-8">Get in Touch</h2>

      <div className="space-y-6 mb-8">
        {contactInfo.map(({ icon: Icon, title, content, description }) => (
          <div key={title} className="flex items-start space-x-4">
            <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center flex-shrink-0">
              <Icon className="h-6 w-6 text-accent" />
            </div>
            <div>
              <h3 className="font-semibold text-black">{title}</h3>
              <p className="text-accent font-medium">{content}</p>
              <p className="text-gray-600 text-sm">{description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h3 className="font-bold text-black mb-4 flex items-center">
          <Clock className="h-5 w-5 mr-2 text-accent" />
          Office Hours
        </h3>
        <div className="space-y-2">
          {officeHours.map((schedule) => (
            <div key={schedule.day} className="flex justify-between text-sm">
              <span className="text-gray-600">{schedule.day}</span>
              <span className="text-black font-medium">{schedule.hours}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 p-4 bg-accent/10 rounded-lg">
        <p className="text-sm text-accent font-medium text-center">
          24/7 emergency support available for existing clients
        </p>
      </div>
    </div>
  )
}
