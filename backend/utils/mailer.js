import { Resend } from 'resend'
import dotenv from 'dotenv'

dotenv.config()

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM_EMAIL = 'Talkely <noreply@talkely.app>' 

export const sendEmailToVerify = async (email, username, OTP) => {
	const html = `
		<!DOCTYPE html>
		<html lang="en">
		<head>
		<meta charset="UTF-8">
		<meta name="viewport" content="width=device-width, initial-scale=1.0">
		<link rel="preconnect" href="https://fonts.googleapis.com">
		<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
		<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&display=swap" rel="stylesheet">
		<title>Welcome to Talkely</title>
		</head>
		<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: ##f1f7ed; color: #f1f7ed;">
			<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: ##f1f7ed;">
				<tr>
				<td align="center" style="padding: 40px 20px;">
					<table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width: 600px; background-color: #1a0a2e; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(249, 115, 22, 0.1);">
					<tr>
						<td style="background: linear-gradient(135deg, #f97316 0%, #f472b6 100%); padding: 50px 40px; text-align: center;">
						<h1 style="margin: 0; font-family: 'DM Serif Display', serif; font-size: 48px; color: #ffffff; font-weight: 400; letter-spacing: -1px;">
							Talkely
						</h1>
						</td>
					</tr>
					<tr>
						<td style="padding: 50px 40px;">
						<h3 style="margin: 0 0 20px 0; font-family: 'DM Serif Display', serif; font-size: 32px; color: #f1f7ed; font-weight: 400;">
							Hello <strong>${username}</strong>, Welcome to Talkely!
						</h3>
						<p style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #d1d5db;">
							We're thrilled to have you join our community. Talkely is your space to connect, communicate, and engage in meaningful conversations.
						</p>
						<p style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #d1d5db;">
							First, you need to verify your account!
						</p>
						<table width="100%" cellpadding="0" cellspacing="0" role="presentation">
						<tr>
							<td align="center" style="padding: 20px 0;">
							<div style="display: inline-block; padding: 14px 28px; font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #ffffff; background: #0f172a; border-radius: 12px; font-family: monospace;">
								${OTP}
							</div>
							</td>
						</tr>
						</table>
						<table cellpadding="0" cellspacing="0" border="0">
							<tr>
							<td align="center" style="border-radius: 12px; background: linear-gradient(135deg, #f97316 0%, #f472b6 100%);">
								<a href="${process.env.FRONTEND_URL}/verify-account" style="display: inline-block; padding: 16px 40px; font-size: 18px; color: #ffffff; text-decoration: none; font-weight: 600; letter-spacing: 0.5px;">
								Verify my account
								</a>
							</td>
							</tr>
						</table>
						</td>
					</tr>
					<tr>
						<td style="padding: 0 40px;">
						<div style="height: 1px; background: linear-gradient(90deg, transparent, rgba(249, 115, 22, 0.3), rgba(244, 114, 182, 0.3), transparent);"></div>
						</td>
					</tr>
					<tr>
						<td style="padding: 40px; text-align: center;">
						<p style="margin: 0; font-size: 12px; color: #6b7280;">
							© 2025 - ${new Date().getFullYear()} Talkely. All rights reserved.
						</p>
						</td>
					</tr>
					</table>
				</td>
				</tr>
			</table>
		</body>
		</html>
	`
	const { error } = await resend.emails.send({
		from: FROM_EMAIL,
		to: email,
		subject: 'Welcome to Talkely!',
		html
	})
	
	if (error) 
		console.error("Error sending verification email:", error)
}

export const sendForgotPasswordEmail = async (email, username, OTP) => {
	const html = `
		<!DOCTYPE html>
		<html lang="en">
		<head>
		<meta charset="UTF-8">
		<meta name="viewport" content="width=device-width, initial-scale=1.0">
		<link rel="preconnect" href="https://fonts.googleapis.com">
		<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
		<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&display=swap" rel="stylesheet">
		<title>Reseting Talkely Password</title>
		</head>
		<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: ##f1f7ed; color: #f1f7ed;">
			<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: ##f1f7ed;">
				<tr>
				<td align="center" style="padding: 40px 20px;">
					<table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width: 600px; background-color: #1a0a2e; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(249, 115, 22, 0.1);">
					<tr>
						<td style="background: linear-gradient(135deg, #f97316 0%, #f472b6 100%); padding: 50px 40px; text-align: center;">
						<h1 style="margin: 0; font-family: 'DM Serif Display', serif; font-size: 48px; color: #ffffff; font-weight: 400; letter-spacing: -1px;">
							Talkely
						</h1>
						</td>
					</tr>
					<tr>
						<td style="padding: 50px 40px;">
						<h3 style="margin: 0 0 20px 0; font-family: 'DM Serif Display', serif; font-size: 32px; color: #f1f7ed; font-weight: 400;">
							Hello <strong>${username}</strong> !
						</h3>
						<p style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #d1d5db;">
							It looks like you forgot your password for Talkely. Don't worry, it happens to the best of us!
						</p>
						<p style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #d1d5db;">
							Enter the following code in order to set a new password.
						</p>
						<table width="100%" cellpadding="0" cellspacing="0" role="presentation">
						<tr>
							<td align="center" style="padding: 20px 0;">
							<div style="display: inline-block; padding: 14px 28px; font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #ffffff; background: #0f172a; border-radius: 12px; font-family: monospace;">
								${OTP}
							</div>
							</td>
						</tr>
						</table>
						<p style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #d1d5db;">
							For your security, this code will expire in 5 minutes.
						</p>
						</td>
					</tr>
					<tr>
						<td style="padding: 0 40px;">
						<div style="height: 1px; background: linear-gradient(90deg, transparent, rgba(249, 115, 22, 0.3), rgba(244, 114, 182, 0.3), transparent);"></div>
						</td>
					</tr>
					<tr>
						<td style="padding: 40px; text-align: center;">
						<p style="margin: 0; font-size: 12px; color: #6b7280;">
							© 2025 - ${new Date().getFullYear()} Talkely. All rights reserved.
						</p>
						</td>
					</tr>
					</table>
				</td>
				</tr>
			</table>
		</body>
		</html>
	`
	const { error } = await resend.emails.send({
		from: FROM_EMAIL,
		to: email,
		subject: 'Reset your Talkely password',
		html
	})
	
	if (error) 
		console.error("Error sending forgot password email:", error)
}

export const sendOldChangingEmail = async (old_email, new_email, username) => {
	const html = `
		<!DOCTYPE html>
		<html lang="en">
		<head>
		<meta charset="UTF-8">
		<meta name="viewport" content="width=device-width, initial-scale=1.0">
		<link rel="preconnect" href="https://fonts.googleapis.com">
		<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
		<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&display=swap" rel="stylesheet">
		<title>Changing Talkely Email</title>
		</head>
		<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: ##f1f7ed; color: #f1f7ed;">
			<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: ##f1f7ed;">
				<tr>
				<td align="center" style="padding: 40px 20px;">
					<table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width: 600px; background-color: #1a0a2e; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(249, 115, 22, 0.1);">
					<tr>
						<td style="background: linear-gradient(135deg, #f97316 0%, #f472b6 100%); padding: 50px 40px; text-align: center;">
						<h1 style="margin: 0; font-family: 'DM Serif Display', serif; font-size: 48px; color: #ffffff; font-weight: 400; letter-spacing: -1px;">
							Talkely
						</h1>
						</td>
					</tr>
					<tr>
						<td style="padding: 50px 40px;">
							<h3 style="margin: 0 0 20px 0; font-family: 'DM Serif Display', serif; font-size: 32px; color: #f1f7ed; font-weight: 400;">
								Hello <strong>${username}</strong> !
							</h3>
							<p style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #d1d5db;">
								We wanted to let you know that the email address associated with your account has been changed.
							</p>
							<p style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #d1d5db;">
								<span style="font-weight: bold;">Previous email: </span> ${old_email} <br />
								<span style="font-weight: bold;">New email: </span> ${new_email} <br />
								<span style="font-weight: bold;">Date of change: </span> ${new Date().toLocaleString('en-US', {year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hour12:true}).replace(',', ' at')} <br />
							</p>
						</td>
					</tr>
					<tr>
						<td style="padding: 0 40px;">
						<div style="height: 1px; background: linear-gradient(90deg, transparent, rgba(249, 115, 22, 0.3), rgba(244, 114, 182, 0.3), transparent);"></div>
						</td>
					</tr>
					<tr>
						<td style="padding: 40px; text-align: center;">
						<p style="margin: 0; font-size: 12px; color: #6b7280;">
							© 2025 - ${new Date().getFullYear()} Talkely. All rights reserved.
						</p>
						</td>
					</tr>
					</table>
				</td>
				</tr>
			</table>
		</body>
		</html>
	`
	const { error } = await resend.emails.send({
		from: FROM_EMAIL,
		to: old_email,
		subject: 'Your account email has been changed',
		html
	})
	
	if (error) 
		console.error("Error sending old changing email:", error)
}

export const sendNewChangingEmail = async (old_email, new_email, username) => {
	const html = `
		<!DOCTYPE html>
		<html lang="en">
		<head>
		<meta charset="UTF-8">
		<meta name="viewport" content="width=device-width, initial-scale=1.0">
		<link rel="preconnect" href="https://fonts.googleapis.com">
		<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
		<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&display=swap" rel="stylesheet">
		<title>Changing Talkely Email</title>
		</head>
		<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: ##f1f7ed; color: #f1f7ed;">
			<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: ##f1f7ed;">
				<tr>
				<td align="center" style="padding: 40px 20px;">
					<table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width: 600px; background-color: #1a0a2e; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(249, 115, 22, 0.1);">
					<tr>
						<td style="background: linear-gradient(135deg, #f97316 0%, #f472b6 100%); padding: 50px 40px; text-align: center;">
						<h1 style="margin: 0; font-family: 'DM Serif Display', serif; font-size: 48px; color: #ffffff; font-weight: 400; letter-spacing: -1px;">
							Talkely
						</h1>
						</td>
					</tr>
					<tr>
						<td style="padding: 50px 40px;">
							<h3 style="margin: 0 0 20px 0; font-family: 'DM Serif Display', serif; font-size: 32px; color: #f1f7ed; font-weight: 400;">
								Hello <strong>${username}</strong> !
							</h3>
							<p style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #d1d5db;">
								Your account email has been successfully updated.
							</p>
							<p style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #d1d5db;">
								<span style="font-weight: bold;">Previous email: </span> ${old_email} <br />
								<span style="font-weight: bold;">New email: </span> ${new_email} <br />
								<span style="font-weight: bold;">Date of change: </span> ${new Date().toLocaleString('en-US', {year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hour12:true}).replace(',', ' at')} <br />
							</p>
						</td>
					</tr>
					<tr>
						<td style="padding: 0 40px;">
						<div style="height: 1px; background: linear-gradient(90deg, transparent, rgba(249, 115, 22, 0.3), rgba(244, 114, 182, 0.3), transparent);"></div>
						</td>
					</tr>
					<tr>
						<td style="padding: 40px; text-align: center;">
						<p style="margin: 0; font-size: 12px; color: #6b7280;">
							© 2025 - ${new Date().getFullYear()} Talkely. All rights reserved.
						</p>
						</td>
					</tr>
					</table>
				</td>
				</tr>
			</table>
		</body>
		</html>
	`
	const { error } = await resend.emails.send({
		from: FROM_EMAIL,
		to: new_email,
		subject: 'Welcome - Your email has been updated',
		html
	})
	if (error) 
		console.error("Error sending new changing email:", error)
}