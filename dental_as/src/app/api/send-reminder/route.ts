import { NextResponse } from "next/server";
import { sendAppointmentReminderEmail } from "@/lib/email-service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      userEmail,
      patientName,
      doctorName,
      appointmentDate,
      appointmentTime,
      appointmentType,
      duration,
      location,
    } = body;

    if (!userEmail || !patientName || !doctorName || !appointmentDate || !appointmentTime) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const result = await sendAppointmentReminderEmail({
      userEmail,
      patientName,
      doctorName,
      appointmentDate,
      appointmentTime,
      appointmentType,
      duration,
      location,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: "Failed to send reminder email", details: result.error },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Reminder email sent successfully", emailId: result.emailId },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error sending reminder email:", error);
    return NextResponse.json(
      { error: "Internal server error", message: error.message },
      { status: 500 }
    );
  }
}





