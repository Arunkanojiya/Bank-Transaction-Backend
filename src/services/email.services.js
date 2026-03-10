import dotenv from 'dotenv';
import nodemailer from 'nodemailer';

dotenv.config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        type: 'OAuth2',
        user: process.env.EMAIL_USER,
        clientId: process.env.CLIENT_ID,
        clientSecret: process.env.CLIENT_SECRET,
        refreshToken: process.env.REFRESH_TOKEN,
    },
});

// Verify the connection configuration
transporter.verify((error, success) => {
    if (error) {
        console.error('Error connecting to email server:', error);
    } else {
        console.log('Email server is ready to send messages');
    }
});

// Function to send email
const sendEmail = async (to, subject, text, html) => {
    try {
        const info = await transporter.sendMail({
            from: `"Bank" <${process.env.EMAIL_USER}>`, // sender address
            to, // list of receivers
            subject, // Subject line
            text, // plain text body
            html, // html body
        });

        console.log('Message sent: %s', info.messageId);
        console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
    } catch (error) {
        console.error('Error sending email:', error);
    }
};


const sendRegisterEmail = async (userEmail, name) => {
    const subject = 'Welcome to Bank!';
    const text = `Hi ${name},\n\nThank you for registering with Bank. We're excited to have you on board! If you have any questions or need assistance, feel free to reach out to our support team.\n\nBest regards,\nThe Bank Team`;
    const html = `<p>Hi ${name},</p><p>Thank you for registering with Bank. We're excited to have you on board! If you have any questions or need assistance, feel free to reach out to our support team.</p><p>Best regards,<br>The Bank Team</p>`;
    await sendEmail(userEmail, subject, text, html);
}

const sendTransactionEmail = async(userEmail, name, amount, toAccount) => {
    const subject = 'Transaction Successful';
    const text = `Hello ${name}, \n\nYour recent transaction of $${amount} to account ${toAccount} was successful. If you have any questions or need further assistance, please don't hesitate to contact our support team.\n\nBest regards,\nThe Bank Team`;
    const html = `<p>Hello ${name},</p><p>Your recent transaction of $${amount} to account ${toAccount} was successful. If you have any questions or need further assistance, please don't hesitate to contact our support team.</p><p>Best regards,<br>The Bank Team</p>`;

    await sendEmail(userEmail, subject, text, html);
}

const sendTransactionFailedEmail = async (userEmail, name, amount, toAccount) => {
    const subject = 'Transaction Failed';
    const text = `Hello ${name}, \n\nWe regret to inform you that your recent transaction of $${amount} to account ${toAccount} has failed. Please check your account balance and try again. If you continue to experience issues, please contact our support team for assistance.\n\nBest regards,\nThe Bank Team`;
    const html = `<p>Hello ${name},</p><p>We regret to inform you that your recent transaction of $${amount} to account ${toAccount} has failed. Please check your account balance and try again. If you continue to experience issues, please contact our support team for assistance.</p><p>Best regards,<br>The Bank Team</p>`;
    await sendEmail(userEmail, subject, text, html);
}

export {
    sendEmail,
    transporter,
    sendRegisterEmail,
    sendTransactionEmail,
    sendTransactionFailedEmail
}