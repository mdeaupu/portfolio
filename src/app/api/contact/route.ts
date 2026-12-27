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

function cleanupExpiredEntries() {
  const now = Date.now();
  for (const [key, value] of rateLimitMap.entries()) {
    if (now > value.resetAt) {
      rateLimitMap.delete(key);
    }
  }
}

function checkRateLimit(ip: string): boolean {
  cleanupExpiredEntries();
  
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  
  if (!record || now > record.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW });
    return true;
  }
  
  if (record.count >= RATE_LIMIT_MAX) {
    return false;
  }
  
  record.count++;
  return true;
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

    // Parse JSON body
    let body;
    try {
      body = await request.json();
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
    
    // Send email via Resend
    const resend = new Resend(apiKey);
    const emailResult = await resend.emails.send({
      // Note: Change to custom verified domain after purchasing domain
      from: "Dezan.dev <onboarding@resend.dev>",
      to: [contactEmailTo],
      replyTo: data.email,
      subject: `[Dezan.dev] ${safeSubject} - ${safeName}`,
      text: `New contact form submission:

Name: ${data.name}
Email: ${data.email}
Subject: ${data.subject}

Message:
${data.message}`,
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
