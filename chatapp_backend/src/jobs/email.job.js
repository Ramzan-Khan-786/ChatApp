import transporter from '../config/mail.js';

export const sendOtp = async (email, otp) => {
  await transporter.sendMail({
    from: process.env.SMTP_USER,
    to: email,
    subject: 'Welcome to Chat Application',
    html: `
      <h2>Hello ${email}/h2>
      <p>Your verification code is ${otp}.</p>
    `,
  });

  return {
    success: true,
    message: `Otp sent successfully`,
  };
};
