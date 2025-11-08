require('dotenv').config();
const nodemailer = require("nodemailer");


// Create transporter using SendGrid SMTP
const transporter = nodemailer.createTransport({
  host: "smtp.sendgrid.net",
  port: 587,
  auth: {
    user: "apikey", // literal string
    pass: process.env.SENDGRID_API_KEY, // from .env
  },
});

// Define sendEmail function
const sendEmail = async (to, username, password) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM, // verified sender in SendGrid
    to,
    subject: "EduTrack Login Credentials",
    html: `
      <h3>Welcome to EduTrack!</h3>
      <p>Your account has been created successfully.</p>
      <p><b>Username:</b> ${username}</p>
      <p><b>Password:</b> ${password}</p>
      <p>Please login and change your password immediately.</p>
      <br><small>EduTrack AI System</small>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${to}: ${info.messageId}`);
    
    
  } catch (err) {
    console.error("Email sending failed:", err.message);
    throw new Error("Email sending failed");
  }
};

module.exports = sendEmail;
