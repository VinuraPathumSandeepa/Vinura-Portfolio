export type ContactMessage = {
  name: string
  email: string
  subject: string
  message: string
  captcha?: string
}

const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim() ?? ''
export const localContactMock = import.meta.env.DEV && accessKey === 'local-qa-mock'
export const contactFormConfigured = localContactMock || Boolean(accessKey && accessKey !== 'local-qa-mock')

export async function deliverContactMessage(data: ContactMessage, signal: AbortSignal) {
  if (!contactFormConfigured) throw new Error('Contact form is not configured')

  // The mock exists only in the local Vite development server and never sends an email.
  if (localContactMock) {
    if (data.email === 'qa-fail@example.test') throw new Error('Local QA failure')
    return
  }

  const response = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: accessKey,
      name: data.name,
      email: data.email,
      replyto: data.email,
      subject: data.subject,
      message: data.message,
      botcheck: false,
      ...(data.captcha ? { 'h-captcha-response': data.captcha } : {}),
    }),
    signal,
  })
  const result: unknown = await response.json()
  if (!response.ok || typeof result !== 'object' || result === null || !('success' in result) || result.success !== true) {
    throw new Error('Web3Forms did not confirm delivery')
  }
}
