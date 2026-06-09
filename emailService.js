const nodemailer = require('nodemailer');
require('dotenv').config();

// Create transporter
const transporter = nodemailer.createTransporter({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Send contact email
async function sendContactEmail({ name, email, message }) {
    try {
        const mailOptions = {
            from: process.env.EMAIL_FROM,
            to: process.env.EMAIL_USER, // Send to the business email
            subject: `Nuevo mensaje de contacto de ${name}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #10b981;">Nuevo mensaje de contacto - Frutería Manolo</h2>
                    <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <p><strong>Nombre:</strong> ${name}</p>
                        <p><strong>Email:</strong> ${email}</p>
                        <p><strong>Mensaje:</strong></p>
                        <div style="background-color: white; padding: 15px; border-left: 4px solid #10b981; margin-top: 10px;">
                            ${message.replace(/\n/g, '<br>')}
                        </div>
                    </div>
                    <div style="text-align: center; color: #6b7280; font-size: 12px; margin-top: 30px;">
                        <p>Este mensaje fue enviado desde el formulario de contacto de Frutería Manolo</p>
                        <p>Fecha: ${new Date().toLocaleString('es-ES')}</p>
                    </div>
                </div>
            `
        };

        // Send confirmation email to user
        const confirmationMailOptions = {
            from: process.env.EMAIL_FROM,
            to: email,
            subject: 'Gracias por contactar a Frutería Manolo',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #10b981;">Gracias por tu mensaje, ${name}!</h2>
                    <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <p>Hemos recibido tu mensaje y te responderemos lo antes posible.</p>
                        <div style="background-color: white; padding: 15px; border-left: 4px solid #10b981; margin-top: 10px;">
                            <strong>Tu mensaje:</strong><br>
                            ${message.replace(/\n/g, '<br>')}
                        </div>
                    </div>
                    <div style="text-align: center; margin: 30px 0;">
                        <p style="color: #6b7280;">Mientras tanto, puedes visitar nuestra web o seguirnos en redes sociales</p>
                        <div style="margin: 20px 0;">
                            <a href="http://localhost:8000/Fruteria/" style="background-color: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                                Visitar Frutería Manolo
                            </a>
                        </div>
                    </div>
                    <div style="text-align: center; color: #6b7280; font-size: 12px; margin-top: 30px;">
                        <p>Frutería Manolo - Frescura y Calidad en tu Barrio</p>
                        <p>Fecha: ${new Date().toLocaleString('es-ES')}</p>
                    </div>
                </div>
            `
        };

        // Send both emails
        await transporter.sendMail(mailOptions);
        console.log('Email enviado al negocio');
        
        await transporter.sendMail(confirmationMailOptions);
        console.log('Email de confirmación enviado al cliente');

        return { success: true };
    } catch (error) {
        console.error('Error al enviar email:', error);
        throw error;
    }
}

// Test email configuration
async function testEmailConfig() {
    try {
        await transporter.verify();
        console.log('Configuración de email verificada correctamente');
        return true;
    } catch (error) {
        console.error('Error en la configuración de email:', error);
        return false;
    }
}

module.exports = {
    sendContactEmail,
    testEmailConfig
};
