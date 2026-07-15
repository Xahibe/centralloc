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

/**
 * Envoie une notification à l'équipe CentralLoc pour chaque nouveau lead.
 * L'agence n'est pas notifiée directement ; CentralLoc se charge de la recontacter.
 */
export async function sendLeadNotificationToCentralLoc(data: {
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
  const centralLocEmail = process.env.CENTRALLOC_EMAIL || "contact@centraloc.com";
  
  if (process.env.ENABLE_EMAILS !== "true") {
    console.log(`Email non envoyé (ENABLE_EMAILS != true) : lead ${data.leadCode}`);
    return false;
  }

  const mailOptions = {
    from: `"CentralLoc" <${process.env.SMTP_USER}>`,
    to: centralLocEmail,
    subject: `Nouveau lead - ${data.leadCode} - ${data.propertyTitle}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #FF385C;">Nouveau lead reçu</h2>
        <table style="width: 100%; border-collapse: collapse;">
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Code lead</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${data.leadCode}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Client</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${data.clientName}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Email client</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${data.clientEmail}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Téléphone client</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${data.clientPhone || 'Non renseigné'}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Dates souhaitées</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${data.desiredDates || 'Non renseigné'}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Message</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${data.message || 'Aucun message'}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Bien concerné</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${data.propertyTitle}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Agence</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${data.agencyName} (${data.agencyEmail})</td></tr>
        </table>
        <p style="margin-top: 16px; color: #666;">ID du bien : ${data.propertyId}</p>
        <p style="color: #666;">Contactez l'agence pour transmettre ce lead.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Email envoyé à ${centralLocEmail} pour le lead ${data.leadCode}`);
    return true;
  } catch (error) {
    console.error("Erreur envoi email :", error);
    return false;
  }
}