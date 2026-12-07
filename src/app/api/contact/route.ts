import { NextResponse } from "next/server";
import { Resend } from "resend";

type ContactPayload = {
  name: string;
  email: string;
  phone: string;
  eventType: string;
  eventDate: string;
  venue: string;
  message: string;
  recaptchaToken: string;
};

type RecaptchaVerifyResponse = {
  success: boolean;
  score?: number;
  action?: string;
  "error-codes"?: string[];
};

async function verifyRecaptcha(token: string): Promise<RecaptchaVerifyResponse> {
  const secretKey = process.env.RECAPTCHA_SECRET_KEY;
  if (!secretKey) {
    throw new Error("RECAPTCHA_SECRET_KEY is not set");
  }

  const params = new URLSearchParams({
    secret: secretKey,
    response: token,
  });

  const response = await fetch(
    "https://www.google.com/recaptcha/api/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
    }
  );

  return response.json();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function buildEmailHtml(payload: ContactPayload): string {
  const rows: Array<[string, string]> = [
    ["Name", payload.name],
    ["Email", payload.email],
    ["Phone", payload.phone || "Not provided"],
    ["Event Type", payload.eventType || "Not provided"],
    ["Event Date", payload.eventDate || "Not provided"],
    ["Venue / Location", payload.venue || "Not provided"],
    ["Message", payload.message || "Not provided"],
  ];

  const rowsHtml = rows
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:12px 16px;border-bottom:1px solid #2a2a2a;color:#F5C500;font-weight:bold;font-size:13px;text-transform:uppercase;letter-spacing:0.04em;white-space:nowrap;">
            ${escapeHtml(label)}
          </td>
          <td style="padding:12px 16px;border-bottom:1px solid #2a2a2a;color:#FFF8E7;font-size:15px;">
            ${escapeHtml(value).replace(/\n/g, "<br />")}
          </td>
        </tr>`
    )
    .join("");

  return `
    <div style="background-color:#111111;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;">
      <div style="max-width:560px;margin:0 auto;background-color:#1A1A1A;border-radius:12px;overflow:hidden;border:1px solid #2a2a2a;">
        <div style="background-color:#CC1F1F;padding:20px 24px;">
          <p style="margin:0;color:#F5C500;font-size:12px;font-weight:bold;letter-spacing:0.08em;text-transform:uppercase;">
            New Booking Enquiry
          </p>
          <h1 style="margin:4px 0 0;color:#FFF8E7;font-size:22px;">
            The Mighty Milkybar Kid
          </h1>
        </div>
        <table style="width:100%;border-collapse:collapse;">
          ${rowsHtml}
        </table>
        <div style="padding:16px 24px;background-color:#151515;">
          <p style="margin:0;color:#888888;font-size:12px;">
            Sent from the booking form at mightymilkybarkid.co.uk
          </p>
        </div>
      </div>
    </div>
  `;
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as Partial<ContactPayload>;

    if (!payload.name || !payload.email || !payload.recaptchaToken) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const recaptchaResult = await verifyRecaptcha(payload.recaptchaToken);
    console.log("reCAPTCHA verify result:", recaptchaResult);

    if (!recaptchaResult.success || (recaptchaResult.score ?? 0) < 0.5) {
      return NextResponse.json({ error: "Failed bot check" }, { status: 400 });
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      throw new Error("RESEND_API_KEY is not set");
    }

    const resend = new Resend(resendApiKey);

    const fullPayload: ContactPayload = {
      name: payload.name,
      email: payload.email,
      phone: payload.phone ?? "",
      eventType: payload.eventType ?? "",
      eventDate: payload.eventDate ?? "",
      venue: payload.venue ?? "",
      message: payload.message ?? "",
      recaptchaToken: payload.recaptchaToken,
    };

    const { error } = await resend.emails.send({
      from: "DJ Jimbo Website <enquiries@mightymilkybarkid.co.uk>",
      to: "jimmymyers001@gmail.com",
      bcc: "craigtownley@gmail.com",
      replyTo: fullPayload.email,
      subject: `New Booking Enquiry - ${fullPayload.eventType || "Enquiry"} - ${fullPayload.name}`,
      html: buildEmailHtml(fullPayload),
    });

    if (error) {
      console.error("Resend send failed:", error);
      return NextResponse.json(
        { error: "Failed to send email" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.error("Contact form error:", err);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
