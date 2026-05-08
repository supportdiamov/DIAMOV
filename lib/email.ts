/**
 * Wrapper autour du SDK Resend pour l'envoi d'e-mails transactionnels.
 *
 * Variables d'env utilisées :
 *   - RESEND_API_KEY : clé d'API Resend (https://resend.com/api-keys)
 *   - EMAIL_FROM     : expéditeur, ex. `DIAMOV <noreply@diamov.com>`
 *   - EMAIL_REPLY_TO : adresse de réponse (optionnelle, ex. contact@diamov.com)
 *   - NEXT_PUBLIC_SITE_URL : pour construire les liens dans les e-mails
 */
import { Resend } from "resend"

const RESEND_API_KEY = process.env.RESEND_API_KEY
const FROM = process.env.EMAIL_FROM || "DIAMOV <onboarding@resend.dev>"
const REPLY_TO = process.env.EMAIL_REPLY_TO

if (!RESEND_API_KEY) {
  if (process.env.NODE_ENV === "production") {
    console.error(
      "[email] RESEND_API_KEY missing — e-mail sending will fail in production"
    )
  } else {
    console.warn("[email] RESEND_API_KEY not set, e-mails will be logged only")
  }
}

const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null

export interface SendEmailParams {
  to: string | string[]
  subject: string
  html: string
  text?: string
  /** Surcharge ponctuelle de l'expéditeur (sinon EMAIL_FROM). */
  from?: string
}

export interface SendEmailResult {
  ok: boolean
  /** ID Resend de l'e-mail si envoyé avec succès. */
  id?: string
  error?: string
}

/**
 * Envoi bas-niveau. Ne lance jamais — renvoie `{ ok: false, error }` en cas
 * d'échec. C'est intentionnel : les routes qui appellent (ex. forgot-password)
 * ne doivent pas casser leur réponse à l'utilisateur si Resend est down.
 */
export async function sendEmail(params: SendEmailParams): Promise<SendEmailResult> {
  if (!resend) {
    console.warn("[email] sendEmail skipped (RESEND_API_KEY missing)")
    console.info("[email] would send:", {
      to: params.to,
      subject: params.subject,
    })
    return { ok: false, error: "RESEND_API_KEY missing" }
  }

  try {
    const result = await resend.emails.send({
      from: params.from || FROM,
      to: Array.isArray(params.to) ? params.to : [params.to],
      subject: params.subject,
      html: params.html,
      text: params.text,
      ...(REPLY_TO ? { replyTo: REPLY_TO } : {}),
    })

    if (result.error) {
      console.error("[email] resend error:", result.error)
      return { ok: false, error: result.error.message }
    }

    return { ok: true, id: result.data?.id }
  } catch (err) {
    console.error("[email] send failed:", err)
    return {
      ok: false,
      error: err instanceof Error ? err.message : "send failed",
    }
  }
}

// ----------------------------------------------------------------------------
// Templates
// ----------------------------------------------------------------------------

export interface PasswordResetEmailParams {
  to: string
  name: string
  resetUrl: string
  /** Durée de validité du lien (humain) — par défaut "1 heure". */
  validity?: string
}

/**
 * Envoie l'e-mail de réinitialisation de mot de passe.
 */
export async function sendPasswordResetEmail({
  to,
  name,
  resetUrl,
  validity = "1 heure",
}: PasswordResetEmailParams): Promise<SendEmailResult> {
  const subject = "Réinitialisation de votre mot de passe DIAMOV"
  const safeName = escapeHtml(name || "")
  const html = renderPasswordResetHtml({ name: safeName, resetUrl, validity })
  const text = renderPasswordResetText({ name: name || "", resetUrl, validity })

  return sendEmail({ to, subject, html, text })
}

// ----------------------------------------------------------------------------
// Lead → vendeur
// ----------------------------------------------------------------------------

export interface SellerNewLeadEmailParams {
  to: string
  sellerShopName: string
  sellerUserName: string
  leadType: "BUY" | "EXCHANGE"
  clientName: string
  clientPhone: string
  clientCity: string
  clientEmail: string | null
  message: string
  listingTitle: string | null
  dashboardUrl: string
}

/**
 * Notifie le vendeur qu'un nouveau lead lui est adressé (achat ou échange).
 */
export async function sendSellerNewLeadEmail(params: SellerNewLeadEmailParams): Promise<SendEmailResult> {
  const typeLabel = params.leadType === "EXCHANGE" ? "Échange" : "Achat"
  const subject = `DIAMOV — Nouvelle demande (${typeLabel}) · ${params.clientName}`

  const safeShop = escapeHtml(params.sellerShopName)
  const safeName = escapeHtml(params.clientName)
  const safePhone = escapeHtml(params.clientPhone)
  const safeCity = escapeHtml(params.clientCity)
  const safeMsg = escapeHtml(params.message || "(aucun message)")
  const safeListing = params.listingTitle ? escapeHtml(params.listingTitle) : null
  const safeEmail = params.clientEmail ? escapeHtml(params.clientEmail) : null

  const html = `<!DOCTYPE html>
<html lang="fr">
  <head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head>
  <body style="margin:0;padding:0;background-color:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f5f5f5;padding:32px 16px;">
      <tr><td align="center">
        <table role="presentation" width="100%" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.06);">
          <tr><td style="padding:28px 28px 16px;border-bottom:1px solid #f0f0f0;">
            <div style="font-size:18px;font-weight:700;color:#1B3A57;">DIAMOV</div>
            <div style="font-size:12px;color:#9ca3af;">Nouvelle demande pour <strong>${safeShop}</strong></div>
          </td></tr>
          <tr><td style="padding:28px;">
            <h1 style="margin:0 0 12px;font-size:20px;color:#111827;">${typeLabel} — ${safeName}</h1>
            <p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:#374151;">Bonjour ${escapeHtml(params.sellerUserName || "")},</p>
            <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#374151;">
              Un client vient de vous envoyer une demande depuis la marketplace.
            </p>
            <table role="presentation" width="100%" style="font-size:14px;color:#374151;margin-bottom:20px;">
              <tr><td style="padding:6px 0;"><strong>Téléphone</strong></td><td><a href="tel:${safePhone}" style="color:#1B3A57;">${safePhone}</a></td></tr>
              <tr><td style="padding:6px 0;"><strong>Ville</strong></td><td>${safeCity}</td></tr>
              ${safeEmail ? `<tr><td style="padding:6px 0;"><strong>E-mail</strong></td><td><a href="mailto:${safeEmail}" style="color:#1B3A57;">${safeEmail}</a></td></tr>` : ""}
              ${safeListing ? `<tr><td style="padding:6px 0;vertical-align:top;"><strong>Annonce</strong></td><td>${safeListing}</td></tr>` : ""}
            </table>
            <div style="background:#f9fafb;border-radius:12px;padding:14px 16px;margin-bottom:24px;">
              <div style="font-size:11px;font-weight:600;color:#6b7280;text-transform:uppercase;margin-bottom:6px;">Message</div>
              <div style="font-size:14px;line-height:1.5;color:#111827;white-space:pre-wrap;">${safeMsg}</div>
            </div>
            <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 auto;">
              <tr><td style="border-radius:12px;background-color:#1B3A57;">
                <a href="${params.dashboardUrl}" target="_blank" style="display:inline-block;padding:14px 28px;font-size:15px;font-weight:600;color:#fff;text-decoration:none;">Voir mes leads</a>
              </td></tr>
            </table>
            <p style="margin:20px 0 0;font-size:12px;color:#9ca3af;">Répondez vite au client (WhatsApp ou appel) pour maximiser vos chances de conclure.</p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`

  const text = `DIAMOV — Nouvelle demande (${typeLabel}) pour ${params.sellerShopName}

Client : ${params.clientName}
Téléphone : ${params.clientPhone}
Ville : ${params.clientCity}
${params.clientEmail ? `E-mail : ${params.clientEmail}\n` : ""}${params.listingTitle ? `Annonce : ${params.listingTitle}\n` : ""}
Message :
${params.message || "(aucun)"}

Voir vos leads : ${params.dashboardUrl}
`

  return sendEmail({ to: params.to, subject, html, text })
}

/**
 * Template HTML. Style inline (les clients mail ignorent les <style> externes
 * et beaucoup même les <style> dans <head>). Couleurs DIAMOV : brand-800
 * #1B3A57. Conçu pour rester lisible en mode sombre.
 */
function renderPasswordResetHtml({
  name,
  resetUrl,
  validity,
}: {
  name: string
  resetUrl: string
  validity: string
}): string {
  return `<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Réinitialiser votre mot de passe</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f5f5f5;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.06);">
            <tr>
              <td style="padding:32px 32px 24px 32px;border-bottom:1px solid #f0f0f0;">
                <div style="font-size:20px;font-weight:700;color:#1B3A57;letter-spacing:-0.01em;">DIAMOV</div>
                <div style="font-size:12px;color:#9ca3af;margin-top:2px;">Marketplace iPhone du Sénégal</div>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <h1 style="margin:0 0 16px 0;font-size:22px;line-height:1.3;color:#111827;font-weight:700;">
                  Réinitialiser votre mot de passe
                </h1>
                <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#374151;">
                  ${name ? `Bonjour <strong>${name}</strong>,` : "Bonjour,"}
                </p>
                <p style="margin:0 0 24px 0;font-size:15px;line-height:1.6;color:#374151;">
                  Vous avez demandé la réinitialisation de votre mot de passe. Cliquez sur le bouton ci-dessous pour choisir un nouveau mot de passe :
                </p>
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto 24px auto;">
                  <tr>
                    <td align="center" style="border-radius:12px;background-color:#1B3A57;">
                      <a href="${resetUrl}" target="_blank" style="display:inline-block;padding:14px 32px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:12px;">
                        Réinitialiser mon mot de passe
                      </a>
                    </td>
                  </tr>
                </table>
                <p style="margin:0 0 8px 0;font-size:13px;line-height:1.6;color:#6b7280;">
                  Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :
                </p>
                <p style="margin:0 0 24px 0;font-size:13px;line-height:1.6;word-break:break-all;">
                  <a href="${resetUrl}" style="color:#1B3A57;text-decoration:underline;">${resetUrl}</a>
                </p>
                <div style="background-color:#fef3c7;border:1px solid #fde68a;border-radius:12px;padding:14px 16px;margin-bottom:24px;">
                  <p style="margin:0;font-size:13px;line-height:1.5;color:#92400e;">
                    <strong>Ce lien est valable ${validity}.</strong> Passé ce délai, vous devrez refaire une demande.
                  </p>
                </div>
                <p style="margin:0;font-size:13px;line-height:1.6;color:#6b7280;">
                  Si vous n'êtes pas à l'origine de cette demande, ignorez simplement cet e-mail — votre mot de passe restera inchangé.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 32px;border-top:1px solid #f0f0f0;background-color:#fafafa;">
                <p style="margin:0;font-size:12px;line-height:1.5;color:#9ca3af;text-align:center;">
                  © ${new Date().getFullYear()} DIAMOV. Tous droits réservés.<br>
                  Cet e-mail vous a été envoyé suite à votre demande sur diamov.com.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`
}

function renderPasswordResetText({
  name,
  resetUrl,
  validity,
}: {
  name: string
  resetUrl: string
  validity: string
}): string {
  return `DIAMOV — Réinitialisation de votre mot de passe

${name ? `Bonjour ${name},` : "Bonjour,"}

Vous avez demandé la réinitialisation de votre mot de passe.
Cliquez sur le lien suivant pour choisir un nouveau mot de passe :

${resetUrl}

Ce lien est valable ${validity}. Passé ce délai, vous devrez refaire une demande.

Si vous n'êtes pas à l'origine de cette demande, ignorez simplement cet e-mail — votre mot de passe restera inchangé.

— L'équipe DIAMOV
https://diamov.com
`
}

/** Échappement HTML basique pour interpoler des chaînes dans nos templates. */
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}
