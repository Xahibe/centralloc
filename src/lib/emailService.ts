import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

export async function sendLeadEmails(data: {
  leadCode: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  desiredDates?: string;
  message?: string;
  propertyTitle: string;
  propertyId: string;
  agencyName: string;
  agencyEmail: string;
}) {
  const centralLocEmail = process.env.CENTRALLOC_EMAIL || "servicecentraloc@gmail.com";

  // 1) Email à CentralLoc
  try {
    const info = await transporter.sendMail({
      from: `"CentralLoc" <${process.env.SMTP_USER}>`,
      to: centralLocEmail,
      subject: `Nouveau lead - ${data.leadCode} - ${data.propertyTitle}`,
      html: `<div style="font-family:sans-serif"><h2>Nouveau lead</h2><p>Lead : ${data.leadCode}</p><p>Client : ${data.clientName}</p><p>Email : ${data.clientEmail}</p><p>Bien : ${data.propertyTitle}</p></div>`,
    });
    console.log("✅ Email CentralLoc envoyé, ID:", info.messageId);
  } catch (error) {
    console.error("❌ ÉCHEC envoi CentralLoc :", error);
  }

  // 2) Email de confirmation au client
  try {
    const info = await transporter.sendMail({
      from: `"CentralLoc" <${process.env.SMTP_USER}>`,
      to: data.clientEmail,
      subject: `Votre demande pour ${data.propertyTitle} – ${data.leadCode}`,
      html: `<div style="font-family:sans-serif"><h2>Demande reçue</h2><p>Bonjour ${data.clientName},</p><p>Nous avons bien enregistré votre demande pour <strong>${data.propertyTitle}</strong>.</p><p>Réf : ${data.leadCode}</p></div>`,
    });
    console.log("✅ Email client envoyé, ID:", info.messageId);
  } catch (error) {
    console.error("❌ ÉCHEC envoi client :", error);
  }
}