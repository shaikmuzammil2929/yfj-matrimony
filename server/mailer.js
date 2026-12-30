import nodemailer from 'nodemailer';
import { db } from './db.js';

function createTransporter() {
  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(process.env.SMTP_PORT) || 465;
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASSWORD || '').replace(/\s+/g, '').trim();

  if (!user || !pass) {
    return null;
  }

  if (host === 'smtp.gmail.com') {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

function logEmail(to, subject, template, status, messageId = '', error = '') {
  try {
    db.prepare(`
      INSERT INTO email_logs (to_email, subject, template, status, message_id, error)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(to, subject, template, status, messageId, error);
  } catch (err) {
    console.error('Failed to write email_logs:', err.message);
  }
}

export async function sendMail({ to, subject, html, text, template = 'general' }) {
  const transporter = createTransporter();
  if (!transporter) {
    const errMsg = 'SMTP_USER or SMTP_PASSWORD is not configured';
    logEmail(to, subject, template, 'failed', '', errMsg);
    throw new Error(errMsg);
  }

  const smtpUser = (process.env.SMTP_USER || '').trim();
  const fromName = (process.env.SMTP_FROM_NAME || 'YFJ Matrimony').trim();
  // Keep From and Reply-To aligned with the authenticated Gmail account to avoid spam flags
  const isGmail = smtpUser.toLowerCase().includes('@gmail.com');
  const fromEmail = isGmail ? smtpUser : (process.env.SMTP_FROM_EMAIL || smtpUser).trim();
  const replyTo = isGmail ? smtpUser : (process.env.SMTP_FROM_EMAIL || smtpUser).trim();

  try {
    const info = await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      replyTo,
      to,
      subject,
      text: text || html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
      html,
    });
    logEmail(to, subject, template, 'sent', info.messageId || '');
    return { ok: true, messageId: info.messageId, accepted: info.accepted };
  } catch (err) {
    logEmail(to, subject, template, 'failed', '', err.message);
    throw err;
  }
}

export async function sendOtpEmail(to, name, otp, purpose = 'Verification') {
  const displayName = name || 'Member';
  const subject = `Your YFJ Matrimony ${purpose} Code: ${otp}`;
  const text = [
    `Hi ${displayName},`,
    '',
    `Your YFJ Matrimony ${purpose} code is ${otp}.`,
    'This code is valid for 10 minutes.',
    '',
    'If you did not request this, please ignore this email.',
    '',
    'Thanks,',
    'YFJ Matrimony',
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 16px; color: #222222; line-height: 1.6;">
      <p style="margin: 0 0 12px;">Hi ${displayName},</p>
      <p style="margin: 0 0 12px;">Your YFJ Matrimony ${purpose} code is:</p>
      <p style="margin: 0 0 16px; font-size: 24px; font-weight: bold; color: #8c0039;">${otp}</p>
      <p style="margin: 0 0 12px; font-size: 13px; color: #555555;">This code is valid for 10 minutes. If you did not request this, please ignore this email.</p>
      <p style="margin: 16px 0 0; font-size: 13px; color: #555555;">Thanks,<br />YFJ Matrimony</p>
    </div>
  `;
  return sendMail({ to, subject, text, html, template: 'otp' });
}

export async function sendResetPasswordEmail(to, name, resetUrl) {
  const displayName = name || 'Member';
  const subject = 'Reset your YFJ Matrimony password';
  const text = [
    `Hi ${displayName},`,
    '',
    'We received a request to reset your YFJ Matrimony password.',
    `Open this link to set a new password (valid for 30 minutes): ${resetUrl}`,
    '',
    'If you did not request this, please ignore this email.',
    '',
    'Thanks,',
    'YFJ Matrimony',
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 16px; color: #222222; line-height: 1.6;">
      <p style="margin: 0 0 12px;">Hi ${displayName},</p>
      <p style="margin: 0 0 12px;">We received a request to reset your YFJ Matrimony password.</p>
      <p style="margin: 0 0 16px;">
        <a href="${resetUrl}" style="color: #b8004c; font-weight: bold; text-decoration: underline;">Click here to reset your password</a>
      </p>
      <p style="margin: 0 0 12px; font-size: 13px; color: #555555;">This link expires in 30 minutes. If you did not request this, please ignore this email.</p>
      <p style="margin: 16px 0 0; font-size: 13px; color: #555555;">Thanks,<br />YFJ Matrimony</p>
    </div>
  `;
  return sendMail({ to, subject, text, html, template: 'forgot_password' });
}

export async function sendWelcomeEmail(to, name, memberId) {
  const subject = 'Welcome to YFJ Matrimony';
  const text = `Hi ${name}, welcome to YFJ Matrimony! Your Member ID is ${memberId}.`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 16px; color: #222222; line-height: 1.6;">
      <p style="margin: 0 0 12px;">Hi ${name},</p>
      <p style="margin: 0 0 12px;">Welcome to YFJ Matrimony! Your Member ID is <strong>${memberId}</strong>.</p>
      <p style="margin: 16px 0 0; font-size: 13px; color: #555555;">Thanks,<br />YFJ Matrimony</p>
    </div>
  `;
  return sendMail({ to, subject, text, html, template: 'welcome' });
}
