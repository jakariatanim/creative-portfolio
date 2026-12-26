import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (v) =>
      v === "" ||
      v.startsWith("/") ||
      v.startsWith("#") ||
      v.startsWith("https://") ||
      v.startsWith("http://"),
    "Must be a valid relative path or http(s) URL",
  );

export const loginSchema = z.object({
  username: z.string().trim().min(1).max(80),
  password: z.string().min(1).max(200),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(8).max(200),
});

export const settingsSchema = z.object({
  siteName: z.string().trim().min(1).max(120),
  logoText: z.string().trim().min(1).max(80),
  logoUrl: optionalUrl.default(""),
  headline: z.string().trim().max(200).default(""),
  bio: z.string().trim().max(2000).default(""),
  publicEmail: z.string().trim().max(150).default(""),
  whatsappNumber: z.string().trim().max(40).default(""),
  whatsappEnabled: z.boolean().default(false),
  location: z.string().trim().max(120).default(""),
  cvUrl: optionalUrl.default(""),
  headerCtaLabel: z.string().trim().max(60).default("Hire Me"),
  headerCtaHref: optionalUrl.default("#contact"),
  headerCtaVisible: z.boolean().default(true),
  seoTitle: z.string().trim().max(160).default(""),
  seoDescription: z.string().trim().max(320).default(""),
  ogImageUrl: optionalUrl.default(""),
  footerText: z.string().trim().max(240).default(""),
  defaultTheme: z.enum(["dark", "light"]).default("dark"),
});

export const heroSchema = z.object({
  badgeText: z.string().trim().max(100).default(""),
  badgeVisible: z.boolean().default(true),
  headline: z.string().trim().min(1).max(220),
  subheadline: z.string().trim().max(600).default(""),
  avatarUrl: optionalUrl.default(""),
  avatarVisible: z.boolean().default(false),
  showreelYoutubeUrl: optionalUrl.default(""),
  showreelTitle: z.string().trim().max(140).default("Showreel"),
  showreelDuration: z.string().trim().max(200).default(""),
  showreelVisible: z.boolean().default(true),
  primaryCtaLabel: z.string().trim().max(60).default(""),
  primaryCtaHref: optionalUrl.default("#work"),
  primaryCtaVisible: z.boolean().default(true),
  secondaryCtaLabel: z.string().trim().max(60).default(""),
  secondaryCtaHref: optionalUrl.default("#contact"),
  secondaryCtaVisible: z.boolean().default(true),
  cvButtonLabel: z.string().trim().max(60).default("Download CV"),
  cvButtonVisible: z.boolean().default(true),
});

export const sectionUpdateSchema = z.object({
  heading: z.string().trim().min(1).max(120),
  subheading: z.string().trim().max(4000).default(""),
  sortOrder: z.number().int().min(0).max(1000).optional(),
  isVisible: z.boolean().optional(),
});

export const navItemSchema = z.object({
  label: z.string().trim().min(1).max(60),
  href: optionalUrl.refine((v) => v.length > 0, "Href is required"),
  sortOrder: z.number().int().min(0).max(1000).default(0),
  isVisible: z.boolean().default(true),
});

export const socialLinkSchema = z.object({
  platform: z.string().trim().min(1).max(50),
  label: z.string().trim().min(1).max(60),
  url: optionalUrl.refine((v) => v.length > 0, "URL is required"),
  sortOrder: z.number().int().min(0).max(1000).default(0),
  isVisible: z.boolean().default(true),
});

export const serviceSchema = z.object({
  slug: z.string().trim().min(1).max(80).regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens"),
  title: z.string().trim().min(1).max(100),
  shortDescription: z.string().trim().max(400).default(""),
  description: z.string().trim().max(2000).default(""),
  isLead: z.boolean().default(false),
  isHighlighted: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(1000).default(0),
  isVisible: z.boolean().default(true),
});

export const categorySchema = z.object({
  slug: z.string().trim().min(1).max(80).regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens"),
  name: z.string().trim().min(1).max(80),
  serviceId: z.number().int().positive().nullable().optional(),
  sortOrder: z.number().int().min(0).max(1000).default(0),
  isVisible: z.boolean().default(true),
});

export const projectSchema = z.object({
  slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens"),
  title: z.string().trim().min(1).max(160),
  summary: z.string().trim().max(500).default(""),
  serviceId: z.number().int().positive().nullable().optional(),
  categoryId: z.number().int().positive(),
  status: z.enum(["draft", "published"]).default("draft"),
  isFeatured: z.boolean().default(false),
  isPractice: z.boolean().default(true),
  practiceLabel: z.string().trim().max(60).default("Practice / Concept"),
  clientName: z.string().trim().max(120).default(""),
  role: z.string().trim().max(120).default(""),
  toolsUsed: z.string().trim().max(300).default(""),
  format: z.enum(["16:9", "9:16", "gallery", "campaign"]).default("16:9"),
  duration: z.string().trim().max(30).default(""),
  campaignDuration: z.string().trim().max(60).default(""),
  problem: z.string().trim().max(2000).default(""),
  solution: z.string().trim().max(2000).default(""),
  result: z.string().trim().max(2000).default(""),
  coverUrl: optionalUrl.default(""),
  coverAlt: z.string().trim().max(200).default(""),
  youtubeUrl: optionalUrl.default(""),
  beforeImageUrl: optionalUrl.default(""),
  afterImageUrl: optionalUrl.default(""),
  externalUrl: optionalUrl.default(""),
  sortOrder: z.number().int().min(0).max(1000).default(0),
  isVisible: z.boolean().default(true),
});

export const projectMediaSchema = z.object({
  type: z.enum(["image", "youtube", "before", "after"]).default("image"),
  url: optionalUrl,
  alt: z.string().trim().max(200).default(""),
  caption: z.string().trim().max(300).default(""),
  aspectRatio: z.enum(["16:9", "9:16", "4:5", "1:1"]).default("16:9"),
  sortOrder: z.number().int().min(0).max(1000).default(0),
});

export const projectMetricSchema = z.object({
  label: z.string().trim().min(1).max(80),
  value: z.string().trim().min(1).max(80),
  note: z.string().trim().max(200).default(""),
  sortOrder: z.number().int().min(0).max(1000).default(0),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1).max(80),
  serviceId: z.number().int().positive().nullable().optional(),
  groupLabel: z.string().trim().max(80).default(""),
  sortOrder: z.number().int().min(0).max(1000).default(0),
  isVisible: z.boolean().default(true),
});

export const processStepSchema = z.object({
  stepNumber: z.string().trim().min(1).max(10),
  title: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500).default(""),
  sortOrder: z.number().int().min(0).max(1000).default(0),
  isVisible: z.boolean().default(true),
});

export const educationSchema = z.object({
  degree: z.string().trim().min(1).max(160),
  institution: z.string().trim().min(1).max(160),
  period: z.string().trim().max(60).default(""),
  note: z.string().trim().max(500).default(""),
  sortOrder: z.number().int().min(0).max(1000).default(0),
  isVisible: z.boolean().default(true),
});

export const certificationSchema = z.object({
  title: z.string().trim().min(1).max(160),
  issuer: z.string().trim().min(1).max(160),
  issueYear: z.string().trim().max(20).default(""),
  credentialUrl: optionalUrl.default(""),
  sortOrder: z.number().int().min(0).max(1000).default(0),
  isVisible: z.boolean().default(true),
});

export const clientLogoSchema = z.object({
  name: z.string().trim().min(1).max(120),
  logoUrl: optionalUrl.refine((v) => v.length > 0, "Logo URL is required"),
  websiteUrl: optionalUrl.default(""),
  sortOrder: z.number().int().min(0).max(1000).default(0),
  isVisible: z.boolean().default(true),
});

export const testimonialSchema = z.object({
  authorName: z.string().trim().min(1).max(120),
  authorRole: z.string().trim().max(120).default(""),
  quote: z.string().trim().min(1).max(1000),
  avatarUrl: optionalUrl.default(""),
  sortOrder: z.number().int().min(0).max(1000).default(0),
  isVisible: z.boolean().default(true),
});

export const faqSchema = z.object({
  question: z.string().trim().min(1).max(240),
  answer: z.string().trim().min(1).max(2000),
  sortOrder: z.number().int().min(0).max(1000).default(0),
  isVisible: z.boolean().default(true),
});

export const reorderSchema = z.object({
  resource: z.enum([
    "nav-items",
    "social-links",
    "services",
    "categories",
    "projects",
    "skills",
    "process-steps",
    "education",
    "certifications",
    "client-logos",
    "testimonials",
    "faqs",
    "sections",
  ]),
  items: z
    .array(
      z.object({
        id: z.union([z.number().int().positive(), z.string().min(1).max(60)]),
        sortOrder: z.number().int().min(0).max(1000),
      }),
    )
    .min(1)
    .max(200),
});
