import { z } from "zod";

/**
 * Available contact subject options
 */
export const CONTACT_SUBJECT_OPTIONS = [
  "Project / Freelance",
  "Collaboration",
  "Research",
  "Open Source",
  "General Inquiry",
] as const;

/**
 * Contact form validation schema
 */
export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be less than 100 characters"),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(150, "Email must be less than 150 characters"),
  subject: z.enum(CONTACT_SUBJECT_OPTIONS, {
    message: "Please select a subject",
  }),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message must be less than 2000 characters"),
  website: z.string().max(200).optional(), // Honeypot field
});

export type ContactFormData = z.infer<typeof contactSchema>;
