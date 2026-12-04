import { Calendar, Mail, MapPin } from 'lucide-react'
import { CAL_COM_URL } from './cal'

const contactInfo = [
    {
        icon: Mail,
        title: 'Email',
        content: 'info@corvolabs.com',
        description: 'Sends straight to my inbox — I read and reply to every message.',
    },
    {
        icon: Calendar,
        title: 'Book a call',
        content: '30-minute intro call',
        description: 'Pick a time that works — no form required.',
        href: CAL_COM_URL,
    },
    {
        icon: MapPin,
        title: 'Based in',
        content: 'San Francisco, CA',
        description: 'Working with teams wherever they are.',
    },
]

/**
 * Static contact details — fully server-rendered. Copy states what is
 * actually true: Jake personally reads and answers the inbox.
 */
export function ContactInfo() {
    return (
        <div className="lg:col-span-1">
            <h2 className="text-heading text-2xl font-bold text-gray-900 mb-8">
                Get in touch
            </h2>

            <div className="space-y-6 mb-8">
                {contactInfo.map(({ icon: Icon, title, content, description, href }) => (
                    <div key={title} className="flex items-start space-x-4">
                        <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center flex-shrink-0">
                            <Icon className="h-6 w-6 text-accent" aria-hidden="true" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-black">{title}</h3>
                            {href ? (
                                <a
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-accent font-medium underline"
                                >
                                    {content}
                                </a>
                            ) : (
                                <p className="text-accent font-medium">{content}</p>
                            )}
                            <p className="text-gray-600 text-sm">{description}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-6 p-4 bg-accent/10 rounded-lg">
                <p className="text-sm text-accent font-medium text-center">
                    Every message gets a reply from Jake — no bots, no ticket queue.
                </p>
            </div>
        </div>
    )
}
