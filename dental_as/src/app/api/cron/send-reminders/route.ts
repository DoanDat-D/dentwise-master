import { NextResponse } from "next/server";
import { sendAppointmentReminders } from "@/lib/actions/email-reminders";

/**
 * Cron job endpoint to send appointment reminders
 * This should be called by a cron service (e.g., Vercel Cron, GitHub Actions, etc.)
 * 
 * To use with Vercel Cron, add to vercel.json:
 * {
 *   "crons": [{
 *     "path": "/api/cron/send-reminders",
 *     "schedule": "0 18 * * *"
 *   }]
 * }
 * 
 * This will run daily at 6 PM UTC (sends reminders for appointments tomorrow)
 */
export async function GET(request: Request) {
  // Optional: Add authentication/authorization check
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const result = await sendAppointmentReminders();

    return NextResponse.json(
      {
        message: "Reminder emails processed",
        ...result,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error in cron job:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error.message,
      },
      { status: 500 }
    );
  }
}





