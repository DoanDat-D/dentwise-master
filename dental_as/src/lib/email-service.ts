"use server";

import resend from "./resend";
import { render } from "@react-email/render";
import React from "react";
import AppointmentConfirmationEmail from "@/components/emails/AppointmentConfirmationEmail";
import AppointmentReminderEmail from "@/components/emails/AppointmentReminderEmail";
import AppointmentCancellationEmail from "@/components/emails/AppointmentCancellationEmail";
import AppointmentRescheduleEmail from "@/components/emails/AppointmentRescheduleEmail";
import InvoiceEmail from "@/components/emails/InvoiceEmail";
import { FROM_EMAIL, REPLY_TO_EMAIL, CONTACT_EMAIL } from "./email-constants";

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  tags?: Array<{ name: string; value: string }>;
}

async function sendEmail({ to, subject, html, text, tags }: SendEmailOptions) {
  if (!resend) {
    console.warn("⚠️ Resend is not configured. Email not sent.");
    return { success: false, error: "Email service not configured" };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      replyTo: REPLY_TO_EMAIL,
      subject,
      html,
      text,
      tags: tags || [],
    });

    if (error) {
      console.error("Failed to send email:", error);
      return { success: false, error };
    }

    return { success: true, emailId: data?.id };
  } catch (error: any) {
    console.error("Error sending email:", error);
    return { success: false, error: error.message };
  }
}

export async function sendAppointmentConfirmationEmail({
  userEmail,
  patientName,
  doctorName,
  appointmentDate,
  appointmentTime,
  appointmentType = "General Consultation",
  duration = "30 minutes",
  price = "$50",
}: {
  userEmail: string;
  patientName: string;
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  appointmentType?: string;
  duration?: string;
  price?: string;
}) {
  const emailComponent = React.createElement(AppointmentConfirmationEmail, {
    doctorName,
    appointmentDate,
    appointmentTime,
    appointmentType,
    duration,
    price,
  });

  const html = await render(emailComponent);
  const text = `DentWise - Appointment Confirmation

Your dental appointment has been successfully booked.

APPOINTMENT DETAILS:
--------------------
Doctor: ${doctorName}
Appointment Type: ${appointmentType}
Date: ${appointmentDate}
Time: ${appointmentTime}
Duration: ${duration}
Cost: ${price}
Location: Dental Center

Please arrive 15 minutes early for your appointment.
View your appointments: ${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/appointments
`;

  return sendEmail({
    to: userEmail,
    subject: "Appointment Confirmation - DentWise",
    html,
    text,
    tags: [{ name: "category", value: "appointment_confirmation" }],
  });
}

export async function sendAppointmentReminderEmail({
  userEmail,
  patientName,
  doctorName,
  appointmentDate,
  appointmentTime,
  appointmentType = "General Consultation",
  duration = "30 minutes",
  location = "Dental Center",
}: {
  userEmail: string;
  patientName: string;
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  appointmentType?: string;
  duration?: string;
  location?: string;
}) {
  const emailComponent = React.createElement(AppointmentReminderEmail, {
    patientName,
    doctorName,
    appointmentDate,
    appointmentTime,
    appointmentType,
    duration,
    location,
  });

  const html = await render(emailComponent);
  const text = `DentWise - Appointment Reminder

Hi ${patientName},

This is a friendly reminder that you have a dental appointment scheduled:

Doctor: ${doctorName}
Appointment Type: ${appointmentType}
Date: ${appointmentDate}
Time: ${appointmentTime}
Duration: ${duration}
Location: ${location}

Please arrive 15 minutes early for your appointment.
View your appointments: ${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/appointments
`;

  return sendEmail({
    to: userEmail,
    subject: "Appointment Reminder - DentWise",
    html,
    text,
    tags: [{ name: "category", value: "appointment_reminder" }],
  });
}

export async function sendAppointmentCancellationEmail({
  userEmail,
  patientName,
  doctorName,
  appointmentDate,
  appointmentTime,
  cancellationReason,
}: {
  userEmail: string;
  patientName: string;
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  cancellationReason?: string;
}) {
  const emailComponent = React.createElement(AppointmentCancellationEmail, {
    patientName,
    doctorName,
    appointmentDate,
    appointmentTime,
    cancellationReason,
  });

  const html = await render(emailComponent);
  const text = `DentWise - Appointment Cancelled

Hi ${patientName},

Your dental appointment has been cancelled.

Doctor: ${doctorName}
Date: ${appointmentDate}
Time: ${appointmentTime}
${cancellationReason ? `Reason: ${cancellationReason}` : ""}

If you need to reschedule, please book a new appointment through our website.
Book new appointment: ${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/appointments
`;

  return sendEmail({
    to: userEmail,
    subject: "Appointment Cancelled - DentWise",
    html,
    text,
    tags: [{ name: "category", value: "appointment_cancellation" }],
  });
}

export async function sendAppointmentRescheduleEmail({
  userEmail,
  patientName,
  doctorName,
  oldDate,
  oldTime,
  newDate,
  newTime,
  appointmentType = "General Consultation",
  duration = "30 minutes",
}: {
  userEmail: string;
  patientName: string;
  doctorName: string;
  oldDate: string;
  oldTime: string;
  newDate: string;
  newTime: string;
  appointmentType?: string;
  duration?: string;
}) {
  const emailComponent = React.createElement(AppointmentRescheduleEmail, {
    patientName,
    doctorName,
    oldDate,
    oldTime,
    newDate,
    newTime,
    appointmentType,
    duration,
  });

  const html = await render(emailComponent);
  const text = `DentWise - Appointment Rescheduled

Hi ${patientName},

Your dental appointment has been rescheduled.

Previous Appointment:
Date: ${oldDate}
Time: ${oldTime}

New Appointment:
Doctor: ${doctorName}
Appointment Type: ${appointmentType}
Date: ${newDate}
Time: ${newTime}
Duration: ${duration}

Please arrive 15 minutes early for your appointment.
View your appointments: ${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/appointments
`;

  return sendEmail({
    to: userEmail,
    subject: "Appointment Rescheduled - DentWise",
    html,
    text,
    tags: [{ name: "category", value: "appointment_reschedule" }],
  });
}

export async function sendInvoiceEmail({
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
  tax = 0,
  discount = 0,
  total,
  paymentStatus,
}: {
  userEmail: string;
  invoiceNumber: string;
  patientName: string;
  patientEmail: string;
  invoiceDate: string;
  dueDate: string;
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }>;
  subtotal: number;
  tax?: number;
  discount?: number;
  total: number;
  paymentStatus: "paid" | "pending" | "overdue";
}) {
  const emailComponent = React.createElement(InvoiceEmail, {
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
  });

  const html = await render(emailComponent);
  const text = `DentWise - Invoice #${invoiceNumber}

Invoice Number: ${invoiceNumber}
Invoice Date: ${invoiceDate}
Due Date: ${dueDate}
Status: ${paymentStatus}

Bill To:
${patientName}
${patientEmail}

Appointment Details:
Doctor: ${doctorName}
Date: ${appointmentDate}
Time: ${appointmentTime}

Items:
${items.map((item) => `${item.description} - Qty: ${item.quantity} - ${item.unitPrice} - Total: ${item.total}`).join("\n")}

Subtotal: $${subtotal.toFixed(2)}
${tax > 0 ? `Tax: $${tax.toFixed(2)}` : ""}
${discount > 0 ? `Discount: -$${discount.toFixed(2)}` : ""}
Total: $${total.toFixed(2)}

${paymentStatus === "pending" ? `Pay now: ${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/appointments` : ""}
`;

  return sendEmail({
    to: userEmail,
    subject: `Invoice #${invoiceNumber} - DentWise`,
    html,
    text,
    tags: [{ name: "category", value: "invoice" }],
  });
}

