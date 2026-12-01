import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Github, Linkedin, Mail, MapPin, Send } from 'lucide-react'
import { profile } from '../data/profile'
import { enquiries } from '../data/site'
export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(120),
  email: z.string().trim().email('Enter a valid email address.').max(254),
  subject: z.string().trim().min(3, 'Add a subject of at least 3 characters.').max(160),
  type: z.enum(enquiries),
  message: z
    .string()
    .trim()
    .min(10, 'Write at least 10 characters.')
    .max(4000, 'Keep your message under 4,000 characters.'),
  website: z.string().max(0),
})
type Fields = z.infer<typeof contactSchema>
export function composeEmail(fields: Fields) {
  const body = fields.message + '\n\n' + fields.name + ' <' + fields.email + '>\n' + fields.type
  return (
    'mailto:' +
    profile.email +
    '?subject=' +
    encodeURIComponent(fields.subject) +
    '&body=' +
    encodeURIComponent(body)
  )
}
export default function Contact() {
  const [params] = useSearchParams(),
    [status, setStatus] = useState('')
  const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT?.trim()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Fields>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      type: enquiries.find((t) => t === params.get('type')) ?? 'General enquiry',
      website: '',
    },
  })
  const onSubmit = async (values: Fields) => {
    setStatus('')
    if (!endpoint) {
      window.location.href = composeEmail(values)
      setStatus(
        'Send the draft from your email app. You can also email ' + profile.email + ' directly.',
      )
      return
    }
    try {
      const url = new URL(endpoint)
      if (url.protocol !== 'https:') throw new Error()
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(values),
        signal: AbortSignal.timeout(15000),
      })
      if (!r.ok) throw new Error()
      setStatus('Your enquiry was accepted by the contact service.')
    } catch {
      setStatus(
        'The contact service could not confirm submission. Try again or email ' +
          profile.email +
          ' directly.',
      )
    }
  }
  return (
    <div className="wrap page contact-page">
      <span className="eyebrow">
        <i />
        Contact
      </span>
      <h1>Let’s build what’s next.</h1>
      <div className="contact-grid">
        <aside>
          <p className="lede">
            For engineering roles, product collaborations and creative enquiries.
          </p>
          <a href={'mailto:' + profile.email}>
            <Mail />
            {profile.email}
          </a>
          <p>
            <MapPin />
            {profile.location}
          </p>
          <a href={profile.github}>
            <Github />
            GitHub
          </a>
          <a href={profile.linkedin}>
            <Linkedin />
            LinkedIn
          </a>
        </aside>
        <form className="contact-form" noValidate onSubmit={handleSubmit(onSubmit)}>
          {(['name', 'email', 'subject', 'type', 'message'] as const).map((k) => (
            <div key={k} className={'field field-' + k}>
              <label htmlFor={'contact-' + k}>
                {
                  {
                    name: 'Name',
                    email: 'Email',
                    subject: 'Subject',
                    type: 'Enquiry type',
                    message: 'Message',
                  }[k]
                }
              </label>
              {k === 'type' ? (
                <select id="contact-type" {...register(k)}>
                  {enquiries.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              ) : k === 'message' ? (
                <textarea
                  id="contact-message"
                  rows={5}
                  aria-invalid={!!errors[k]}
                  aria-describedby={errors[k] ? 'err-' + k : undefined}
                  {...register(k)}
                />
              ) : (
                <input
                  id={'contact-' + k}
                  type={k === 'email' ? 'email' : 'text'}
                  autoComplete={k === 'name' || k === 'email' ? k : undefined}
                  aria-invalid={!!errors[k]}
                  aria-describedby={errors[k] ? 'err-' + k : undefined}
                  {...register(k)}
                />
              )}{' '}
              {errors[k] && (
                <small role="alert" id={'err-' + k}>
                  {errors[k]?.message}
                </small>
              )}
            </div>
          ))}
          <div className="honeypot" aria-hidden="true">
            <label>
              Website
              <input tabIndex={-1} autoComplete="off" {...register('website')} />
            </label>
          </div>
          <p>
            {endpoint
              ? 'Send your enquiry through the contact service.'
              : 'Opens a draft in your email app for you to review and send.'}
          </p>
          <button className="btn primary" disabled={isSubmitting}>
            <Send size={16} />
            {isSubmitting ? 'Preparing…' : endpoint ? 'Send enquiry' : 'Compose email'}
          </button>
          <div role="status">{status}</div>
        </form>
      </div>
    </div>
  )
}
