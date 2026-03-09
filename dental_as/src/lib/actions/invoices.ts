"use server";

import { prisma } from "../prisma";
import { sendInvoiceEmail } from "../email-service";
import { format } from "date-fns";

interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

interface GenerateInvoiceInput {
  appointmentId: string;
  items: InvoiceItem[];
  taxRate?: number; // e.g., 0.1 for 10%
  discount?: number;
}

/**
 * Generate and send invoice for a completed appointment
 */
export async function generateAndSendInvoice(input: GenerateInvoiceInput) {
  try {
    const appointment = await prisma.appointment.findUnique({
      where: { id: input.appointmentId },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        doctor: {
          select: {
            name: true,
            speciality: true,
          },
        },
      },
    });

    if (!appointment) {
      return { success: false, error: "Appointment not found" };
    }

    // Calculate totals
    const subtotal = input.items.reduce((sum, item) => sum + item.total, 0);
    const tax = input.taxRate ? subtotal * input.taxRate : 0;
    const discount = input.discount || 0;
    const total = subtotal + tax - discount;

    // Generate invoice number (format: INV-YYYYMMDD-XXXX)
    const invoiceNumber = `INV-${format(new Date(), "yyyyMMdd")}-${Math.floor(Math.random() * 10000).toString().padStart(4, "0")}`;
    const invoiceDate = format(new Date(), "MMMM dd, yyyy");
    const dueDate = format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), "MMMM dd, yyyy"); // 30 days from now

    const appointmentDate = appointment.date instanceof Date
      ? format(appointment.date, "MMMM dd, yyyy")
      : appointment.date;

    const patientName = `${appointment.user.firstName || ""} ${appointment.user.lastName || ""}`.trim() || "Patient";

    // Send invoice email
    const emailResult = await sendInvoiceEmail({
      userEmail: appointment.user.email,
      invoiceNumber,
      patientName,
      patientEmail: appointment.user.email,
      invoiceDate,
      dueDate,
      doctorName: appointment.doctor.name,
      appointmentDate,
      appointmentTime: appointment.time,
      items: input.items,
      subtotal,
      tax,
      discount,
      total,
      paymentStatus: "pending",
    });

    if (!emailResult.success) {
      return { success: false, error: "Failed to send invoice email", details: emailResult.error };
    }

    return {
      success: true,
      invoiceNumber,
      invoiceDate,
      dueDate,
      subtotal,
      tax,
      discount,
      total,
      emailId: emailResult.emailId,
    };
  } catch (error: any) {
    console.error("Error generating invoice:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Generate invoice items from appointment type
 */
export function generateInvoiceItemsFromAppointment(
  appointmentType: string,
  duration: number
): InvoiceItem[] {
  // Default pricing based on appointment type
  const pricing: Record<string, { basePrice: number; perMinute?: number }> = {
    "General Consultation": { basePrice: 50 },
    "Teeth Cleaning": { basePrice: 75 },
    "Routine Checkup": { basePrice: 60 },
    "Emergency Visit": { basePrice: 150 },
  };

  const priceConfig = pricing[appointmentType] || pricing["General Consultation"];
  const unitPrice = priceConfig.basePrice + (priceConfig.perMinute || 0) * duration;
  const quantity = 1;

  return [
    {
      description: appointmentType,
      quantity,
      unitPrice,
      total: unitPrice * quantity,
    },
  ];
}


