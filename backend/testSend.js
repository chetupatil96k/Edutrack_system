require('dotenv').config();
const nodemailer = require('nodemailer');

async function testSend() {
  const transporter = nodemailer.createTransport({
    host: "smtp.sendgrid.net",
    port: 587,
    auth: { user: "apikey", pass: process.env.SENDGRID_API_KEY }
  });

  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: "prabhakar.pawar11679@gmail.com",
      subject: "SendGrid Test",
      text: "Hello from SendGrid!"
    });
    console.log("Email sent:", info.messageId);
  } catch (err) {
    console.error("Failed:", err.message);
  }
}

testSend();
