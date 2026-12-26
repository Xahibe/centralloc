import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
  connectionTimeout: 8000,
  greetingTimeout: 8000,
  socketTimeout: 10000,
});

/** Les textes viennent du visiteur : jamais de HTML brut dans un e-mail. */
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const line = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

const table = (rows: [string, string][]) =>
  `<table style="width:100%;border-collapse:collapse">${rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:8px;border-bottom:1px solid #eee;vertical-align:top"><strong>${k}</strong></td><td style="padding:8px;border-bottom:1px solid #eee;white-space:pre-line">${esc(v)}</td></tr>`)
    .join("")}</table>`;
const page = (title: string, body: string) =>
  `<div style="font-family:sans-serif;max-width:600px;margin:0 auto"><h2 style="color:#C2410C">${title}</h2>${body}<p style="margin-top:24px;color:#666">CentralLoc</p></div>`;

export interface LeadEmail {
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
}

/**
 * Prévient CentralLoc et l'établissement, puis confirme au client s'il a donné un e-mail.
 * Renvoie vrai si CentralLoc ou l'établissement a bien été prévenu.
 */
export async function sendLeadEmails(data: LeadEmail): Promise<boolean> {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    console.error("[e-mail] SMTP non configuré : aucune alerte envoyée pour", data.leadCode);
    return false;
  }
  const from = `"CentralLoc" <${process.env.SMTP_USER}>`;
  const central = process.env.CENTRALLOC_EMAIL || "service@centralloc.site";
  const details = table([
    ["Référence", data.leadCode],
    ["Bien", data.propertyTitle],
    ["Client", data.clientName],
    ["Téléphone", data.clientPhone || ""],
    ["E-mail", data.clientEmail],
    ["Dates souhaitées", data.desiredDates || ""],
    ["Message", data.message || ""],
  ]);
  const send = async (label: string, mail: object) => {
    try {
      await transporter.sendMail({ from, ...mail });
      return true;
    } catch (error) {
      console.error(`[e-mail] Échec (${label}) pour ${data.leadCode} :`, error);
      return false;
    }
  };
  const subject = line(`Nouvelle demande – ${data.propertyTitle} – ${data.leadCode}`);
  const replyTo = data.clientEmail || undefined;

  const jobs = [
    send("CentralLoc", { to: central, subject, replyTo, html: page("Nouvelle demande", details + `<p>Établissement : ${esc(data.agencyName)}</p>`) }),
  ];
  if (data.agencyEmail && data.agencyEmail.toLowerCase() !== central.toLowerCase()) {
    jobs.push(send("établissement", {
      to: data.agencyEmail, subject, replyTo,
      html: page("Un visiteur vous contacte", `<p>Bonjour,</p><p>Un visiteur de CentralLoc s’intéresse à votre logement. Vous pouvez lui répondre directement.</p>${details}`),
    }));
  }
  const alerts = await Promise.all(jobs);

  // Le message libre n'est pas repris ici : l'adresse saisie n'est pas vérifiée.
  if (data.clientEmail) {
    await send("client", {
      to: data.clientEmail,
      subject: line(`Votre demande pour ${data.propertyTitle} – ${data.leadCode}`),
      html: page("Demande bien reçue", `<p>Bonjour ${esc(data.clientName)},</p><p>Votre demande a été enregistrée. Ce n’est pas encore une réservation : l’établissement doit la confirmer.</p>${table([["Référence", data.leadCode], ["Bien", data.propertyTitle], ["Dates souhaitées", data.desiredDates || ""]])}<p>Vous n’êtes pas à l’origine de cette demande ? Ignorez ce message.</p>`),
    });
  }
  return alerts.some(Boolean);
}
