import { NextRequest, NextResponse } from "next/server";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();
    const { name, email, business, need, message, website } = payload ?? {};

    // Honeypot: bots often fill hidden fields. Return a neutral success response.
    if (typeof website === "string" && website.trim()) {
      return NextResponse.json({ ok: true });
    }

    if (
      typeof name !== "string" || name.trim().length < 2 ||
      typeof email !== "string" || !emailPattern.test(email) ||
      typeof business !== "string" || !business.trim() ||
      typeof need !== "string" || !need.trim() ||
      typeof message !== "string" || message.trim().length < 10
    ) {
      return NextResponse.json({ error: "Please complete all required fields with valid details." }, { status: 400 });
    }

    const webhook = process.env.INQUIRY_WEBHOOK_URL;
    if (!webhook) {
      return NextResponse.json({ error: "The inquiry form is not connected yet. Please use the Book a Partnership Call link." }, { status: 503 });
    }

    const upstream = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: "Video Production Venture website",
        name: name.trim(), email: email.trim(), business: business.trim(),
        need: need.trim(), message: message.trim(), receivedAt: new Date().toISOString()
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000)
    });

    if (!upstream.ok) {
      return NextResponse.json({ error: "We couldn't deliver your inquiry right now. Please try again or book a call." }, { status: 502 });
    }
    return NextResponse.json({ ok: true, message: "Your inquiry has been received." });
  } catch {
    return NextResponse.json({ error: "We couldn't process your inquiry. Please try again or book a call." }, { status: 400 });
  }
}
