// server/controllers/emailController.js
const nodemailer = require('nodemailer');

// יצירת transporter עם Gmail
const createTransporter = () => {
  return nodemailer.createTransporter({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER, // המייל שלך
      pass: process.env.EMAIL_PASS  // App Password (לא הסיסמה הרגילה!)
    }
  });
};

// שליחת מייל אמיתי
const sendEmail = async (req, res) => {
  try {
    const { to, subject, html } = req.body;

    if (!to || !subject || !html) {
      return res.status(400).json({ message: 'כל השדות הם חובה' });
    }

    // בדיקה שמשתני הסביבה מוגדרים
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.error('❌ משתני EMAIL_USER ו-EMAIL_PASS לא מוגדרים ב-.env');
      return res.status(500).json({ 
        message: 'שליחת מיילים לא מוגדרת. אנא הגדר את משתני הסביבה EMAIL_USER ו-EMAIL_PASS' 
      });
    }

    console.log('📥 POST /api/Email/send');
    console.log(`📧 שולח מייל ל: ${to}`);
    console.log(`📋 נושא: ${subject}`);

    const transporter = createTransporter();

    // הגדרות המייל
    const mailOptions = {
      from: `"Recipe App" <${process.env.EMAIL_USER}>`,
      to: to,
      subject: subject,
      html: html
    };

    // שליחת המייל
    const info = await transporter.sendMail(mailOptions);

    console.log('✅ המייל נשלח בהצלחה!');
    console.log('📨 Message ID:', info.messageId);

    res.json({ 
      message: 'המייל נשלח בהצלחה',
      messageId: info.messageId
    });

  } catch (error) {
    console.error('❌ שגיאה בשליחת מייל:', error);
    
    // הודעות שגיאה ברורות
    if (error.code === 'EAUTH') {
      return res.status(401).json({ 
        message: 'שגיאת אימות. בדוק את EMAIL_USER ו-EMAIL_PASS בקובץ .env' 
      });
    }
    
    if (error.code === 'ESOCKET') {
      return res.status(503).json({ 
        message: 'בעיית רשת. ודא שיש חיבור לאינטרנט' 
      });
    }

    res.status(500).json({ message: 'שגיאה בשליחת המייל' });
  }
};

module.exports = {
  sendEmail
};