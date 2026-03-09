import React from "react";
import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";

interface AppointmentRescheduleEmailProps {
  patientName: string;
  doctorName: string;
  oldDate: string;
  oldTime: string;
  newDate: string;
  newTime: string;
  appointmentType: string;
  duration: string;
}

function AppointmentRescheduleEmail({
  patientName,
  doctorName,
  oldDate,
  oldTime,
  newDate,
  newTime,
  appointmentType,
  duration,
}: AppointmentRescheduleEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Your dental appointment has been rescheduled</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={logoContainer}>
            <Img
              src="https://i.ibb.co.com/tRy6cC2/logo.png"
              width="50"
              height="50"
              alt="DentWise"
              style={logo}
            />
            <Text style={logoText}>DentWise</Text>
          </Section>

          <Heading style={h1}>Appointment Rescheduled</Heading>

          <Text style={text}>Hi {patientName},</Text>

          <Text style={text}>
            Your dental appointment has been rescheduled. Here are the updated details:
          </Text>

          <Section style={oldAppointmentBox}>
            <Text style={sectionTitle}>Previous Appointment</Text>
            <Text style={detailLabel}>Date</Text>
            <Text style={detailValue}>{oldDate}</Text>
            <Text style={detailLabel}>Time</Text>
            <Text style={detailValue}>{oldTime}</Text>
          </Section>

          <Section style={newAppointmentBox}>
            <Text style={sectionTitle}>New Appointment</Text>
            <Text style={detailLabel}>Doctor</Text>
            <Text style={detailValue}>{doctorName}</Text>
            <Text style={detailLabel}>Appointment Type</Text>
            <Text style={detailValue}>{appointmentType}</Text>
            <Text style={detailLabel}>Date</Text>
            <Text style={detailValue}>{newDate}</Text>
            <Text style={detailLabel}>Time</Text>
            <Text style={detailValue}>{newTime}</Text>
            <Text style={detailLabel}>Duration</Text>
            <Text style={detailValue}>{duration}</Text>
          </Section>

          <Text style={text}>
            Please arrive 15 minutes early for your appointment. If you need to make any changes, please contact us at least 24 hours in advance.
          </Text>

          <Section style={buttonContainer}>
            <Link
              style={button}
              href={(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000") + "/appointments"}
            >
              View My Appointments
            </Link>
          </Section>

          <Text style={footer}>
            Best regards,
            <br />
            The DentWise Team
          </Text>

          <Text style={footerText}>
            If you have any questions, please contact us at {(process.env.CONTACT_EMAIL || process.env.RESEND_REPLY_TO_EMAIL || "support@dentwise.com")}
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export default AppointmentRescheduleEmail;

const main = {
  backgroundColor: "#ffffff",
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
};

const container = {
  margin: "0 auto",
  padding: "20px 0 48px",
  maxWidth: "560px",
};

const logoContainer = {
  textAlign: "center" as const,
  marginBottom: "32px",
};

const logo = {
  borderRadius: "8px",
  display: "inline",
  verticalAlign: "middle",
};

const logoText = {
  fontSize: "20px",
  fontWeight: "bold",
  color: "#2563eb",
  margin: "0",
  display: "inline",
  marginLeft: "12px",
};

const h1 = {
  color: "#1f2937",
  fontSize: "24px",
  fontWeight: "bold",
  textAlign: "center" as const,
  margin: "30px 0",
};

const text = {
  color: "#374151",
  fontSize: "16px",
  lineHeight: "26px",
  margin: "16px 0",
};

const oldAppointmentBox = {
  backgroundColor: "#fef2f2",
  border: "1px solid #fecaca",
  borderRadius: "8px",
  padding: "20px",
  margin: "24px 0",
};

const newAppointmentBox = {
  backgroundColor: "#f0fdf4",
  border: "1px solid #86efac",
  borderRadius: "8px",
  padding: "24px",
  margin: "24px 0",
};

const sectionTitle = {
  color: "#1f2937",
  fontSize: "18px",
  fontWeight: "bold",
  margin: "0 0 16px 0",
};

const detailLabel = {
  color: "#6b7280",
  fontSize: "14px",
  fontWeight: "500",
  margin: "8px 0 4px 0",
};

const detailValue = {
  color: "#1f2937",
  fontSize: "16px",
  fontWeight: "600",
  margin: "0 0 16px 0",
};

const buttonContainer = {
  textAlign: "center" as const,
  margin: "32px 0",
};

const button = {
  backgroundColor: "#2563eb",
  borderRadius: "6px",
  color: "#ffffff",
  fontSize: "16px",
  fontWeight: "600",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "inline-block",
  padding: "12px 24px",
};

const footer = {
  color: "#374151",
  fontSize: "16px",
  lineHeight: "26px",
  margin: "32px 0 16px 0",
};

const footerText = {
  color: "#6b7280",
  fontSize: "14px",
  lineHeight: "24px",
  margin: "16px 0 0 0",
  textAlign: "center" as const,
};

