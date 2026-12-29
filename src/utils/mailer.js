const { Resend } = require('resend');

let resend = null;

if (process.env.RESEND_API_KEY) {
  resend = new Resend(process.env.RESEND_API_KEY);
}

async function sendEmail(to, subject, text) {
  try {
    if (!resend) {
      console.log(`Email skipped (no RESEND_API_KEY configured): to=${to} subject=${subject}`);
      return;
    }

    await resend.emails.send({
      from: process.env.EMAIL_FROM || 'no-reply@clinic.com',
      to,
      subject,
      text
    });
  } catch (err) {
    console.error('Email could not be sent:', err.message);
  }
}

module.exports = { sendEmail };
