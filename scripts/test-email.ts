import nodemailer from "nodemailer";
import dotenv from "dotenv";

// Load environment variables from .env file
dotenv.config();

async function main() {
    console.log("📧 Testing Email Configuration...");
    console.log(`User: ${process.env.EMAIL_USER}`);

    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD,
        },
    });

    try {
        // 1. Verify Connection
        console.log("Validating connection...");
        await transporter.verify();
        console.log("✅ Connection successful!");

        // 2. Send Test Email
        console.log("Sending test email...");
        const info = await transporter.sendMail({
            from: process.env.EMAIL_FROM,
            to: process.env.EMAIL_USER, // Send to self
            subject: "Test Email from Bimbel Osean (Localhost)",
            text: "If you receive this, your email configuration is working correctly!",
            html: "<h3>It Works! 🎉</h3><p>This is a test email from your local Bimbel Osean application.</p>",
        });

        console.log("✅ Email sent successfully!");
        console.log(`Message ID: ${info.messageId}`);
    } catch (error) {
        console.error("❌ Email Test Failed:");
        if (error instanceof Error) {
            console.error(error.message);

            if (error.message.includes("Username and Password not accepted")) {
                console.log("\n💡 POSSIBLE FIX: You are likely using your regular Gmail password.");
                console.log("   Gmail requires an 'App Password' for external apps.");
                console.log("   Go to: https://myaccount.google.com/apppasswords");
            }
        } else {
            console.error(error);
        }
    }
}

main();
