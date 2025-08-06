const nodemailer = require('nodemailer');

const enviarEmail = async (to, subject, html) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail', // O usa otro servicio como 'hotmail', 'outlook', etc.
    auth: {
      user: process.env.EMAIL_USER,      // tu correo (ej: ejemplo@gmail.com)
      pass: process.env.EMAIL_PASS   // App password si usas Gmail
    }
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to,
    subject,
    html
  };

  await transporter.sendMail(mailOptions);
};

module.exports = enviarEmail;
