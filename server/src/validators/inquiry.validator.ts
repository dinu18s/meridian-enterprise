import { z } from 'zod';

export const serviceInquirySchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100),
  email: z.string().trim().email('Valid email is required'),
  company: z.string().trim().min(2, 'Company name is required').max(120),
  phone: z.string().trim().max(30).optional(),
  serviceType: z.string().trim().min(2, 'Please select a service').max(120),
  budgetRange: z.string().trim().max(80).optional(),
  timeline: z.string().trim().max(80).optional(),
  message: z.string().trim().min(15, 'Please provide project details (min 15 chars)').max(2000),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100),
  email: z.string().trim().email('Valid email is required'),
  company: z.string().trim().max(120).optional(),
  subject: z.string().trim().min(3, 'Subject is required').max(150),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2000),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
});
