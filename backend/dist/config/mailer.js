"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendDriverRegistrationEmail = exports.sendVerificationEmailVerification = exports.sendVerificationEmail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const email = process.env.EMAIL_USER || "";
const password = process.env.EMAIL_PASSWORD || "";
if (!email || !password) {
    console.warn("Email configuration is missing. Email functionality may not work properly.");
}
const transporter = nodemailer_1.default.createTransport({
    service: "gmail",
    auth: {
        user: email, // Your email address
        pass: password, // Your email password or app-specific password
    },
});
const sendVerificationEmail = (email, verificationToken) => __awaiter(void 0, void 0, void 0, function* () {
    const mailOptions = {
        from: process.env.EMAIL_USER, // Sender address
        to: email, // Recipient address
        subject: "Password Reset Verification Code", // Email subject
        text: `Your verification code for password reset is: ${verificationToken}. This code will expire in 24 hours.`, // Plain text body
        html: `<p>Your verification code for password reset is: <strong>${verificationToken}</strong>. This code will expire in 24 hours.</p>`, // HTML body
    };
    try {
        yield transporter.sendMail(mailOptions);
        console.log("Verification email sent successfully");
    }
    catch (error) {
        console.error("Error sending verification email:", error);
        throw error;
    }
});
exports.sendVerificationEmail = sendVerificationEmail;
const sendVerificationEmailVerification = (email, verificationToken) => __awaiter(void 0, void 0, void 0, function* () {
    const mailOptions = {
        from: process.env.EMAIL_USER, // Sender address
        to: email, // Recipient address
        subject: "Email Verification Code", // Email subject
        text: `Your verification code for email is: ${verificationToken}. This code will expire in 24 hours.`, // Plain text body
        html: `<p>Your verification code for email verification is: <strong>${verificationToken}</strong>. This code will expire in 24 hours.</p>`, // HTML body
    };
    try {
        yield transporter.sendMail(mailOptions);
        console.log("Verification email sent successfully");
    }
    catch (error) {
        console.error("Error sending verification email:", error);
        throw error;
    }
});
exports.sendVerificationEmailVerification = sendVerificationEmailVerification;
const sendDriverRegistrationEmail = (driver, status, rejectionReason) => __awaiter(void 0, void 0, void 0, function* () {
    // Set subject and content based on status
    const subject = status === "accepted"
        ? "Congratulations! Your Driver Registration is Approved"
        : "Update on Your Driver Registration Application";
    // Create the HTML content based on status
    const htmlContent = status === "accepted"
        ? getAcceptedTemplate(driver.name)
        : getRejectedTemplate(driver.name, rejectionReason || "Your application did not meet our current requirements.");
    // Create the plain text version
    const textContent = status === "accepted"
        ? `Dear ${driver.name},\n\nCongratulations! Your driver registration has been approved. You can now log in to your account and start accepting rides.\n\nThank you for joining our platform.\n\nBest regards,\nThe Support Team`
        : `Dear ${driver.name},\n\nThank you for your interest in becoming a driver on our platform. After careful review, we regret to inform you that your application has been declined.\n\nReason: ${rejectionReason || "Your application did not meet our current requirements."}\n\nIf you have any questions or would like to reapply in the future, please contact our support team.\n\nBest regards,\nThe Support Team`;
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: driver.email,
        subject,
        text: textContent,
        html: htmlContent,
    };
    try {
        yield transporter.sendMail(mailOptions);
        console.log(`Driver registration ${status} email sent successfully to ${driver.email}`);
        return true;
    }
    catch (error) {
        console.error(`Error sending driver registration ${status} email:`, error);
        throw error;
    }
});
exports.sendDriverRegistrationEmail = sendDriverRegistrationEmail;
// Template for accepted drivers
const getAcceptedTemplate = (name) => {
    return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Registration Approved</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .container {
          border: 1px solid #e0e0e0;
          border-radius: 5px;
          padding: 20px;
        }
        .header {
          text-align: center;
          padding-bottom: 15px;
          border-bottom: 1px solid #e0e0e0;
        }
        .content {
          padding: 20px 0;
        }
        .footer {
          text-align: center;
          padding-top: 15px;
          border-top: 1px solid #e0e0e0;
          font-size: 12px;
          color: #777;
        }
        .status-badge {
          background-color: #4CAF50;
          color: white;
          padding: 8px 15px;
          border-radius: 4px;
          display: inline-block;
          font-weight: bold;
        }
        .next-steps {
          background-color: #f9f9f9;
          padding: 15px;
          border-radius: 4px;
          margin: 20px 0;
        }
        .button {
          background-color: #4CAF50;
          color: white;
          padding: 10px 20px;
          text-decoration: none;
          border-radius: 4px;
          display: inline-block;
          margin-top: 10px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h2>Driver Registration Status</h2>
          <div class="status-badge">APPROVED</div>
        </div>
        <div class="content">
          <p>Dear ${name},</p>
          <p>Congratulations! We're pleased to inform you that your application to become a driver on our platform has been <strong>approved</strong>.</p>
          
          <div class="next-steps">
            <h3>Next Steps:</h3>
            <ol>
              <li>Log in to your driver account</li>
              <li>Complete your profile information</li>
              <li>Set your availability</li>
              <li>Start accepting ride requests</li>
            </ol>
          </div>
          
          <p>We're excited to have you join our team of professional drivers. If you have any questions or need assistance, please don't hesitate to contact our support team.</p>
          
          <center><a href="#" class="button">Go to Driver Dashboard</a></center>
        </div>
        <div class="footer">
          <p>This is an automated message. Please do not reply to this email.</p>
          <p>&copy; ${new Date().getFullYear()} Your Company Name. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};
// Template for rejected drivers
const getRejectedTemplate = (name, reason) => {
    return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Registration Status Update</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .container {
          border: 1px solid #e0e0e0;
          border-radius: 5px;
          padding: 20px;
        }
        .header {
          text-align: center;
          padding-bottom: 15px;
          border-bottom: 1px solid #e0e0e0;
        }
        .content {
          padding: 20px 0;
        }
        .footer {
          text-align: center;
          padding-top: 15px;
          border-top: 1px solid #e0e0e0;
          font-size: 12px;
          color: #777;
        }
        .status-badge {
          background-color: #f44336;
          color: white;
          padding: 8px 15px;
          border-radius: 4px;
          display: inline-block;
          font-weight: bold;
        }
        .reason-box {
          background-color: #f9f9f9;
          padding: 15px;
          border-radius: 4px;
          margin: 20px 0;
          border-left: 4px solid #f44336;
        }
        .contact-us {
          background-color: #f9f9f9;
          padding: 15px;
          border-radius: 4px;
          margin: 20px 0;
        }
        .button {
          background-color: #2196F3;
          color: white;
          padding: 10px 20px;
          text-decoration: none;
          border-radius: 4px;
          display: inline-block;
          margin-top: 10px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h2>Driver Registration Status</h2>
          <div class="status-badge">NOT APPROVED</div>
        </div>
        <div class="content">
          <p>Dear ${name},</p>
          <p>Thank you for your interest in becoming a driver on our platform. After careful review of your application, we regret to inform you that we are unable to approve your registration at this time.</p>
          
          <div class="reason-box">
            <h3>Reason:</h3>
            <p>${reason}</p>
          </div>
          
          <p>We appreciate your understanding and encourage you to address the issues mentioned above if you wish to reapply in the future.</p>
          
          <div class="contact-us">
            <h3>Questions?</h3>
            <p>If you believe there has been an error or would like more information about our decision, please contact our support team.</p>
            <p><strong>Contact Support:</strong> <a href="tel:+1234567890">+1234567890</a></p>
          </div>
        </div>
        <div class="footer">
          <p>This is an automated message. Please do not reply to this email.</p>
          <p>&copy; ${new Date().getFullYear()} Your Company Name. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};
