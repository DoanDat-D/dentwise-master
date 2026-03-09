import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { bookAppointment } from "@/lib/actions/appointments";
import { getAvailableDoctors } from "@/lib/actions/doctors";
import { getBookedTimeSlots } from "@/lib/actions/appointments";
import { getAvailableTimeSlots, getNext5Days } from "@/lib/utils";

// GET: Get available doctors and time slots for VAPI
export async function GET(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const doctorId = searchParams.get("doctorId");
    const date = searchParams.get("date");

    // If doctorId and date provided, get available time slots
    if (doctorId && date) {
      const bookedSlots = await getBookedTimeSlots(doctorId, date);
      const allSlots = getAvailableTimeSlots();
      const availableSlots = allSlots.filter((slot) => !bookedSlots.includes(slot));

      return NextResponse.json({
        availableTimeSlots: availableSlots,
        bookedTimeSlots: bookedSlots,
      });
    }

    // Otherwise, return available doctors and dates
    const doctors = await getAvailableDoctors();
    const availableDates = getNext5Days();

    return NextResponse.json({
      doctors: doctors.map((doctor) => ({
        id: doctor.id,
        name: doctor.name,
        speciality: doctor.speciality,
        email: doctor.email,
        phone: doctor.phone,
      })),
      availableDates,
    });
  } catch (error: any) {
    console.error("Error in VAPI book-appointment GET:", error);
    return NextResponse.json(
      { error: "Failed to fetch appointment data", message: error.message },
      { status: 500 }
    );
  }
}

// POST: Book appointment from VAPI
export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { doctorId, doctorName, date, time, reason } = body;

    let finalDoctorId: string | null = doctorId || null;

    // Allow booking by doctorName if doctorId is not provided
    if (!finalDoctorId && doctorName) {
      const doctors = await getAvailableDoctors();
      const normalized = (doctorName as string).toLowerCase().trim();
      const matchedDoctor = doctors.find((doc) =>
        doc.name.toLowerCase().includes(normalized),
      );
      if (matchedDoctor) {
        finalDoctorId = matchedDoctor.id;
      }
    }

    // Validate required fields
    if (!finalDoctorId || !date || !time) {
      return NextResponse.json(
        { error: "Missing required fields: doctorId (or doctorName), date, and time are required" },
        { status: 400 }
      );
    }

    // Book the appointment
    const appointment = await bookAppointment({
      doctorId: finalDoctorId,
      date,
      time,
      reason: reason || "General Consultation",
    });

    return NextResponse.json({
      success: true,
      appointment: {
        id: appointment.id,
        doctorId: finalDoctorId,
        doctorName: appointment.doctorName,
        date: appointment.date,
        time: appointment.time,
        reason: appointment.reason,
      },
      message: `Appointment booked successfully with ${appointment.doctorName} on ${new Date(appointment.date).toLocaleDateString()} at ${appointment.time}`,
    });
  } catch (error: any) {
    console.error("Error booking appointment from VAPI:", error);
    return NextResponse.json(
      { error: "Failed to book appointment", message: error.message },
      { status: 500 }
    );
  }
}

