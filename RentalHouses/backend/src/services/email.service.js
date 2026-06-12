import nodemailer from 'nodemailer'

const createTransporter = () => {
  if (process.env.NODE_ENV === 'production') {
    return nodemailer.createTransport({
      service: 'SendGrid',
      auth: { user: 'apikey', pass: process.env.SENDGRID_API_KEY },
    })
  }
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email', port: 587,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  })
}

export const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const t = createTransporter()
    const info = await t.sendMail({
      from: `"${process.env.EMAIL_FROM_NAME||'Nyumba'}" <${process.env.EMAIL_FROM}>`,
      to, subject, html, text,
    })
    if (process.env.NODE_ENV === 'development') console.log('📧 Email sent:', info.messageId)
    return info
  } catch (err) {
    console.error('Email send failed:', err.message)
  }
}

export const emailTemplates = {
  welcome: (name) => ({
    subject: 'Welcome to Nyumba! 🏠',
    html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:40px 24px"><h1 style="color:#3B82F6">Welcome to Nyumba, ${name}!</h1><p style="color:#4B5563">Your account has been created. Start searching for your perfect home today.</p><a href="${process.env.FRONTEND_URL}" style="display:inline-block;margin-top:24px;padding:12px 28px;background:#3B82F6;color:#fff;border-radius:8px;text-decoration:none;font-weight:600">Browse Properties</a><p style="margin-top:32px;color:#9CA3AF;font-size:13px">Never pay money before viewing a property in person.</p></div>`,
  }),
  passwordReset: (name, resetUrl) => ({
    subject: 'Reset your Nyumba password',
    html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:40px 24px"><h2 style="color:#1F2937">Password Reset</h2><p style="color:#4B5563">Hi ${name}, click below to reset your password. Expires in 1 hour.</p><a href="${resetUrl}" style="display:inline-block;margin:24px 0;padding:12px 28px;background:#3B82F6;color:#fff;border-radius:8px;text-decoration:none;font-weight:600">Reset Password</a></div>`,
  }),
  listingApproved: (name, propertyTitle) => ({
    subject: `Your listing "${propertyTitle}" is now live!`,
    html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:40px 24px"><h2 style="color:#10B981">Listing Approved ✓</h2><p style="color:#4B5563">Hi ${name}, your property "<strong>${propertyTitle}</strong>" is now visible to tenants.</p></div>`,
  }),
  agentVerified: (name) => ({
    subject: 'You are now a Verified Agent on Nyumba! 🎉',
    html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:40px 24px"><h2 style="color:#10B981">Verification Approved ✓</h2><p style="color:#4B5563">Congratulations ${name}! You are now a verified agent.</p></div>`,
  }),
}
