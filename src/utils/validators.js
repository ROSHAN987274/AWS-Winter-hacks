import { z } from 'zod';
import {
  ALLOWED_UPLOAD_MIME_TYPES,
  LANGUAGE_CODES,
  MAX_UPLOAD_BYTES,
} from './constants';

const INDIAN_PHONE_REGEX = /^(\+91[\-\s]?)?[6-9]\d{9}$/;

export function isValidIndianPhone(value) {
  if (!value) return false;
  const cleaned = String(value).replace(/\s+/g, '');
  return INDIAN_PHONE_REGEX.test(cleaned);
}

export function validateAttachmentFile(file) {
  if (!file) return null;
  if (!ALLOWED_UPLOAD_MIME_TYPES.includes(file.type)) {
    return 'Upload a JPEG, PNG or WebP image file only.';
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'Image size must be 5 MB or smaller.';
  }
  return null;
}

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Enter your registered email address.')
    .email('Enter an email address in the correct format, like name@domain.in.'),
  password: z
    .string()
    .min(1, 'Enter your password.')
    .min(8, 'Password must be at least 8 characters.'),
});

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Enter your full name (at least 2 characters).')
    .max(80, 'Full name must be 80 characters or fewer.'),
  email: z
    .string()
    .trim()
    .min(1, 'Enter your email address.')
    .email('Enter an email address in the correct format, like name@domain.in.'),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => isValidIndianPhone(val),
      'Enter a valid 10-digit Indian mobile number, with or without +91.'
    ),
  role: z.enum(['CITIZEN', 'VOLUNTEER'], {
    errorMap: () => ({ message: 'Select whether you are registering as a Citizen or Volunteer.' }),
  }),
  preferredLanguage: z.enum(LANGUAGE_CODES, {
    errorMap: () => ({ message: 'Select a preferred language.' }),
  }),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .regex(/[A-Z]/, 'Password must include at least one uppercase letter.')
    .regex(/[0-9]/, 'Password must include at least one number.'),
});

export const verifyCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter the 6-digit verification code sent to your email.'),
});

export const forgotPasswordEmailSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Enter your registered email address.')
    .email('Enter an email address in the correct format.'),
});

export const forgotPasswordConfirmSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter the 6-digit reset code sent to your email.'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters.')
    .regex(/[A-Z]/, 'New password must include at least one uppercase letter.')
    .regex(/[0-9]/, 'New password must include at least one number.'),
});

export const emergencyReportSchema = z
  .object({
    category: z.enum(
      [
        'MEDICAL',
        'FLOOD_RESCUE',
        'FIRE',
        'FOOD',
        'SHELTER',
        'TRANSPORTATION',
        'MISSING_PERSON',
        'OTHER',
      ],
      {
        errorMap: () => ({ message: 'Select an emergency category.' }),
      }
    ),
    priority: z.enum(['CRITICAL', 'HIGH', 'MEDIUM', 'NORMAL'], {
      errorMap: () => ({ message: 'Select an urgency level.' }),
    }),
    affectedCount: z.coerce
      .number({ invalid_type_error: 'Enter the number of affected people.' })
      .int('Number of affected people must be a whole number.')
      .min(1, 'Enter at least 1 affected person.')
      .max(500, 'Enter 500 or fewer affected people (note larger groups in the description).'),
    preferredLanguage: z.enum(['en', 'ta', 'hi'], {
      errorMap: () => ({ message: 'Select a preferred language.' }),
    }),
    description: z
      .string()
      .trim()
      .min(15, 'Describe what happened in at least 15 characters.')
      .max(1500, 'Description must be 1500 characters or fewer.'),
    requiredAssistance: z.array(z.string()).default([]),
    locality: z.string().trim().max(120, 'Locality must be 120 characters or fewer.').default(''),
    address: z.string().trim().max(300, 'Address must be 300 characters or fewer.').default(''),
    latitude: z.number().min(-90).max(90).nullable().optional(),
    longitude: z.number().min(-180).max(180).nullable().optional(),
    contactPhone: z
      .string()
      .trim()
      .refine(
        (val) => isValidIndianPhone(val),
        'Enter a valid 10-digit Indian mobile number, with or without +91.'
      ),
  })
  .superRefine((data, ctx) => {
    const hasCoords =
      typeof data.latitude === 'number' &&
      !Number.isNaN(data.latitude) &&
      typeof data.longitude === 'number' &&
      !Number.isNaN(data.longitude) &&
      data.latitude >= -90 &&
      data.latitude <= 90 &&
      data.longitude >= -180 &&
      data.longitude <= 180;
    const hasAddress = Boolean(data.address && data.address.trim().length >= 5);

    if (!hasCoords && !hasAddress) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['address'],
        message: 'Capture GPS coordinates or enter a manual street address (at least 5 characters).',
      });
    }
  });
