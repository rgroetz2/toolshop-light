import nodemailer from 'nodemailer';

export function buildServiceEmail(request, { from, to }) {
  return {
    from,
    to,
    replyTo: { name: request.name, address: request.email },
    messageId: `<${request.id}@toolshop-light.local>`,
    subject: 'Neue Rückgabe- oder Garantieanfrage',
    text: [
      `Name: ${request.name}`,
      `E-Mail: ${request.email}`,
      `Bestellnummer: ${request.orderNumber || 'nicht angegeben'}`,
      `Eingegangen: ${request.submittedAt}`,
      '',
      request.message,
    ].join('\n'),
  };
}

export function createServiceMailer(env = process.env) {
  const { GMAIL_USER: user, GMAIL_APP_PASSWORD: pass, SERVICE_EMAIL: to } = env;
  if (!user || !pass || !to) {
    return async () => {
      throw new Error('Service email is not configured: set GMAIL_USER, GMAIL_APP_PASSWORD and SERVICE_EMAIL.');
    };
  }

  const transport = nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  return (request) => transport.sendMail(buildServiceEmail(request, { from: user, to }));
}
