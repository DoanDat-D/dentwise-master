import { NextResponse } from "next/server";
import { sendInvoiceEmail } from "@/lib/email-service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      userEmail,
      invoiceNumber,
      patientName,
      patientEmail,
      invoiceDate,
      dueDate,
      doctorName,
      appointmentDate,
      appointmentTime,
      items,
      subtotal,
      tax,
      discount,
      total,
      paymentStatus,
    } = body;

    if (
      !userEmail ||
      !invoiceNumber ||
      !patientName ||
      !invoiceDate ||
      !dueDate ||
      !doctorName ||
      !appointmentDate ||
      !appointmentTime ||
      !items ||
      !Array.isArray(items) ||
      items.length === 0 ||
      subtotal === undefined ||
      total === undefined
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const result = await sendInvoiceEmail({
      userEmail,
      invoiceNumber,
      patientName,
      patientEmail: patientEmail || userEmail,
      invoiceDate,
      dueDate,
      doctorName,
      appointmentDate,
      appointmentTime,
      items,
      subtotal,
      tax: tax || 0,
      discount: discount || 0,
      total,
      paymentStatus: paymentStatus || "pending",
    });

    if (!result.success) {
      return NextResponse.json(
        { error: "Failed to send invoice email", details: result.error },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Invoice email sent successfully", emailId: result.emailId },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error sending invoice email:", error);
    return NextResponse.json(
      { error: "Internal server error", message: error.message },
      { status: 500 }
    );
  }
}





