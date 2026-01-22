import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTokenFromHeader, verifyToken } from "@/lib/jwt";

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    const token = getTokenFromHeader(authHeader);
    if (!token) {
      return NextResponse.json(
        { error: "Token diperlukan" },
        { status: 401 }
      );
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        { error: "Token tidak valid" },
        { status: 401 }
      );
    }

    // Get payment ID from query
    const { searchParams } = new URL(req.url);
    const paymentId = searchParams.get("id");

    if (!paymentId) {
      return NextResponse.json(
        { error: "Payment ID diperlukan" },
        { status: 400 }
      );
    }

    // Get payment with all details
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        registration: {
          include: {
            bimbelPackage: true,
            user: true,
          },
        },
      },
    });

    if (!payment) {
      return NextResponse.json(
        { error: "Pembayaran tidak ditemukan" },
        { status: 404 }
      );
    }

    // Check if user owns this payment
    if (payment.userId !== payload.userId) {
      return NextResponse.json(
        { error: "Akses ditolak" },
        { status: 403 }
      );
    }

    // Format data
    const invoiceDate = payment.createdAt.toLocaleDateString("id-ID", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const paidDate = payment.paidAt
      ? payment.paidAt.toLocaleDateString("id-ID", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : "-";

    const invoiceNumber = `INV-${payment.id.slice(0, 8).toUpperCase()}-${payment.createdAt.getFullYear()}`;

    // Generate HTML invoice
    const invoiceHtml = `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Invoice - ${invoiceNumber}</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: #f5f5f5;
            padding: 20px;
          }
          .container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 40px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 40px;
            border-bottom: 2px solid #2563eb;
            padding-bottom: 20px;
          }
          .logo-section h1 {
            color: #2563eb;
            font-size: 24px;
            margin-bottom: 5px;
          }
          .logo-section p {
            color: #666;
            font-size: 12px;
          }
          .invoice-info {
            text-align: right;
          }
          .invoice-info h2 {
            color: #2563eb;
            font-size: 18px;
            margin-bottom: 10px;
          }
          .invoice-info p {
            color: #666;
            font-size: 12px;
            margin: 3px 0;
          }
          .section {
            margin-bottom: 30px;
          }
          .section-title {
            font-size: 12px;
            font-weight: bold;
            color: #333;
            text-transform: uppercase;
            margin-bottom: 10px;
            padding-bottom: 8px;
            border-bottom: 1px solid #e5e7eb;
          }
          .info-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 6px;
            font-size: 13px;
          }
          .info-label {
            color: #666;
            flex: 1;
          }
          .info-value {
            color: #333;
            font-weight: 500;
            text-align: right;
            flex: 1;
          }
          .status-badge {
            display: inline-block;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: bold;
            margin-top: 8px;
          }
          .status-success {
            background: #dcfce7;
            color: #166534;
          }
          .status-pending {
            background: #fef3c7;
            color: #92400e;
          }
          .items-table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
            font-size: 13px;
          }
          .items-table th {
            background: #f3f4f6;
            padding: 12px;
            text-align: left;
            font-weight: 600;
            border-bottom: 2px solid #e5e7eb;
          }
          .items-table td {
            padding: 12px;
            border-bottom: 1px solid #e5e7eb;
          }
          .items-table tr:last-child td {
            border-bottom: 2px solid #e5e7eb;
          }
          .total-row {
            display: flex;
            justify-content: flex-end;
            margin-top: 20px;
            padding-top: 20px;
          }
          .total-section {
            width: 250px;
          }
          .total-line {
            display: flex;
            justify-content: space-between;
            margin-bottom: 8px;
            font-size: 13px;
          }
          .total-line.final {
            border-top: 2px solid #2563eb;
            padding-top: 8px;
            font-size: 16px;
            font-weight: bold;
            color: #2563eb;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            text-align: center;
            font-size: 11px;
            color: #999;
          }
          .note {
            background: #f0f9ff;
            border-left: 4px solid #2563eb;
            padding: 12px;
            margin: 20px 0;
            font-size: 12px;
            color: #1e40af;
          }
          @media print {
            body { padding: 0; background: white; }
            .container { box-shadow: none; }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo-section">
              <h1>🎓 OSEAN</h1>
              <p>Bimbel OSEAN - Persiapan TNI, POLRI & Kedinasan</p>
            </div>
            <div class="invoice-info">
              <h2>BUKTI PEMBAYARAN</h2>
              <p><strong>${invoiceNumber}</strong></p>
              <p>Tanggal: ${invoiceDate}</p>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Data Siswa</div>
            <div class="info-row">
              <span class="info-label">Nama</span>
              <span class="info-value">${payment.registration.fullName}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Email</span>
              <span class="info-value">${payment.registration.email}</span>
            </div>
            <div class="info-row">
              <span class="info-label">No. Telepon</span>
              <span class="info-value">${payment.registration.phone}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Sekolah</span>
              <span class="info-value">${payment.registration.schoolName}</span>
            </div>
          </div>

          <table class="items-table">
            <thead>
              <tr>
                <th>Deskripsi</th>
                <th style="text-align: right; width: 100px;">Harga</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>${payment.registration.bimbelPackage.name}</strong><br>
                  <span style="color: #666; font-size: 11px;">${payment.registration.bimbelPackage.type}</span>
                </td>
                <td style="text-align: right; font-weight: 600;">
                  Rp ${payment.amount.toLocaleString("id-ID")}
                </td>
              </tr>
            </tbody>
          </table>

          <div class="total-row">
            <div class="total-section">
              <div class="total-line">
                <span>Subtotal</span>
                <span>Rp ${payment.amount.toLocaleString("id-ID")}</span>
              </div>
              <div class="total-line">
                <span>Pajak</span>
                <span>Rp 0</span>
              </div>
              <div class="total-line final">
                <span>Total Pembayaran</span>
                <span>Rp ${payment.amount.toLocaleString("id-ID")}</span>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Status Pembayaran</div>
            <div class="info-row">
              <span class="info-label">Metode Pembayaran</span>
              <span class="info-value">Midtrans (${payment.paymentMethod || "Card/Bank Transfer"})</span>
            </div>
            <div class="info-row">
              <span class="info-label">Tanggal Pembayaran</span>
              <span class="info-value">${paidDate}</span>
            </div>
            <div class="info-row">
              <span class="info-label">No. Referensi</span>
              <span class="info-value">${payment.midtransOrderId}</span>
            </div>
            <div>
              <span class="status-badge status-${payment.status === "SUCCESS" ? "success" : "pending"}">
                ${payment.status === "SUCCESS" ? "✅ LUNAS" : "⏳ MENUNGGU"}
              </span>
            </div>
          </div>

          ${payment.status === "SUCCESS"
            ? `
            <div class="note">
              ✅ Pembayaran Anda telah berhasil diproses. Status pendaftaran sedang diverifikasi oleh tim admin.
              Anda akan menerima email notifikasi ketika proses verifikasi selesai.
            </div>
            `
            : `
            <div class="note">
              ⏳ Pembayaran Anda masih dalam proses. Silakan tunggu hingga pembayaran dikonfirmasi.
            </div>
            `
          }

          <div class="footer">
            <p>Bukti pembayaran ini adalah dokumen resmi dari Bimbel OSEAN. Harap simpan dengan baik.</p>
            <p>Dicetak pada: ${new Date().toLocaleDateString("id-ID", {
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return new NextResponse(invoiceHtml, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Disposition": `inline; filename="Invoice-${invoiceNumber}.html"`,
      },
    });
  } catch (error) {
    console.error("Invoice error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan" },
      { status: 500 }
    );
  }
}
