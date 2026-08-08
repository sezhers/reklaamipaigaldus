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
    await env.EMAIL.send({
      to: 'info@reklaamipaigaldus.ee',
      from: { email: 'kontaktivorm@reklaamipaigaldus.ee', name: 'Reklaamipaigaldus kontaktivorm' },
      replyTo: email,
      subject: `Uus sõnum kontaktivormist — ${name}`,
      text: `Nimi: ${name}\nE-post: ${email}\nTelefon: ${phone || '-'}\n\nSõnum:\n${message}`,
      html: `
        <p><strong>Nimi:</strong> ${escapeHtml(name)}</p>
        <p><strong>E-post:</strong> ${escapeHtml(email)}</p>
        <p><strong>Telefon:</strong> ${escapeHtml(phone || '-')}</p>
        <p><strong>Sõnum:</strong></p>
        <p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>
      `,
    });
  } catch (error) {
    console.error('Contact form email failed:', error);
    return Response.redirect(new URL('/kontakt?error=1', redirectBase), 303);
  }

  return Response.redirect(new URL('/kontakt/success', redirectBase), 303);
};
