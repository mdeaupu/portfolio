import { contactSchema } from "@/lib/contact-schema";
import { Resend } from "resend";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Simple in-memory rate limiter
// Note: In Vercel serverless, this is best-effort per instance
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX = 5; // 5 requests per window
const RATE_LIMIT_MAX_ENTRIES = 1000;
const MAX_BODY_BYTES = 16 * 1024;

function evictRateLimitEntry(now: number) {
  for (const [key, value] of rateLimitMap) {
    if (now > value.resetAt) {
      rateLimitMap.delete(key);
      return;
    }
  }

  const oldestKey = rateLimitMap.keys().next().value;
  if (oldestKey !== undefined) {
    rateLimitMap.delete(oldestKey);
  }
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetAt) {
    if (rateLimitMap.size >= RATE_LIMIT_MAX_ENTRIES) {
      evictRateLimitEntry(now);
    }
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW });
    return true;
  }

  if (record.count >= RATE_LIMIT_MAX) {
    return false;
  }

  record.count++;
  return true;
}

function removeNonPrintableControls(value: string): string {
  let result = "";
  for (const char of value) {
    const code = char.codePointAt(0) ?? 0;
    const isControl = code <= 0x1f || (code >= 0x7f && code <= 0x9f);
    if (!isControl || code === 0x0a) {
      result += char;
    }
  }
  return result;
}

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const ips = forwarded.split(",");
    return ips[0].trim();
  }
  
  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp.trim();
  }
  
  return "unknown";
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const clientIp = getClientIp(request);
    if (!checkRateLimit(clientIp)) {
      return NextResponse.json(
        { ok: false, error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
    if (!contentType.startsWith("application/json")) {
      return NextResponse.json(
        { ok: false, error: "Unsupported media type. Expected application/json." },
        { status: 415 }
      );
    }

    const contentLengthHeader = request.headers.get("content-length");
    if (contentLengthHeader) {
      const contentLength = Number(contentLengthHeader);
      if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
        return NextResponse.json(
          { ok: false, error: "Request body too large." },
          { status: 413 }
        );
      }
    }

    let rawBody: string;
    try {
      rawBody = await request.text();
    } catch {
      return NextResponse.json(
        { ok: false, error: "Invalid request body" },
        { status: 400 }
      );
    }

    if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json(
        { ok: false, error: "Request body too large." },
        { status: 413 }
      );
    }

    // Parse JSON body
    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { ok: false, error: "Invalid request body" },
        { status: 400 }
      );
    }

    // Validate with Zod
    const result = contactSchema.safeParse(body);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (field && typeof field === "string") {
          fieldErrors[field] = issue.message;
        }
      }
      return NextResponse.json(
        { ok: false, error: "Validation failed", fieldErrors },
        { status: 400 }
      );
    }

    const data = result.data;

    // Honeypot check - silently succeed if bot fills the honeypot field
    if (data.website && data.website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    // Check required environment variables
    const apiKey = process.env.RESEND_API_KEY?.trim();
    const contactEmailTo = process.env.CONTACT_EMAIL_TO?.trim();

    if (!apiKey || !contactEmailTo) {
      return NextResponse.json(
        {
          ok: false,
          error: "Contact form is temporarily unavailable. Please reach out via social links.",
        },
        { status: 503 }
      );
    }

    // Sanitize subject and name to prevent email header injection (CRLF)
    const safeName = data.name.replace(/[\r\n]/g, "");
    const safeSubject = data.subject.replace(/[\r\n]/g, "");
    const safeMessage = removeNonPrintableControls(data.message);

    // Send email via Resend
    const resend = new Resend(apiKey);
    const emailResult = await resend.emails.send({
      // Note: Change to custom verified domain after purchasing domain
      from: "Dezan.dev <onboarding@resend.dev>",
      to: [contactEmailTo],
      replyTo: data.email,
      subject: `[Dezan.dev] ${safeSubject} - ${safeName}`,
      text: `New contact form submission:

Name: ${safeName}
Email: ${data.email}
Subject: ${safeSubject}

Message:
${safeMessage}`,
    });

    // Check for errors from Resend
    if (emailResult.error) {
      console.error("Resend error:", emailResult.error);
      return NextResponse.json(
        { ok: false, error: "Failed to send message. Please try again later." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: "Your message has been sent.",
    });
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json(
      { ok: false, error: "An unexpected error occurred. Please try again later." },
      { status: 500 }
    );
  }
}
