// src/lib/emailService.ts
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

export async function sendLeadEmail(data: {
  to: string;
  leadCode: string;
  clientName: string;
  propertyTitle: string;
  agencyName: string;
}) {
  if (process.env.ENABLE_EMAILS !== "true") {
    console.log(`Email non envoyé (ENABLE_EMAILS != true)`);
    return false;
  }
  const mailOptions = {
    from: `"CentralLoc" <${process.env.SMTP_USER}>`,
    to: data.to,
    subject: `Nouveau lead pour ${data.propertyTitle} - ${data.leadCode}`,
    html: `<div style="font-family:sans-serif"><h2>Nouveau lead reçu</h2><p><strong>Code :</strong> ${data.leadCode}</p><p><strong>Client :</strong> ${data.clientName}</p><p><strong>Bien :</strong> ${data.propertyTitle}</p></div>`,
  };
  try {
    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error("Erreur envoi email :", error);
    return false;
  }
}