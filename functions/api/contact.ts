interface Env {
  /** Cloudflare API token with "Email Sending: Edit" permission. Set via
   *  `npx wrangler pages secret put CF_EMAIL_API_TOKEN --project-name=<project>`. */
  CF_EMAIL_API_TOKEN: string;
  /** Cloudflare account ID. Set as a plain (non-secret) Pages environment variable. */
  CF_ACCOUNT_ID: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const formData = await request.formData();
  const redirectBase = new URL(request.url);

  // Honeypot — bots fill every field, real users never see this one.
  if (formData.get('bot-field')) {
    return Response.redirect(new URL('/kontakt/success', redirectBase), 303);
  }

  const name = formData.get('name')?.toString().trim() ?? '';
  const email = formData.get('email')?.toString().trim() ?? '';
  const phone = formData.get('phone')?.toString().trim() ?? '';
  const message = formData.get('message')?.toString().trim() ?? '';

  if (!name || !email || !message || !isValidEmail(email)) {
    return Response.redirect(new URL('/kontakt?error=1', redirectBase), 303);
  }

  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/email/sending/send`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.CF_EMAIL_API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: 'info@reklaamipaigaldus.ee',
          from: { address: 'kontaktivorm@reklaamipaigaldus.ee', name: 'Reklaamipaigaldus kontaktivorm' },
          reply_to: email,
          subject: `Uus sõnum kontaktivormist — ${name}`,
          text: `Nimi: ${name}\nE-post: ${email}\nTelefon: ${phone || '-'}\n\nSõnum:\n${message}`,
          html: `
            <p><strong>Nimi:</strong> ${escapeHtml(name)}</p>
            <p><strong>E-post:</strong> ${escapeHtml(email)}</p>
            <p><strong>Telefon:</strong> ${escapeHtml(phone || '-')}</p>
            <p><strong>Sõnum:</strong></p>
            <p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>
          `,
        }),
      },
    );

    if (!response.ok) {
      const body = await response.text();
      console.error('Contact form email failed:', response.status, body);
      return Response.redirect(new URL('/kontakt?error=1', redirectBase), 303);
    }
  } catch (error) {
    console.error('Contact form email failed:', error);
    return Response.redirect(new URL('/kontakt?error=1', redirectBase), 303);
  }

  return Response.redirect(new URL('/kontakt/success', redirectBase), 303);
};
