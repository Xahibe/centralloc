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

/**
 * Envoie un email à CentralLoc ET une confirmation au client.
 */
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
  const centralLocEmail = process.env.CENTRALLOC_EMAIL || "contact@centraloc.com";

  // 1) Email à CentralLoc
  try {
    await transporter.sendMail({
      from: `"CentralLoc" <${process.env.SMTP_USER}>`,
      to: centralLocEmail,
      subject: `Nouveau lead - ${data.leadCode} - ${data.propertyTitle}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #C2410C;">Nouveau lead reçu</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Code lead</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${data.leadCode}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Client</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${data.clientName}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Email client</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${data.clientEmail || 'Non renseigné'}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Téléphone client</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${data.clientPhone || 'Non renseigné'}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Dates souhaitées</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${data.desiredDates || 'Non renseigné'}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Message</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${data.message || 'Aucun message'}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Bien concerné</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${data.propertyTitle}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Agence</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${data.agencyName} (${data.agencyEmail})</td></tr>
          </table>
          <p style="margin-top: 16px; color: #666;">ID du bien : ${data.propertyId}</p>
        </div>
      `,
    });
    console.log(`✅ Email envoyé à ${centralLocEmail}`);
  } catch (error) {
    console.error("❌ Erreur email CentralLoc :", error);
  }

  // 2) Email de confirmation au client (enrichi)
  try {
    await transporter.sendMail({
      from: `"CentralLoc" <${process.env.SMTP_USER}>`,
      to: data.clientEmail,
      subject: `Votre demande pour ${data.propertyTitle} – ${data.leadCode}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #C2410C;">Demande bien reçue !</h2>
          <p>Bonjour <strong>${data.clientName}</strong>,</p>
          <p>Nous avons bien enregistré votre demande concernant le bien :</p>
          <p style="font-size: 1.2em; font-weight: bold;">${data.propertyTitle}</p>
          <p>Votre référence : <strong>${data.leadCode}</strong></p>
          <h3 style="margin-top: 24px;">Récapitulatif de votre demande</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 4px 8px;"><strong>Nom</strong></td><td>${data.clientName}</td></tr>
            <tr><td style="padding: 4px 8px;"><strong>Email</strong></td><td>${data.clientEmail || 'Non renseigné'}</td></tr>
            <tr><td style="padding: 4px 8px;"><strong>Téléphone</strong></td><td>${data.clientPhone || 'Non renseigné'}</td></tr>
            <tr><td style="padding: 4px 8px;"><strong>Période souhaitée</strong></td><td>${data.desiredDates || 'Non renseignée'}</td></tr>
            <tr><td style="padding: 4px 8px;"><strong>Message</strong></td><td>${data.message || 'Aucun message'}</td></tr>
          </table>
          <p style="margin-top: 24px;">Notre équipe va prendre contact avec vous rapidement.</p>
          <p style="color: #666;">L’équipe CentralLoc</p>
        </div>
      `,
    });
    console.log(`✅ Email de confirmation envoyé à ${data.clientEmail}`);
  } catch (error) {
    console.error("❌ Erreur email client :", error);
  }
}