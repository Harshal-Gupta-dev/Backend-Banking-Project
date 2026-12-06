const nodeMailer = require("nodemailer")

// const transporter = nodeMailer.createTransport({
//   service: "gmail",
//   auth: {
//     type: 'OAuth2',
//     user: process.env.EMAIL_USER,
//     clientId: process.env.CLIENT_ID,
//     clientSecret: process.env.CLIENT_SECRET,
//     refreshToken: process.env.REFRESH_TOKEN,
//   }
// })

// transporter.verify((error, success) => {
//   if (error) {
//     console.log(error)
//   }
//   else {
//     console.log("Transpoter is ready to send email")
//   }
// })


// const sendEmail = async (to, subject, text, html) => {
//   try {
//     const info = await transporter.sendMail({
//       from: `"backend ledger" <${process.env.EMAIL_USER}>`, // sender address
//       to, // list of receivers
//       subject, // Subject line
//       text, // plain text body
//       html, // html body
//     });

//     console.log('Message sent: %s', info.messageId);
//     console.log('Preview URL: %s', nodeMailer.getTestMessageUrl(info));
//   } catch (error) {
//     console.error('Error sending email:', error);
//   }
// };


// async function sendRegistrationEmail(userEmail, name) {
//   const subject = `Welcome to Backend Ledger`;
//   const text = `Hello ${name} Welcome to have you on board`;
//   const html = `<p> Hello ${name}</p>, <p> Welcome to have you on board</p>`;

//   await sendEmail(userEmail, subject, text, html)
// }

// module.exports = {
//   sendRegistrationEmail
// }