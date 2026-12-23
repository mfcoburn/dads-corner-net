// Emails contact form submissions through Resend (https://resend.com).
// Requires RESEND_API_KEY, CONTACT_TO_EMAIL and CONTACT_FROM_EMAIL; see README.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LIMITS = { first_name: 100, last_name: 100, email: 254, subject: 100, message: 5000 };

const reply = (status, body) => Response.json(body, { status });

export async function POST(request) {
  let form;
  try {
    form = await request.formData();
  } catch {
    return reply(400, { error: 'Invalid form data.' });
  }

  // Honeypot: people never see this field. Report success so bots don't retry.
  if (form.get('_gotcha')) return reply(200, { ok: true });

  const data = {};
  for (const [name, max] of Object.entries(LIMITS)) {
    const value = form.get(name);
    data[name] = typeof value === 'string' ? value.trim() : '';
    if (data[name].length > max) {
      return reply(400, { error: `Please shorten your ${name.replace('_', ' ')} (${max} characters at most).` });
    }
  }
  if (!data.first_name || !data.message || !EMAIL.test(data.email)) {
    return reply(400, { error: 'Please enter your first name, a valid email address and a message.' });
  }

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    console.error('Contact form: missing environment variables');
    return reply(503, { error: 'Sorry, this form is unavailable right now. Please try again later.' });
  }

  const name = `${data.first_name} ${data.last_name}`.trim();
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL,
        to: [CONTACT_TO_EMAIL],
        reply_to: data.email,
        subject: `Dad's Corner message from ${name}`.replace(/\s+/g, ' '),
        text: `Name: ${name}\nEmail: ${data.email}\nSubject: ${data.subject || '(none)'}\n\n${data.message}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Resend returned ${res.status}: ${await res.text()}`);
  } catch (err) {
    console.error('Contact form:', err.message);
    return reply(502, { error: 'Your message could not be sent. Please try again later.' });
  }
  return reply(200, { ok: true });
}
