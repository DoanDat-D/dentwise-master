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
  Row,
  Column,
} from "@react-email/components";

interface InvoiceEmailProps {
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
}

function InvoiceEmail({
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
}: InvoiceEmailProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const statusColors = {
    paid: "#10b981",
    pending: "#f59e0b",
    overdue: "#ef4444",
  };

  const statusLabels = {
    paid: "Paid",
    pending: "Pending",
    overdue: "Overdue",
  };

  return (
    <Html>
      <Head />
      <Preview>Invoice #{invoiceNumber} from DentWise</Preview>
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

          <Heading style={h1}>Invoice</Heading>

          <Section style={invoiceHeader}>
            <Row>
              <Column>
                <Text style={label}>Invoice Number</Text>
                <Text style={value}>{invoiceNumber}</Text>
                <Text style={label}>Invoice Date</Text>
                <Text style={value}>{invoiceDate}</Text>
                <Text style={label}>Due Date</Text>
                <Text style={value}>{dueDate}</Text>
              </Column>
              <Column>
                <Text style={label}>Status</Text>
                <Text
                  style={{
                    ...statusBadge,
                    backgroundColor: statusColors[paymentStatus],
                  }}
                >
                  {statusLabels[paymentStatus]}
                </Text>
              </Column>
            </Row>
          </Section>

          <Section style={patientInfo}>
            <Text style={sectionTitle}>Bill To</Text>
            <Text style={text}>{patientName}</Text>
            <Text style={text}>{patientEmail}</Text>
          </Section>

          <Section style={appointmentInfo}>
            <Text style={sectionTitle}>Appointment Details</Text>
            <Text style={text}>Doctor: {doctorName}</Text>
            <Text style={text}>Date: {appointmentDate}</Text>
            <Text style={text}>Time: {appointmentTime}</Text>
          </Section>

          <Section style={tableContainer}>
            <Row style={tableHeader}>
              <Column style={tableCell}>
                <Text style={tableHeaderText}>Description</Text>
              </Column>
              <Column style={tableCell}>
                <Text style={tableHeaderText}>Qty</Text>
              </Column>
              <Column style={tableCell}>
                <Text style={tableHeaderText}>Unit Price</Text>
              </Column>
              <Column style={tableCell}>
                <Text style={tableHeaderText}>Total</Text>
              </Column>
            </Row>
            {items.map((item, index) => (
              <Row key={index} style={tableRow}>
                <Column style={tableCell}>
                  <Text style={tableText}>{item.description}</Text>
                </Column>
                <Column style={tableCell}>
                  <Text style={tableText}>{item.quantity}</Text>
                </Column>
                <Column style={tableCell}>
                  <Text style={tableText}>{formatCurrency(item.unitPrice)}</Text>
                </Column>
                <Column style={tableCell}>
                  <Text style={tableText}>{formatCurrency(item.total)}</Text>
                </Column>
              </Row>
            ))}
          </Section>

          <Section style={totalsContainer}>
            <Row>
              <Column style={totalsColumn}>
                <Text style={totalsLabel}>Subtotal:</Text>
              </Column>
              <Column style={totalsColumn}>
                <Text style={totalsValue}>{formatCurrency(subtotal)}</Text>
              </Column>
            </Row>
            {tax > 0 && (
              <Row>
                <Column style={totalsColumn}>
                  <Text style={totalsLabel}>Tax:</Text>
                </Column>
                <Column style={totalsColumn}>
                  <Text style={totalsValue}>{formatCurrency(tax)}</Text>
                </Column>
              </Row>
            )}
            {discount > 0 && (
              <Row>
                <Column style={totalsColumn}>
                  <Text style={totalsLabel}>Discount:</Text>
                </Column>
                <Column style={totalsColumn}>
                  <Text style={totalsValue}>-{formatCurrency(discount)}</Text>
                </Column>
              </Row>
            )}
            <Row style={totalRow}>
              <Column style={totalsColumn}>
                <Text style={totalLabel}>Total:</Text>
              </Column>
              <Column style={totalsColumn}>
                <Text style={totalValue}>{formatCurrency(total)}</Text>
              </Column>
            </Row>
          </Section>

          {paymentStatus === "pending" && (
            <Section style={buttonContainer}>
              <Link
                style={button}
                href={(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000") + "/appointments"}
              >
                Pay Now
              </Link>
            </Section>
          )}

          <Text style={footer}>
            Best regards,
            <br />
            The DentWise Team
          </Text>

          <Text style={footerText}>
            If you have any questions about this invoice, please contact us at {(process.env.CONTACT_EMAIL || process.env.RESEND_REPLY_TO_EMAIL || "support@dentwise.com")}
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export default InvoiceEmail;

const main = {
  backgroundColor: "#ffffff",
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
};

const container = {
  margin: "0 auto",
  padding: "20px 0 48px",
  maxWidth: "600px",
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
  margin: "8px 0",
};

const invoiceHeader = {
  backgroundColor: "#f9fafb",
  border: "1px solid #e5e7eb",
  borderRadius: "8px",
  padding: "20px",
  margin: "24px 0",
};

const label = {
  color: "#6b7280",
  fontSize: "14px",
  fontWeight: "500",
  margin: "4px 0",
};

const value = {
  color: "#1f2937",
  fontSize: "16px",
  fontWeight: "600",
  margin: "4px 0 12px 0",
};

const statusBadge = {
  color: "#ffffff",
  fontSize: "12px",
  fontWeight: "600",
  padding: "4px 12px",
  borderRadius: "4px",
  display: "inline-block",
  margin: "4px 0",
};

const patientInfo = {
  margin: "24px 0",
};

const appointmentInfo = {
  backgroundColor: "#f0f9ff",
  border: "1px solid #bae6fd",
  borderRadius: "8px",
  padding: "20px",
  margin: "24px 0",
};

const sectionTitle = {
  color: "#1f2937",
  fontSize: "18px",
  fontWeight: "bold",
  margin: "0 0 12px 0",
};

const tableContainer = {
  margin: "24px 0",
  border: "1px solid #e5e7eb",
  borderRadius: "8px",
  overflow: "hidden",
};

const tableHeader = {
  backgroundColor: "#f9fafb",
};

const tableRow = {
  borderTop: "1px solid #e5e7eb",
};

const tableCell = {
  padding: "12px",
  textAlign: "left" as const,
};

const tableHeaderText = {
  color: "#374151",
  fontSize: "14px",
  fontWeight: "600",
  margin: "0",
};

const tableText = {
  color: "#1f2937",
  fontSize: "14px",
  margin: "0",
};

const totalsContainer = {
  margin: "24px 0",
  padding: "20px",
  backgroundColor: "#f9fafb",
  borderRadius: "8px",
};

const totalsColumn = {
  padding: "8px 0",
};

const totalsLabel = {
  color: "#6b7280",
  fontSize: "14px",
  margin: "0",
  textAlign: "right" as const,
};

const totalsValue = {
  color: "#1f2937",
  fontSize: "14px",
  margin: "0",
  textAlign: "right" as const,
};

const totalRow = {
  borderTop: "2px solid #e5e7eb",
  marginTop: "8px",
  paddingTop: "8px",
};

const totalLabel = {
  color: "#1f2937",
  fontSize: "18px",
  fontWeight: "bold",
  margin: "0",
  textAlign: "right" as const,
};

const totalValue = {
  color: "#1f2937",
  fontSize: "18px",
  fontWeight: "bold",
  margin: "0",
  textAlign: "right" as const,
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

