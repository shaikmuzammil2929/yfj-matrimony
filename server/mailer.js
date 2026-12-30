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
  // Align From address with authenticated Gmail user to pass SPF/DKIM and avoid Spam folder
  const fromEmail = smtpUser.includes('@gmail.com')
    ? smtpUser
    : (process.env.SMTP_FROM_EMAIL || smtpUser).trim();
  const replyTo = (process.env.SMTP_FROM_EMAIL || smtpUser).trim();

  try {
    const info = await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      replyTo,
      to,
      subject,
      text: text || html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
      html,
      headers: {
        'X-Auto-Response-Suppress': 'All',
      },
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
  const subject = `YFJ Matrimony - Your ${purpose} Code`;
  const text = [
    `Hello ${displayName},`,
    '',
    `Your YFJ Matrimony ${purpose} code is: ${otp}`,
    '',
    'This verification code is valid for 10 minutes. Please do not share it with anyone.',
    '',
    'Regards,',
    'YFJ Matrimony Team',
  ].join('\n');

  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; max-width: 520px; margin: 0 auto; background: #ffffff; padding: 24px; border: 1px solid #f2d5e0; border-radius: 12px; color: #2d1120;">
      <div style="border-bottom: 2px solid #b8004c; padding-bottom: 12px; margin-bottom: 18px;">
        <h2 style="margin: 0; color: #5e0027; font-size: 20px;">YFJ Matrimony</h2>
        <p style="margin: 4px 0 0; color: #7a1c42; font-size: 12px;">Your Family. | Your Future. | Our Priority.</p>
      </div>
      <p style="margin: 0 0 12px; font-size: 15px;">Hello <strong>${displayName}</strong>,</p>
      <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.5; color: #3d2230;">
        Please use the verification code below to complete your <strong>${purpose}</strong> on YFJ Matrimony. This code expires in 10 minutes.
      </p>
      <div style="background: #fff5f8; border: 1px solid #e9b8ca; border-radius: 10px; padding: 16px; text-align: center; margin: 18px 0;">
        <span style="font-size: 26px; font-weight: bold; letter-spacing: 6px; color: #b8004c;">${otp}</span>
      </div>
      <p style="margin: 0; font-size: 12px; color: #6b4b5a;">
        If you did not request this code, you can safely ignore this email.
      </p>
      <p style="margin: 18px 0 0; font-size: 12px; color: #6b4b5a;">
        Warm regards,<br />YFJ Matrimony Support Team
      </p>
    </div>
  `;
  return sendMail({ to, subject, text, html, template: 'otp' });
}

export async function sendResetPasswordEmail(to, name, resetUrl) {
  const displayName = name || 'Member';
  const subject = 'YFJ Matrimony - Password Reset Request';
  const text = [
    `Hello ${displayName},`,
    '',
    'We received a request to reset your YFJ Matrimony account password.',
    `Reset your password using this link (valid for 30 minutes): ${resetUrl}`,
    '',
    'If you did not request this change, please ignore this email.',
    '',
    'Warm regards,',
    'YFJ Matrimony Support Team',
  ].join('\n');

  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; max-width: 520px; margin: 0 auto; background: #ffffff; padding: 24px; border: 1px solid #f2d5e0; border-radius: 12px; color: #2d1120;">
      <div style="border-bottom: 2px solid #b8004c; padding-bottom: 12px; margin-bottom: 18px;">
        <h2 style="margin: 0; color: #5e0027; font-size: 20px;">YFJ Matrimony</h2>
        <p style="margin: 4px 0 0; color: #7a1c42; font-size: 12px;">Your Family. | Your Future. | Our Priority.</p>
      </div>
      <p style="margin: 0 0 12px; font-size: 15px;">Hello <strong>${displayName}</strong>,</p>
      <p style="margin: 0 0 18px; font-size: 14px; line-height: 1.5; color: #3d2230;">
        We received a request to reset your password. Click the button below to choose a new password. This link expires in 30 minutes and can be used once.
      </p>
      <div style="text-align: center; margin: 22px 0;">
        <a href="${resetUrl}" style="display: inline-block; background-color: #b8004c; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: bold; padding: 12px 26px; border-radius: 24px;">
          Reset Your Password
        </a>
      </div>
      <p style="margin: 0; font-size: 12px; color: #6b4b5a;">
        If you did not request a password reset, no action is needed.
      </p>
      <p style="margin: 18px 0 0; font-size: 12px; color: #6b4b5a;">
        Warm regards,<br />YFJ Matrimony Support Team
      </p>
    </div>
  `;
  return sendMail({ to, subject, text, html, template: 'forgot_password' });
}

export async function sendWelcomeEmail(to, name, memberId) {
  const subject = 'Welcome to YFJ Matrimony';
  const text = `Welcome ${name}! Your YFJ Matrimony account is ready. Your Member ID is ${memberId}.`;
  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; max-width: 520px; margin: 0 auto; background: #ffffff; padding: 24px; border: 1px solid #f2d5e0; border-radius: 12px; color: #2d1120;">
      <h2 style="margin: 0 0 10px; color: #5e0027;">Welcome to YFJ Matrimony, ${name}!</h2>
      <p style="color: #3d2230; font-size: 14px; line-height: 1.5;">
        Your YFJ Matrimony account is ready. Your Member ID is <strong style="color: #b8004c;">${memberId}</strong>.
      </p>
    </div>
  `;
  return sendMail({ to, subject, text, html, template: 'welcome' });
}
