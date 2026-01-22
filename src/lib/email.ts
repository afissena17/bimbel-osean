import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export interface EmailTemplate {
  subject: string;
  html: string;
}

// Template: Registrasi Berhasil
export const registrationSuccessTemplate = (fullName: string, email: string, bimbelPackage: string): EmailTemplate => ({
  subject: "✅ Pendaftaran Berhasil - Bimbel OSEAN",
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1>Selamat! 🎉</h1>
        <p style="margin: 0; font-size: 18px;">Pendaftaran Anda Berhasil</p>
      </div>
      <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
        <p>Halo <strong>${fullName}</strong>,</p>
        <p>Terima kasih telah mendaftar di <strong>Bimbel OSEAN</strong>!</p>
        
        <div style="background: white; border: 1px solid #e5e7eb; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #2563eb;">Detail Pendaftaran</h3>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Paket Bimbel:</strong> ${bimbelPackage}</p>
        </div>

        <p style="color: #666;">
          Langkah selanjutnya adalah melakukan pembayaran. Silakan masuk ke dashboard Anda dan lanjutkan pembayaran.
        </p>

        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.NEXT_PUBLIC_API_URL}/dashboard" 
             style="background: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Lanjut ke Dashboard
          </a>
        </div>

        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
        <p style="font-size: 12px; color: #999; margin: 0;">
          Jika ada pertanyaan, silakan hubungi admin kami di ${process.env.ADMIN_EMAIL}
        </p>
      </div>
    </div>
  `,
});

// Template: Pembayaran Berhasil
export const paymentSuccessTemplate = (fullName: string, amount: number, packageName: string): EmailTemplate => ({
  subject: "✅ Pembayaran Berhasil - Bimbel OSEAN",
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1>Pembayaran Berhasil! ✅</h1>
        <p style="margin: 0; font-size: 18px;">Transaksi Anda Telah Diproses</p>
      </div>
      <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
        <p>Halo <strong>${fullName}</strong>,</p>
        <p>Pembayaran Anda telah berhasil diproses!</p>
        
        <div style="background: white; border: 1px solid #e5e7eb; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #10b981;">Rincian Pembayaran</h3>
          <p><strong>Paket:</strong> ${packageName}</p>
          <p><strong>Jumlah Pembayaran:</strong> <span style="color: #10b981; font-size: 20px; font-weight: bold;">Rp ${amount.toLocaleString("id-ID")}</span></p>
          <p style="color: #666; font-size: 12px; margin: 0;">
            Invoice dan receipt sudah dikirim ke email ini.
          </p>
        </div>

        <p style="color: #666;">
          Pendaftaran Anda sedang diverifikasi oleh tim admin. Anda akan menerima email notifikasi ketika sudah diverifikasi.
        </p>

        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.NEXT_PUBLIC_API_URL}/dashboard" 
             style="background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Lihat Status Pendaftaran
          </a>
        </div>

        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
        <p style="font-size: 12px; color: #999; margin: 0;">
          Terima kasih telah memilih Bimbel OSEAN!
        </p>
      </div>
    </div>
  `,
});

// Template: Verifikasi Berhasil
export const verificationSuccessTemplate = (fullName: string): EmailTemplate => ({
  subject: "✅ Pendaftaran Terverifikasi - Bimbel OSEAN",
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1>Selamat! 🎊</h1>
        <p style="margin: 0; font-size: 18px;">Pendaftaran Anda Sudah Terverifikasi</p>
      </div>
      <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
        <p>Halo <strong>${fullName}</strong>,</p>
        <p>Pendaftaran Anda telah diverifikasi oleh tim admin kami!</p>
        
        <div style="background: white; border-left: 4px solid #3b82f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0; color: #3b82f6; font-weight: bold;">Status: VERIFIED ✅</p>
          <p style="margin: 10px 0 0 0; color: #666; font-size: 14px;">
            Anda sudah bisa mengakses semua fitur pembelajaran dan materi bimbel.
          </p>
        </div>

        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.NEXT_PUBLIC_API_URL}/dashboard" 
             style="background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Mulai Belajar Sekarang
          </a>
        </div>

        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
        <p style="font-size: 12px; color: #999; margin: 0;">
          Semangat belajar! Kami siap membimbing Anda menuju kesuksesan! 🚀
        </p>
      </div>
    </div>
  `,
});

// Template: Reset Password
export const resetPasswordTemplate = (email: string, resetLink: string): EmailTemplate => ({
  subject: "🔑 Reset Password - Bimbel OSEAN",
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #ef4444 0%, #b91c1c 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1>Lupa Password?</h1>
        <p style="margin: 0; font-size: 18px;">Jangan khawatir, kami akan membantu Anda.</p>
      </div>
      <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
        <p>Halo,</p>
        <p>Kami menerima permintaan untuk mereset password akun Bimbel OSEAN untuk email: <strong>${email}</strong>.</p>
        
        <p>Silakan klik tombol di bawah ini untuk membuat password baru:</p>

        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetLink}" 
             style="background: #ef4444; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Reset Password
          </a>
        </div>
        
        <p style="color: #666; font-size: 14px;">
          Atau copy-paste link berikut ke browser Anda:<br>
          <a href="${resetLink}" style="color: #ef4444;">${resetLink}</a>
        </p>

        <p style="color: #666; font-size: 12px;">
          Link ini akan kadaluarsa dalam 1 jam. Jika Anda tidak meminta reset password, abaikan email ini.
        </p>

        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
        <p style="font-size: 12px; color: #999; margin: 0;">
          Bimbel OSEAN Team
        </p>
      </div>
    </div>
  `,
});

/**
 * Send email
 */
export async function sendEmail(to: string, template: EmailTemplate) {
  try {
    const result = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject: template.subject,
      html: template.html,
    });

    console.log("✅ Email sent successfully:", result.messageId);
    return result;
  } catch (error) {
    console.error("❌ Failed to send email:", error);
    throw error;
  }
}
