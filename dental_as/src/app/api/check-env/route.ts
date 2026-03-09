import { NextResponse } from "next/server";

export async function GET() {
  // Check environment variables (without exposing sensitive data)
  const envCheck = {
    clerk: {
      publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
        ? `${process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.substring(0, 20)}...`
        : "❌ MISSING",
      secretKey: process.env.CLERK_SECRET_KEY
        ? `${process.env.CLERK_SECRET_KEY.substring(0, 20)}...`
        : "❌ MISSING",
    },
    vapi: {
      apiKey: process.env.NEXT_PUBLIC_VAPI_API_KEY
        ? `${process.env.NEXT_PUBLIC_VAPI_API_KEY.substring(0, 20)}...`
        : "❌ MISSING",
      assistantId: process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID
        ? `${process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID.substring(0, 20)}...`
        : "❌ MISSING",
    },
    resend: {
      apiKey: process.env.RESEND_API_KEY
        ? `${process.env.RESEND_API_KEY.substring(0, 20)}...`
        : "❌ MISSING",
    },
    admin: {
      email: process.env.ADMIN_EMAIL || "❌ MISSING",
    },
    database: {
      url: process.env.DATABASE_URL
        ? `${process.env.DATABASE_URL.split("@")[0]}@...`
        : "❌ MISSING",
    },
  };

  return NextResponse.json(envCheck, { status: 200 });
}



