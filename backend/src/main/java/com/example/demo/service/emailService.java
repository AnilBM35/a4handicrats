package com.example.demo.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import com.example.demo.model.Order;
import com.example.demo.model.User;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    // Send OTP email
    public void sendOtpEmail(String to, String otpCode) throws MessagingException {
        // ALWAYS log OTP to console for easy testing
        System.out.println("=================================================");
        System.out.println("📧 OTP EMAIL - CONSOLE MODE");
        System.out.println("=================================================");
        System.out.println("To: " + to);
        System.out.println("OTP Code: " + otpCode);
        System.out.println("Valid for: 5 minutes");
        System.out.println("=================================================");
        
        // Try to send email, but don't fail if it doesn't work
        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");

            helper.setFrom("A4 Handicraft <noreply@a4handicraft.com>");
            helper.setTo(to);
            helper.setSubject("Your A4 Handicraft OTP Code");
            
            String emailContent = "<html><body style='font-family: Arial, sans-serif;'>" +
                "<div style='max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;'>" +
                "<div style='text-align: center; margin-bottom: 20px;'>" +
                "<h1 style='color: #2563eb;'>A4 Handicraft</h1>" +
                "</div>" +
                "<h2 style='color: #333;'>Your OTP Code</h2>" +
                "<p style='color: #666; font-size: 16px;'>Thank you for signing up with A4 Handicraft!</p>" +
                "<div style='background-color: #f3f4f6; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;'>" +
                "<p style='color: #666; font-size: 14px; margin-bottom: 10px;'>Your verification code is:</p>" +
                "<h1 style='color: #2563eb; font-size: 36px; letter-spacing: 8px; margin: 10px 0;'>" + otpCode + "</h1>" +
                "</div>" +
                "<p style='color: #666; font-size: 14px;'>⏰ This code will expire in <strong>5 minutes</strong>.</p>" +
                "<p style='color: #666; font-size: 14px;'>If you didn't request this code, please ignore this email.</p>" +
                "<hr style='border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;'>" +
                "<p style='color: #999; font-size: 12px; text-align: center;'>© 2026 A4 Handicraft. All rights reserved.</p>" +
                "</div>" +
                "</body></html>";
            
            helper.setText(emailContent, true);

            mailSender.send(mimeMessage);
            System.out.println("✅ Email sent successfully to: " + to);
        } catch (Exception e) {
            // Log error but don't throw exception - allow console mode to work
            System.err.println("⚠️ Email sending failed (using console mode): " + e.getMessage());
            System.out.println("💡 TIP: Check backend console above for the OTP code");
            // Don't throw exception - OTP is already logged to console
        }
    }

    // Send order confirmation email
    public void sendOrderConfirmationEmail(User user, Order order) throws MessagingException {
        MimeMessage mimeMessage = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true);

        helper.setTo(user.getEmail());
        helper.setSubject("Order Confirmation - Order #" + order.getId());
        StringBuilder emailContent = new StringBuilder();
        emailContent.append("<h2>Order Confirmation</h2>")
                    .append("<p>Dear ").append(user.getUsername()).append(",</p>")
                    .append("<p>Thank you for your order! Your order has been successfully placed.</p>")
                    .append("<h3>Order Details:</h3>")
                    .append("<p>Order ID: ").append(order.getId()).append("</p>")
                    .append("<p>Total Amount: Rs.").append(order.getPayment().getAmount()).append("</p>")
                    .append("<p>Payment Method: ").append(order.getPayment().getPaymentMethod() != null ? order.getPayment().getPaymentMethod() : "Unknown").append("</p>")
                    .append("<p>Delivery Location: ").append(order.getDeliveryLocation()).append("</p>")
                    .append("<p>Status: ").append(order.getStatus()).append("</p>")
                    .append("<h4>Items Ordered:</h4>")
                    .append("<ul>");
        order.getOrderItems().forEach(item -> {
            emailContent.append("<li>")
                        .append(item.getFoodItem().getName())
                        .append(" (Quantity: ").append(item.getQuantity()).append(")")
                        .append("</li>");
        });
        emailContent.append("</ul>")
                    .append("<p>We will notify you once your order status changes.</p>")
                    .append("<p>Thank you for choosing us!</p>");

        helper.setText(emailContent.toString(), true);
        mailSender.send(mimeMessage);
    }

    // Send order cancellation email
    public void sendOrderCancellationEmail(User user, Order order) throws MessagingException {
        MimeMessage mimeMessage = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true);

        helper.setTo(user.getEmail());
        helper.setSubject("Order Cancellation - Order #" + order.getId());
        String emailContent = "<h2>Order Cancelled</h2>" +
                             "<p>Dear " + user.getUsername() + ",</p>" +
                             "<p>Your order with ID #" + order.getId() + " has been cancelled.</p>" +
                             "<p>If you have any questions, please contact our support team.</p>" +
                             "<p>Thank you for choosing us!</p>";

        helper.setText(emailContent, true);
        mailSender.send(mimeMessage);
    }

    // Send order status update email
    public void sendOrderStatusUpdateEmail(User user, Order order, String newStatus) throws MessagingException {
        MimeMessage mimeMessage = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true);

        helper.setTo(user.getEmail());
        helper.setSubject("Order Status Update - Order #" + order.getId());
        String emailContent = "<h2>Order Status Updated</h2>" +
                             "<p>Dear " + user.getUsername() + ",</p>" +
                             "<p>Your order with ID #" + order.getId() + " has been updated to status: <b>" + newStatus + "</b>.</p>" +
                             "<p>Thank you for choosing us!</p>";

        helper.setText(emailContent, true);
        mailSender.send(mimeMessage);
    }

    // Send payment status update email
    public void sendPaymentStatusUpdateEmail(User user, Order order, String paymentStatus) throws MessagingException {
        MimeMessage mimeMessage = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true);

        helper.setTo(user.getEmail());
        helper.setSubject("Payment Status Update - Order #" + order.getId());
        String emailContent = "<h2>Payment Status Updated</h2>" +
                             "<p>Dear " + user.getUsername() + ",</p>" +
                             "<p>The payment for your order with ID #" + order.getId() + " has been updated to status: <b>" + paymentStatus + "</b>.</p>" +
                             "<p>Amount: Rs." + order.getPayment().getAmount() + "</p>" +
                             "<p>Thank you for choosing us!</p>";

        helper.setText(emailContent, true);
        mailSender.send(mimeMessage);
        System.out.println("✅ Payment update email sent to: " + user.getEmail());
    }

    // Send delivery approval email
    public void sendDeliveryApprovalEmail(String to, String username, String loginUrl) throws MessagingException {
        System.out.println("=================================================");
        System.out.println("📧 DELIVERY APPROVAL EMAIL");
        System.out.println("=================================================");
        System.out.println("To: " + to);
        System.out.println("Username: " + username);
        System.out.println("Login URL: " + loginUrl);
        System.out.println("=================================================");

        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");

            helper.setFrom("A4 Handicraft <noreply@a4handicraft.com>");
            helper.setTo(to);
            helper.setSubject("A4 Handicraft - Delivery Account Approved!");
            
            String emailContent = "<html><body style='font-family: Arial, sans-serif;'>" +
                "<div style='max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;'>" +
                "<div style='text-align: center; margin-bottom: 20px;'>" +
                "<h1 style='color: #2563eb;'>A4 Handicraft</h1>" +
                "</div>" +
                "<h2 style='color: #333;'>Account Approved!</h2>" +
                "<p style='color: #666; font-size: 16px;'>Hello " + username + ",</p>" +
                "<p style='color: #666; font-size: 16px;'>We are pleased to inform you that your delivery personnel account has been approved by the admin.</p>" +
                "<p style='color: #666; font-size: 16px;'>You can now log in to your dashboard and start accepting deliveries.</p>" +
                "<div style='text-align: center; margin: 30px 0;'>" +
                "<a href='" + loginUrl + "' style='background-color: #2563eb; color: white; padding: 15px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;'>Go to Login Page</a>" +
                "</div>" +
                "<p style='color: #666; font-size: 14px;'>Login URL: <a href='" + loginUrl + "'>" + loginUrl + "</a></p>" +
                "<p style='color: #666; font-size: 14px;'>Welcome to the team!</p>" +
                "<hr style='border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;'>" +
                "<p style='color: #999; font-size: 12px; text-align: center;'>© 2026 A4 Handicraft. All rights reserved.</p>" +
                "</div>" +
                "</body></html>";
            
            helper.setText(emailContent, true);
            mailSender.send(mimeMessage);
            System.out.println("✅ Approval email sent successfully to: " + to);
        } catch (Exception e) {
            System.err.println("⚠️ Approval email sending failed: " + e.getMessage());
        }
    }
}