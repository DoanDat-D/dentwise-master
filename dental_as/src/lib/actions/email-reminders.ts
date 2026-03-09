"use server";

import { prisma } from "../prisma";
import { sendAppointmentReminderEmail } from "../email-service";
import { format, addDays } from "date-fns";

/**
 * Send reminder emails for appointments scheduled for tomorrow
 * This function should be called by a cron job or scheduled task
 */
export async function sendAppointmentReminders() {
  try {
    // Get all confirmed appointments scheduled for tomorrow
    const tomorrow = addDays(new Date(), 1);
    const tomorrowStart = new Date(tomorrow);
    tomorrowStart.setHours(0, 0, 0, 0);
    
    const tomorrowEnd = new Date(tomorrow);
    tomorrowEnd.setHours(23, 59, 59, 999);

    const appointments = await prisma.appointment.findMany({
      where: {
        status: "CONFIRMED",
        date: {
          gte: tomorrowStart,
          lte: tomorrowEnd,
        },
      },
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

    console.log(`Found ${appointments.length} appointments to send reminders for`);

    const results = await Promise.allSettled(
      appointments.map(async (appointment) => {
        try {
          const appointmentDate = appointment.date instanceof Date
            ? format(appointment.date, "MMMM dd, yyyy")
            : appointment.date;

          const patientName = `${appointment.user.firstName || ""} ${appointment.user.lastName || ""}`.trim() || "Patient";

          const result = await sendAppointmentReminderEmail({
            userEmail: appointment.user.email,
            patientName,
            doctorName: appointment.doctor.name,
            appointmentDate,
            appointmentTime: appointment.time,
            appointmentType: appointment.reason || "General Consultation",
            duration: `${appointment.duration} minutes`,
          });

          if (result.success) {
            console.log(`✅ Reminder sent to ${appointment.user.email} for appointment on ${appointmentDate}`);
            return { success: true, appointmentId: appointment.id, email: appointment.user.email };
          } else {
            console.error(`❌ Failed to send reminder to ${appointment.user.email}:`, result.error);
            return { success: false, appointmentId: appointment.id, email: appointment.user.email, error: result.error };
          }
        } catch (error: any) {
          console.error(`❌ Error sending reminder for appointment ${appointment.id}:`, error);
          return { success: false, appointmentId: appointment.id, error: error.message };
        }
      })
    );

    const successful = results.filter((r) => r.status === "fulfilled" && r.value.success).length;
    const failed = results.length - successful;

    return {
      success: true,
      total: appointments.length,
      successful,
      failed,
      results: results.map((r) => r.status === "fulfilled" ? r.value : { success: false, error: "Promise rejected" }),
    };
  } catch (error: any) {
    console.error("Error in sendAppointmentReminders:", error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Send reminder for a specific appointment
 */
export async function sendSingleAppointmentReminder(appointmentId: string) {
  try {
    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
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

    if (appointment.status !== "CONFIRMED") {
      return { success: false, error: "Appointment is not confirmed" };
    }

    const appointmentDate = appointment.date instanceof Date
      ? format(appointment.date, "MMMM dd, yyyy")
      : appointment.date;

    const patientName = `${appointment.user.firstName || ""} ${appointment.user.lastName || ""}`.trim() || "Patient";

    const result = await sendAppointmentReminderEmail({
      userEmail: appointment.user.email,
      patientName,
      doctorName: appointment.doctor.name,
      appointmentDate,
      appointmentTime: appointment.time,
      appointmentType: appointment.reason || "General Consultation",
      duration: `${appointment.duration} minutes`,
    });

    return result;
  } catch (error: any) {
    console.error("Error sending single appointment reminder:", error);
    return { success: false, error: error.message };
  }
}

