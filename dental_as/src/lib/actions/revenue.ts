"use server";

import { prisma } from "../prisma";
import { startOfMonth, endOfMonth, startOfYear, endOfYear } from "date-fns";

// Pricing based on appointment type/reason
const APPOINTMENT_PRICING: Record<string, number> = {
  "General Consultation": 50,
  "Teeth Cleaning": 75,
  "Routine Checkup": 60,
  "Emergency Visit": 150,
  "General consultation": 50,
  "Teeth cleaning": 75,
  "Routine checkup": 60,
  "Emergency visit": 150,
};

// Default price if appointment type not found
const DEFAULT_PRICE = 50;

function getAppointmentPrice(reason: string | null | undefined): number {
  if (!reason) return DEFAULT_PRICE;
  return APPOINTMENT_PRICING[reason] || DEFAULT_PRICE;
}

interface RevenueStats {
  currentMonth: {
    confirmed: number;
    completed: number;
    total: number;
  };
  currentYear: {
    confirmed: number;
    completed: number;
    total: number;
  };
  monthlyBreakdown: Array<{
    month: string;
    confirmed: number;
    completed: number;
    total: number;
  }>;
}

export async function getRevenueStats(): Promise<RevenueStats> {
  try {
    const now = new Date();
    const currentMonthStart = startOfMonth(now);
    const currentMonthEnd = endOfMonth(now);
    
    // Set date range from December 23, 2025 to December 31, 2026
    const periodStart = new Date("2025-12-23");
    const periodEnd = new Date("2026-12-31T23:59:59");

    // Get all confirmed and completed appointments for the period (Dec 2025 - Dec 2026)
    const appointments = await prisma.appointment.findMany({
      where: {
        date: {
          gte: periodStart,
          lte: periodEnd,
        },
        status: {
          in: ["CONFIRMED", "COMPLETED"],
        },
      },
      select: {
        date: true,
        status: true,
        reason: true,
      },
    });

    // Calculate current month revenue
    const currentMonthAppointments = appointments.filter(
      (apt) =>
        apt.date >= currentMonthStart &&
        apt.date <= currentMonthEnd
    );

    const currentMonthConfirmed = currentMonthAppointments
      .filter((apt) => apt.status === "CONFIRMED")
      .reduce((sum, apt) => sum + getAppointmentPrice(apt.reason), 0);

    const currentMonthCompleted = currentMonthAppointments
      .filter((apt) => apt.status === "COMPLETED")
      .reduce((sum, apt) => sum + getAppointmentPrice(apt.reason), 0);

    // Calculate period revenue (Dec 2025 - Dec 2026)
    const periodConfirmed = appointments
      .filter((apt) => apt.status === "CONFIRMED")
      .reduce((sum, apt) => sum + getAppointmentPrice(apt.reason), 0);

    const periodCompleted = appointments
      .filter((apt) => apt.status === "COMPLETED")
      .reduce((sum, apt) => sum + getAppointmentPrice(apt.reason), 0);

    // Monthly breakdown from December 2025 to December 2026 (13 months)
    const monthlyBreakdown: Array<{
      month: string;
      confirmed: number;
      completed: number;
      total: number;
    }> = [];

    // Generate breakdown from Dec 2025 to Dec 2026
    const startYear = 2025;
    const startMonth = 11; // December (0-indexed)
    const endYear = 2026;
    const endMonth = 11; // December (0-indexed)
    
    let currentDate = new Date(startYear, startMonth, 23); // Start from Dec 23, 2025
    
    while (currentDate <= periodEnd) {
      const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 
        currentDate.getMonth() === startMonth && currentDate.getFullYear() === startYear ? 23 : 1);
      const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59);
      
      // For December 2026, end on the 31st
      if (currentDate.getFullYear() === endYear && currentDate.getMonth() === endMonth) {
        monthEnd.setDate(31);
      }
      
      // Clamp to period boundaries
      if (monthStart < periodStart) monthStart.setTime(periodStart.getTime());
      if (monthEnd > periodEnd) monthEnd.setTime(periodEnd.getTime());

      const monthAppointments = appointments.filter(
        (apt) => apt.date >= monthStart && apt.date <= monthEnd
      );

      const confirmed = monthAppointments
        .filter((apt) => apt.status === "CONFIRMED")
        .reduce((sum, apt) => sum + getAppointmentPrice(apt.reason), 0);

      const completed = monthAppointments
        .filter((apt) => apt.status === "COMPLETED")
        .reduce((sum, apt) => sum + getAppointmentPrice(apt.reason), 0);

      monthlyBreakdown.push({
        month: monthStart.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
        confirmed,
        completed,
        total: confirmed + completed,
      });

      // Move to next month
      currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
      
      // Break if we've passed the end period
      if (currentDate > periodEnd) break;
    }

    return {
      currentMonth: {
        confirmed: currentMonthConfirmed,
        completed: currentMonthCompleted,
        total: currentMonthConfirmed + currentMonthCompleted,
      },
      currentYear: {
        confirmed: periodConfirmed,
        completed: periodCompleted,
        total: periodConfirmed + periodCompleted,
      },
      monthlyBreakdown,
    };
  } catch (error: any) {
    console.error("Error calculating revenue stats:", error);
    return {
      currentMonth: { confirmed: 0, completed: 0, total: 0 },
      currentYear: { confirmed: 0, completed: 0, total: 0 },
      monthlyBreakdown: [],
    };
  }
}

