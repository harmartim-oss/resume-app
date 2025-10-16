import { 
  pgTable, 
  text, 
  serial, 
  integer, 
  boolean, 
  jsonb, 
  timestamp, 
  varchar,
  decimal,
  index 
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for authentication
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Enhanced users table with subscription and authentication
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  subscriptionTier: text("subscription_tier").default("free"), // free, basic, premium
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  creditsRemaining: integer("credits_remaining").default(3), // Free tier gets 3 resumes
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Enhanced resumes table with more metadata
export const resumes = pgTable("resumes", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  title: text("title").notNull(),
  data: jsonb("data").notNull(),
  template: text("template").notNull().default("professional"),
  generatedCode: text("generated_code"),
  originalFile: text("original_file"), // For uploaded files
  analysisResults: jsonb("analysis_results"), // AI analysis suggestions
  previewHtml: text("preview_html"), // HTML preview of the document
  status: text("status").default("draft"), // draft, generated, executed
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

// File uploads table for tracking uploaded resumes
export const fileUploads = pgTable("file_uploads", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  filename: text("filename").notNull(),
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  fileSize: integer("file_size").notNull(),
  fileUrl: text("file_url").notNull(),
  extractedText: text("extracted_text"),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

// Analysis suggestions table
export const analysisSuggestions = pgTable("analysis_suggestions", {
  id: serial("id").primaryKey(),
  resumeId: integer("resume_id").references(() => resumes.id),
  category: text("category").notNull(), // experience, skills, formatting, etc.
  suggestion: text("suggestion").notNull(),
  priority: text("priority").default("medium"), // low, medium, high
  applied: boolean("applied").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Schema definitions and types
export const insertUserSchema = createInsertSchema(users);
export const insertResumeSchema = createInsertSchema(resumes).pick({
  title: true,
  data: true,
  template: true,
  generatedCode: true,
});
export const insertFileUploadSchema = createInsertSchema(fileUploads);
export const insertAnalysisSuggestionSchema = createInsertSchema(analysisSuggestions);

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertResume = z.infer<typeof insertResumeSchema>;
export type Resume = typeof resumes.$inferSelect;
export type FileUpload = typeof fileUploads.$inferSelect;
export type AnalysisSuggestion = typeof analysisSuggestions.$inferSelect;



// Resume data schema for form validation
export const personalInfoSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  credentials: z.string().optional(),
  address: z.string().min(1, "Address is required"),
  phone: z.string().min(1, "Phone is required"),
  email: z.string().email("Valid email is required"),
  website: z.string().url().optional().or(z.literal("")),
  brandingStatement: z.string().min(10, "Branding statement should be at least 10 characters"),
});

export const experienceEntrySchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Job title is required"),
  company: z.string().min(1, "Company is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  responsibilities: z.string().min(1, "Responsibilities are required"),
});

export const educationEntrySchema = z.object({
  id: z.string(),
  degree: z.string().min(1, "Degree is required"),
  institution: z.string().min(1, "Institution is required"),
  year: z.string().min(1, "Year is required"),
  gpa: z.string().optional(),
  details: z.string().optional(),
});

export const skillsSchema = z.object({
  coreCompetencies: z.array(z.string()).min(1, "At least one skill is required"),
  certifications: z.string().optional(),
  languages: z.string().optional(),
});

export const publicationsSchema = z.object({
  publications: z.string().optional(),
  affiliations: z.string().optional(),
  awards: z.string().optional(),
});

export const resumeDataSchema = z.object({
  personalInfo: personalInfoSchema,
  experience: z.array(experienceEntrySchema),
  education: z.array(educationEntrySchema),
  skills: skillsSchema,
  publications: publicationsSchema,
});

export type PersonalInfo = z.infer<typeof personalInfoSchema>;
export type ExperienceEntry = z.infer<typeof experienceEntrySchema>;
export type EducationEntry = z.infer<typeof educationEntrySchema>;
export type Skills = z.infer<typeof skillsSchema>;
export type Publications = z.infer<typeof publicationsSchema>;
export type ResumeData = z.infer<typeof resumeDataSchema>;
