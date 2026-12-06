import { Resend } from 'resend'

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

const FROM_EMAIL = process.env.EMAIL_FROM || 'Eloraa <noreply@eloraa.com>'

interface EmailOptions {
  to: string
  subject: string
  html: string
  text?: string
}

export async function sendEmail({ to, subject, html, text }: EmailOptions): Promise<boolean> {
  if (!resend) {
    console.warn('[Email] RESEND_API_KEY not configured. Skipping email send.', { to, subject })
    return false
  }

  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject,
      html,
      text,
    })
    return true
  } catch (error) {
    console.error('[Email] Failed to send email:', error)
    return false
  }
}

export async function sendPasswordResetEmail(email: string, resetUrl: string): Promise<boolean> {
  const brand = await import('./settings').then((m) => m.getBrandSettings())
  
  return sendEmail({
    to: email,
    subject: `Reset your ${brand.name} password`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #f6faf6; border-radius: 12px; padding: 32px;">
            <h1 style="color: #4d5b4d; margin: 0 0 16px; font-size: 24px;">${brand.name}</h1>
            <p style="color: #666; margin: 0 0 24px;">${brand.tagline}</p>
            <hr style="border: none; border-top: 1px solid #d9dfd9; margin: 24px 0;">
            <h2 style="color: #333; margin: 0 0 16px;">Reset Your Password</h2>
            <p style="margin: 0 0 16px;">You requested a password reset. Click the button below to create a new password:</p>
            <div style="text-align: center; margin: 32px 0;">
              <a href="${resetUrl}" style="background: #4d5b4d; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 500; display: inline-block;">Reset Password</a>
            </div>
            <p style="color: #666; font-size: 14px; margin: 0;">This link expires in 1 hour. If you didn't request this, please ignore this email.</p>
            <hr style="border: none; border-top: 1px solid #d9dfd9; margin: 24px 0;">
            <p style="color: #999; font-size: 12px; margin: 0;">© ${new Date().getFullYear()} ${brand.name}. All rights reserved.</p>
          </div>
        </body>
      </html>
    `,
    text: `Reset your ${brand.name} password. Visit: ${resetUrl}`,
  })
}

export async function sendOrderConfirmationEmail(
  email: string,
  orderNumber: string,
  total: number,
  paymentOption: string,
  amountDueNow: number,
  paymentInstructions: string
): Promise<boolean> {
  const brand = await import('./settings').then((m) => m.getBrandSettings())
  
  return sendEmail({
    to: email,
    subject: `Order Confirmed: ${orderNumber} | ${brand.name}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #f6faf6; border-radius: 12px; padding: 32px;">
            <h1 style="color: #4d5b4d; margin: 0 0 16px; font-size: 24px;">${brand.name}</h1>
            <p style="color: #666; margin: 0 0 24px;">${brand.tagline}</p>
            <hr style="border: none; border-top: 1px solid #d9dfd9; margin: 24px 0;">
            <h2 style="color: #333; margin: 0 0 16px;">Order Confirmed</h2>
            <p style="margin: 0 0 8px;">Thank you for your order!</p>
            <p style="margin: 0 0 24px;"><strong>Order Number:</strong> ${orderNumber}</p>
            <div style="background: white; border-radius: 8px; padding: 20px; margin: 24px 0;">
              <p style="margin: 0 0 8px;"><strong>Total:</strong> ৳${total.toLocaleString()}</p>
              <p style="margin: 0 0 8px;"><strong>Payment Option:</strong> ${paymentOption}</p>
              <p style="margin: 0;"><strong>Amount Due Now:</strong> ৳${amountDueNow.toLocaleString()}</p>
            </div>
            <div style="background: #fef8f8; border: 1px solid #f6e0e0; border-radius: 8px; padding: 20px; margin: 24px 0;">
              <h3 style="color: #9d4a4a; margin: 0 0 12px; font-size: 16px;">Payment Instructions</h3>
              <p style="margin: 0; white-space: pre-line;">${paymentInstructions}</p>
            </div>
            <p style="color: #666; font-size: 14px; margin: 0;">Track your order at: ${process.env.NEXT_PUBLIC_SITE_URL}/track/${orderNumber}</p>
            <hr style="border: none; border-top: 1px solid #d9dfd9; margin: 24px 0;">
            <p style="color: #999; font-size: 12px; margin: 0;">© ${new Date().getFullYear()} ${brand.name}. All rights reserved.</p>
          </div>
        </body>
      </html>
    `,
  })
}

export async function sendMessageReplyEmail(
  email: string,
  name: string,
  subject: string,
  replyBody: string
): Promise<boolean> {
  const brand = await import('./settings').then((m) => m.getBrandSettings())
  
  return sendEmail({
    to: email,
    subject: `Re: ${subject} | ${brand.name}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #f6faf6; border-radius: 12px; padding: 32px;">
            <h1 style="color: #4d5b4d; margin: 0 0 16px; font-size: 24px;">${brand.name}</h1>
            <p style="color: #666; margin: 0 0 24px;">${brand.tagline}</p>
            <hr style="border: none; border-top: 1px solid #d9dfd9; margin: 24px 0;">
            <h2 style="color: #333; margin: 0 0 16px;">We've replied to your message</h2>
            <p style="margin: 0 0 8px;">Hi ${name},</p>
            <p style="margin: 0 0 16px;">Our team has responded to your message "<strong>${subject}</strong>":</p>
            <div style="background: white; border-radius: 8px; padding: 20px; margin: 24px 0; border-left: 4px solid #4d5b4d;">
              <p style="margin: 0; white-space: pre-line;">${replyBody}</p>
            </div>
            <hr style="border: none; border-top: 1px solid #d9dfd9; margin: 24px 0;">
            <p style="color: #999; font-size: 12px; margin: 0;">© ${new Date().getFullYear()} ${brand.name}. All rights reserved.</p>
          </div>
        </body>
      </html>
    `,
  })
}