import { Router } from 'express';
import { db } from '../db.js';

export const inquiriesRouter = Router();

inquiriesRouter.post('/', (req, res) => {
  const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
  const inquiryType = typeof req.body?.inquiryType === 'string' ? req.body.inquiryType.trim() : 'General Inquiry';
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!fullName || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }

  if (fullName.length > 120 || email.length > 254 || phone.length > 40 || inquiryType.length > 80 || message.length > 3000) {
    return res.status(400).json({ error: 'Please shorten the information and try again.' });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Enter a valid email address.' });
  }

  try {
    db.prepare(`
      INSERT INTO inquiries (full_name, email, phone, inquiry_type, message, status)
      VALUES (?, ?, ?, ?, ?, 'Unread')
    `).run(fullName, email, phone, inquiryType || 'General Inquiry', message);

    return res.status(201).json({
      success: true,
      message: 'Your message has been sent to the school office.'
    });
  } catch (error) {
    console.error('Error submitting inquiry:', error);
    return res.status(500).json({ error: 'We could not save your message. Please try again later.' });
  }
});
