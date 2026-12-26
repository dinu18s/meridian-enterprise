import { Request, Response } from 'express';
import { prisma } from '../config/prisma';

export async function submitServiceInquiry(req: Request, res: Response): Promise<void> {
  const inquiry = await prisma.serviceInquiry.create({
    data: {
      ...req.body,
      phone: req.body.phone || null,
      budgetRange: req.body.budgetRange || null,
      timeline: req.body.timeline || null,
    },
  });

  res.status(201).json({
    success: true,
    message:
      'Your enterprise service inquiry has been received. A solutions architect will respond within 1 business day.',
    data: { inquiry },
  });
}

export async function submitContactMessage(req: Request, res: Response): Promise<void> {
  const contact = await prisma.contactMessage.create({
    data: {
      ...req.body,
      company: req.body.company || null,
    },
  });

  res.status(201).json({
    success: true,
    message: 'Thank you for contacting Meridian. Our team will respond shortly.',
    data: { contact },
  });
}

export async function subscribeNewsletter(req: Request, res: Response): Promise<void> {
  const { email } = req.body;
  const existing = await prisma.newsletterSubscriber.findUnique({ where: { email } });

  if (existing) {
    res.json({
      success: true,
      message: 'You are already subscribed to Meridian briefings.',
    });
    return;
  }

  await prisma.newsletterSubscriber.create({ data: { email } });
  res.status(201).json({
    success: true,
    message: 'Successfully subscribed to Meridian enterprise briefings.',
  });
}
