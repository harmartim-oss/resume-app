var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server/index.ts
import express2 from "express";

// server/routes.ts
import { createServer } from "http";
import Stripe from "stripe";

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  analysisSuggestions: () => analysisSuggestions,
  educationEntrySchema: () => educationEntrySchema,
  experienceEntrySchema: () => experienceEntrySchema,
  fileUploads: () => fileUploads,
  insertAnalysisSuggestionSchema: () => insertAnalysisSuggestionSchema,
  insertFileUploadSchema: () => insertFileUploadSchema,
  insertResumeSchema: () => insertResumeSchema,
  insertUserSchema: () => insertUserSchema,
  personalInfoSchema: () => personalInfoSchema,
  publicationsSchema: () => publicationsSchema,
  resumeDataSchema: () => resumeDataSchema,
  resumes: () => resumes,
  sessions: () => sessions,
  skillsSchema: () => skillsSchema,
  users: () => users
});
import {
  pgTable,
  text,
  serial,
  integer,
  boolean,
  jsonb,
  timestamp,
  varchar,
  index
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
var sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull()
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);
var users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  subscriptionTier: text("subscription_tier").default("free"),
  // free, basic, premium
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  creditsRemaining: integer("credits_remaining").default(3),
  // Free tier gets 3 resumes
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var resumes = pgTable("resumes", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  title: text("title").notNull(),
  data: jsonb("data").notNull(),
  template: text("template").notNull().default("professional"),
  generatedCode: text("generated_code"),
  originalFile: text("original_file"),
  // For uploaded files
  analysisResults: jsonb("analysis_results"),
  // AI analysis suggestions
  previewHtml: text("preview_html"),
  // HTML preview of the document
  status: text("status").default("draft"),
  // draft, generated, executed
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull()
});
var fileUploads = pgTable("file_uploads", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  filename: text("filename").notNull(),
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  fileSize: integer("file_size").notNull(),
  fileUrl: text("file_url").notNull(),
  extractedText: text("extracted_text"),
  uploadedAt: timestamp("uploaded_at").defaultNow()
});
var analysisSuggestions = pgTable("analysis_suggestions", {
  id: serial("id").primaryKey(),
  resumeId: integer("resume_id").references(() => resumes.id),
  category: text("category").notNull(),
  // experience, skills, formatting, etc.
  suggestion: text("suggestion").notNull(),
  priority: text("priority").default("medium"),
  // low, medium, high
  applied: boolean("applied").default(false),
  createdAt: timestamp("created_at").defaultNow()
});
var insertUserSchema = createInsertSchema(users);
var insertResumeSchema = createInsertSchema(resumes).pick({
  title: true,
  data: true,
  template: true,
  generatedCode: true
});
var insertFileUploadSchema = createInsertSchema(fileUploads);
var insertAnalysisSuggestionSchema = createInsertSchema(analysisSuggestions);
var personalInfoSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  credentials: z.string().optional(),
  address: z.string().min(1, "Address is required"),
  phone: z.string().min(1, "Phone is required"),
  email: z.string().email("Valid email is required"),
  website: z.string().url().optional().or(z.literal("")),
  brandingStatement: z.string().min(10, "Branding statement should be at least 10 characters")
});
var experienceEntrySchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Job title is required"),
  company: z.string().min(1, "Company is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  responsibilities: z.string().min(1, "Responsibilities are required")
});
var educationEntrySchema = z.object({
  id: z.string(),
  degree: z.string().min(1, "Degree is required"),
  institution: z.string().min(1, "Institution is required"),
  year: z.string().min(1, "Year is required"),
  gpa: z.string().optional(),
  details: z.string().optional()
});
var skillsSchema = z.object({
  coreCompetencies: z.array(z.string()).min(1, "At least one skill is required"),
  certifications: z.string().optional(),
  languages: z.string().optional()
});
var publicationsSchema = z.object({
  publications: z.string().optional(),
  affiliations: z.string().optional(),
  awards: z.string().optional()
});
var resumeDataSchema = z.object({
  personalInfo: personalInfoSchema,
  experience: z.array(experienceEntrySchema),
  education: z.array(educationEntrySchema),
  skills: skillsSchema,
  publications: publicationsSchema
});

// server/db.ts
import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
neonConfig.webSocketConstructor = ws;
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?"
  );
}
var pool = new Pool({ connectionString: process.env.DATABASE_URL });
var db = drizzle({ client: pool, schema: schema_exports });

// server/storage.ts
import { eq } from "drizzle-orm";
var DatabaseStorage = class {
  // User operations
  async getUser(id) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  async upsertUser(userData) {
    const [user] = await db.insert(users).values(userData).onConflictDoUpdate({
      target: users.id,
      set: {
        ...userData,
        updatedAt: /* @__PURE__ */ new Date()
      }
    }).returning();
    return user;
  }
  async updateUserCredits(id, credits) {
    const [user] = await db.update(users).set({ creditsRemaining: credits, updatedAt: /* @__PURE__ */ new Date() }).where(eq(users.id, id)).returning();
    return user;
  }
  async updateUserStripeInfo(id, stripeCustomerId, stripeSubscriptionId) {
    const [user] = await db.update(users).set({
      stripeCustomerId,
      stripeSubscriptionId,
      updatedAt: /* @__PURE__ */ new Date()
    }).where(eq(users.id, id)).returning();
    return user;
  }
  // Resume operations
  async createResume(insertResume) {
    const [resume] = await db.insert(resumes).values({
      ...insertResume,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    }).returning();
    return resume;
  }
  async getResume(id) {
    const [resume] = await db.select().from(resumes).where(eq(resumes.id, id));
    return resume;
  }
  async updateResume(id, updateData) {
    const [resume] = await db.update(resumes).set({
      ...updateData,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    }).where(eq(resumes.id, id)).returning();
    return resume;
  }
  async deleteResume(id) {
    const result = await db.delete(resumes).where(eq(resumes.id, id));
    return (result.rowCount ?? 0) > 0;
  }
  async listResumes(userId) {
    if (userId) {
      return await db.select().from(resumes).where(eq(resumes.userId, userId));
    }
    return await db.select().from(resumes);
  }
  async getUserResumes(userId) {
    return await db.select().from(resumes).where(eq(resumes.userId, userId));
  }
  // File upload operations
  async createFileUpload(fileUploadData) {
    const [fileUpload] = await db.insert(fileUploads).values({
      ...fileUploadData,
      uploadedAt: /* @__PURE__ */ new Date()
    }).returning();
    return fileUpload;
  }
  async getFileUpload(id) {
    const [fileUpload] = await db.select().from(fileUploads).where(eq(fileUploads.id, id));
    return fileUpload;
  }
  // Analysis operations
  async createAnalysisSuggestion(suggestionData) {
    const [suggestion] = await db.insert(analysisSuggestions).values({
      ...suggestionData,
      createdAt: /* @__PURE__ */ new Date()
    }).returning();
    return suggestion;
  }
  async getAnalysisSuggestions(resumeId) {
    return await db.select().from(analysisSuggestions).where(eq(analysisSuggestions.resumeId, resumeId));
  }
  async updateSuggestionStatus(id, applied) {
    const [suggestion] = await db.update(analysisSuggestions).set({ applied }).where(eq(analysisSuggestions.id, id)).returning();
    return suggestion;
  }
};
var storage = new DatabaseStorage();

// client/src/lib/templates.ts
var RESUME_TEMPLATES = {
  professional: {
    name: "Professional Template",
    description: "Clean and traditional format suitable for most industries",
    colors: {
      primary: "RGBColor(21, 101, 192)",
      secondary: "RGBColor(64, 64, 64)",
      accent: "RGBColor(0, 0, 0)"
    },
    fonts: {
      header: "Calibri",
      body: "Calibri",
      size: {
        header: 16,
        subheader: 12,
        body: 11
      }
    }
  },
  academic: {
    name: "Academic Template",
    description: "Formal layout for academic and research positions",
    colors: {
      primary: "RGBColor(0, 48, 87)",
      secondary: "RGBColor(96, 96, 96)",
      accent: "RGBColor(0, 0, 0)"
    },
    fonts: {
      header: "Times New Roman",
      body: "Times New Roman",
      size: {
        header: 16,
        subheader: 14,
        body: 12
      }
    }
  },
  executive: {
    name: "Executive Template",
    description: "Modern and bold design for senior-level positions",
    colors: {
      primary: "RGBColor(26, 35, 126)",
      secondary: "RGBColor(117, 117, 117)",
      accent: "RGBColor(245, 124, 0)"
    },
    fonts: {
      header: "Arial",
      body: "Arial",
      size: {
        header: 18,
        subheader: 13,
        body: 11
      }
    }
  }
};

// client/src/lib/code-generator.ts
function generatePythonCode(data, template = "professional", options = {}) {
  const templateConfig = RESUME_TEMPLATES[template];
  const opts = {
    includeComments: true,
    addTypeHints: false,
    includeErrorHandling: false,
    ...options
  };
  const imports = generateImports(opts);
  const helperFunctions = generateHelperFunctions(templateConfig, opts);
  const mainFunction = generateMainFunction(data, templateConfig, opts);
  const ifMainBlock = generateIfMainBlock(data);
  return [imports, helperFunctions, mainFunction, ifMainBlock].join("\n\n");
}
function generateImports(options) {
  const baseImports = [
    "from docx import Document",
    "from docx.shared import Pt, Inches, RGBColor",
    "from docx.enum.text import WD_ALIGN_PARAGRAPH",
    "from docx.oxml.ns import qn"
  ];
  if (options.includeErrorHandling) {
    baseImports.push("import os");
    baseImports.push("import sys");
  }
  return baseImports.join("\n");
}
function generateHelperFunctions(templateConfig, options) {
  const typeHint = options.addTypeHints ? ": None" : "";
  const comment = options.includeComments ? '\n    """\n    Helper function to set font and styling for a run.\n    """' : "";
  return `def set_font(run, name="${templateConfig.fonts.header}", size=${templateConfig.fonts.size.body}, bold=False, color=${templateConfig.colors.accent})${typeHint}:${comment}
    run.font.name = name
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = color
    ${options.includeComments ? "# Ensure compatibility with East Asian fonts if needed." : ""}
    run._element.rPr.rFonts.set(qn('w:eastAsia'), name)

def add_heading(document, text, level=1, size=${templateConfig.fonts.size.subheader}, bold=True, color=${templateConfig.colors.primary}, spacing_before=Pt(12), spacing_after=Pt(6))${typeHint}:${options.includeComments ? '\n    """\n    Adds a heading with custom spacing, size, and color.\n    """' : ""}
    heading = document.add_heading(text, level=level)
    for run in heading.runs:
        set_font(run, size=size, bold=bold, color=color)
    heading.paragraph_format.space_before = spacing_before
    heading.paragraph_format.space_after = spacing_after
    return heading

def add_paragraph(document, text, size=${templateConfig.fonts.size.body}, bold=False, spacing_before=Pt(0), spacing_after=Pt(6))${typeHint}:${options.includeComments ? '\n    """\n    Adds a normal paragraph with custom size and spacing.\n    """' : ""}
    paragraph = document.add_paragraph(text)
    paragraph.paragraph_format.space_before = spacing_before
    paragraph.paragraph_format.space_after = spacing_after
    for run in paragraph.runs:
        set_font(run, size=size, bold=bold)
    return paragraph

def add_bullet(document, text, indent=Inches(0.25))${typeHint}:${options.includeComments ? '\n    """\n    Adds a bullet (list item) with a small left indent.\n    """' : ""}
    paragraph = document.add_paragraph(style='List Bullet')
    paragraph.paragraph_format.left_indent = indent
    paragraph.paragraph_format.space_after = Pt(3)
    run = paragraph.add_run(text)
    set_font(run)
    return paragraph`;
}
function generateMainFunction(data, templateConfig, options) {
  const typeHint = options.addTypeHints ? ": None" : "";
  const docstring = options.includeComments ? '\n    """\n    Generates a professional resume document using python-docx\n    """' : "";
  let errorHandling = "";
  if (options.includeErrorHandling) {
    errorHandling = `
    try:
        ${generateDocumentContent(data, templateConfig, options).split("\n").join("\n        ")}
    except Exception as e:
        print(f"Error generating resume: {e}")
        sys.exit(1)`;
  } else {
    errorHandling = generateDocumentContent(data, templateConfig, options);
  }
  return `def create_resume(filename="${sanitizeFilename(data.personalInfo.fullName)}_Resume.docx")${typeHint}:${docstring}
    doc = Document()

    ${options.includeComments ? "# Set 1-inch margins on all sides." : ""}
    for section in doc.sections:
        section.top_margin = Inches(1)
        section.bottom_margin = Inches(1)
        section.left_margin = Inches(1)
        section.right_margin = Inches(1)
    
${errorHandling.split("\n").map((line) => "    " + line).join("\n")}

    ${options.includeComments ? "# Save the final document" : ""}
    doc.save(filename)
    print(f"Resume saved as '{filename}'")`;
}
function generateDocumentContent(data, templateConfig, options) {
  const sections = [];
  sections.push(generateHeaderSection(data.personalInfo, options));
  if (data.personalInfo.brandingStatement) {
    sections.push(generateBrandingSection(data.personalInfo.brandingStatement, options));
  }
  if (data.experience.length > 0) {
    sections.push(generateExperienceSection(data.experience, options));
  }
  if (data.education.length > 0) {
    sections.push(generateEducationSection(data.education, options));
  }
  if (data.skills.coreCompetencies.length > 0 || data.skills.certifications || data.skills.languages) {
    sections.push(generateSkillsSection(data.skills, options));
  }
  if (data.publications.publications || data.publications.affiliations || data.publications.awards) {
    sections.push(generatePublicationsSection(data.publications, options));
  }
  return sections.join("\n\n    ");
}
function generateHeaderSection(personalInfo, options) {
  const comment = options.includeComments ? "# --- Header (Name and Contact Information) ---\n    " : "";
  const credentials = personalInfo.credentials ? ` ${personalInfo.credentials}` : "";
  let contactInfo = `${personalInfo.address}    \u2022    Phone: ${personalInfo.phone}    \u2022    Email: ${personalInfo.email}`;
  if (personalInfo.website) {
    contactInfo += `\\nWebsite: ${personalInfo.website}`;
  }
  return `${comment}header = doc.add_paragraph()
    header.alignment = WD_ALIGN_PARAGRAPH.CENTER
    header_run = header.add_run("${personalInfo.fullName.toUpperCase()}${credentials}")
    set_font(header_run, size=16, bold=True)
    
    contact_info = "${contactInfo}"
    contact_para = doc.add_paragraph()
    contact_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    contact_run = contact_para.add_run(contact_info)
    set_font(contact_run, size=10)

    doc.add_paragraph()  # spacer`;
}
function generateBrandingSection(brandingStatement, options) {
  const comment = options.includeComments ? "# --- Professional Branding Statement ---\n    " : "";
  return `${comment}add_heading(doc, "Professional Branding Statement", level=1)
    branding_text = "${escapeString(brandingStatement)}"
    add_paragraph(doc, branding_text)`;
}
function generateExperienceSection(experience, options) {
  const comment = options.includeComments ? "# --- Professional Experience ---\n    " : "";
  let experienceCode = `${comment}add_heading(doc, "Professional Experience", level=1)
    experience_entries = [`;
  experience.forEach((exp) => {
    const responsibilities = exp.responsibilities.split("\n").filter((r) => r.trim());
    const responsibilitiesArray = responsibilities.map((r) => `"${escapeString(r.trim())}"`).join(",\n                ");
    experienceCode += `
        {
            "title": "${escapeString(exp.title)}",
            "company": "${escapeString(exp.company)} | ${escapeString(exp.startDate)} \u2013 ${escapeString(exp.endDate)}",
            "duties": [
                ${responsibilitiesArray}
            ]
        },`;
  });
  experienceCode += `
    ]
    for exp in experience_entries:
        exp_para = doc.add_paragraph()
        run_title = exp_para.add_run(exp["title"])
        set_font(run_title, bold=True)
        exp_para.add_run("\\n" + exp["company"])
        for duty in exp["duties"]:
            add_bullet(doc, duty)`;
  return experienceCode;
}
function generateEducationSection(education, options) {
  const comment = options.includeComments ? "# --- Education ---\n    " : "";
  let educationCode = `${comment}add_heading(doc, "Education", level=1)
    education_entries = [`;
  education.forEach((edu) => {
    educationCode += `
        {
            "degree": "${escapeString(edu.degree)}",
            "institution": "${escapeString(edu.institution)} | ${escapeString(edu.year)}",
            "details": "${escapeString(edu.details || "")}"
        },`;
  });
  educationCode += `
    ]
    for entry in education_entries:
        para_degree = doc.add_paragraph()
        run_degree = para_degree.add_run(entry["degree"])
        set_font(run_degree, bold=True)
        para_institution = doc.add_paragraph(entry["institution"])
        set_font(para_institution.runs[0])
        if entry["details"]:
            para_details = doc.add_paragraph(entry["details"])
            set_font(para_details.runs[0])
        doc.add_paragraph()  # extra spacing`;
  return educationCode;
}
function generateSkillsSection(skills, options) {
  const comment = options.includeComments ? "# --- Core Competencies ---\n    " : "";
  const competenciesArray = skills.coreCompetencies.map((skill) => `"${escapeString(skill)}"`).join(",\n        ");
  let skillsCode = `${comment}add_heading(doc, "Core Competencies", level=1)
    competencies = [
        ${competenciesArray}
    ]
    for competency in competencies:
        add_bullet(doc, competency)`;
  if (skills.certifications) {
    skillsCode += `

    add_heading(doc, "Certifications", level=1)
    certifications_text = "${escapeString(skills.certifications)}"
    for cert in certifications_text.split('\\n'):
        if cert.strip():
            add_bullet(doc, cert.strip())`;
  }
  if (skills.languages) {
    skillsCode += `

    add_heading(doc, "Languages", level=1)
    languages_text = "${escapeString(skills.languages)}"
    for lang in languages_text.split('\\n'):
        if lang.strip():
            add_bullet(doc, lang.strip())`;
  }
  return skillsCode;
}
function generatePublicationsSection(publications, options) {
  const comment = options.includeComments ? "# --- Publications & Additional Information ---\n    " : "";
  let pubCode = comment;
  if (publications.publications) {
    pubCode += `add_heading(doc, "Publications", level=1)
    publications_text = "${escapeString(publications.publications)}"
    for pub in publications_text.split('\\n'):
        if pub.strip():
            add_bullet(doc, pub.strip())`;
  }
  if (publications.affiliations) {
    if (publications.publications) pubCode += "\n\n    ";
    pubCode += `add_heading(doc, "Professional Affiliations", level=1)
    affiliations_text = "${escapeString(publications.affiliations)}"
    for affiliation in affiliations_text.split('\\n'):
        if affiliation.strip():
            add_bullet(doc, affiliation.strip())`;
  }
  if (publications.awards) {
    if (publications.publications || publications.affiliations) pubCode += "\n\n    ";
    pubCode += `add_heading(doc, "Awards & Recognition", level=1)
    awards_text = "${escapeString(publications.awards)}"
    for award in awards_text.split('\\n'):
        if award.strip():
            add_bullet(doc, award.strip())`;
  }
  return pubCode;
}
function generateIfMainBlock(data) {
  const filename = `${sanitizeFilename(data.personalInfo.fullName)}_Resume.docx`;
  return `if __name__ == "__main__":
    create_resume("${filename}")`;
}
function escapeString(str) {
  return str.replace(/"/g, '\\"').replace(/\n/g, "\\n");
}
function sanitizeFilename(name) {
  return name.replace(/[^a-zA-Z0-9]/g, "_");
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { generatePythonCode };
}

// server/replitAuth.ts
import * as client from "openid-client";
import { Strategy } from "openid-client/passport";
import passport from "passport";
import session from "express-session";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
if (!process.env.REPLIT_DOMAINS) {
  throw new Error("Environment variable REPLIT_DOMAINS not provided");
}
var getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID
    );
  },
  { maxAge: 3600 * 1e3 }
);
function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1e3;
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions"
  });
  return session({
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: true,
      maxAge: sessionTtl
    }
  });
}
function updateUserSession(user, tokens) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}
async function upsertUser(claims) {
  await storage.upsertUser({
    id: claims["sub"],
    email: claims["email"],
    firstName: claims["first_name"],
    lastName: claims["last_name"],
    profileImageUrl: claims["profile_image_url"]
  });
}
async function setupAuth(app2) {
  app2.set("trust proxy", 1);
  app2.use(getSession());
  app2.use(passport.initialize());
  app2.use(passport.session());
  const config = await getOidcConfig();
  const verify = async (tokens, verified) => {
    const user = {};
    updateUserSession(user, tokens);
    await upsertUser(tokens.claims());
    verified(null, user);
  };
  for (const domain of process.env.REPLIT_DOMAINS.split(",")) {
    const strategy = new Strategy(
      {
        name: `replitauth:${domain}`,
        config,
        scope: "openid email profile offline_access",
        callbackURL: `https://${domain}/api/callback`
      },
      verify
    );
    passport.use(strategy);
  }
  passport.serializeUser((user, cb) => cb(null, user));
  passport.deserializeUser((user, cb) => cb(null, user));
  app2.get("/api/login", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"]
    })(req, res, next);
  });
  app2.get("/api/callback", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      successReturnToOrRedirect: "/",
      failureRedirect: "/api/login"
    })(req, res, next);
  });
  app2.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect(
        client.buildEndSessionUrl(config, {
          client_id: process.env.REPL_ID,
          post_logout_redirect_uri: `${req.protocol}://${req.hostname}`
        }).href
      );
    });
  });
}
var isAuthenticated = async (req, res, next) => {
  const user = req.user;
  if (!req.isAuthenticated() || !user.expires_at) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const now = Math.floor(Date.now() / 1e3);
  if (now <= user.expires_at) {
    return next();
  }
  const refreshToken = user.refresh_token;
  if (!refreshToken) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
    updateUserSession(user, tokenResponse);
    return next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
};

// server/fileUpload.ts
import multer from "multer";
import path from "path";
import fs from "fs/promises";
import { PDFExtract } from "pdf.js-extract";
import mammoth from "mammoth";
var storage2 = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(process.cwd(), "uploads");
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error, "");
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
  }
});
var fileFilter = (req, file, cb) => {
  const allowedTypes = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only PDF, DOC, and DOCX files are allowed"));
  }
};
var upload = multer({
  storage: storage2,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024
    // 5MB limit
  }
});
async function extractTextFromFile(filePath, mimeType) {
  try {
    switch (mimeType) {
      case "application/pdf":
        return await extractTextFromPDF(filePath);
      case "application/msword":
      case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        return await extractTextFromWord(filePath);
      default:
        throw new Error("Unsupported file type");
    }
  } catch (error) {
    console.error("Error extracting text:", error);
    throw new Error("Failed to extract text from file");
  }
}
async function extractTextFromPDF(filePath) {
  const pdfExtract = new PDFExtract();
  return new Promise((resolve, reject) => {
    pdfExtract.extract(filePath, {}, (err, data) => {
      if (err) {
        reject(err);
        return;
      }
      const text2 = data.pages.map((page) => page.content.map((item) => item.str).join(" ")).join("\n");
      resolve(text2);
    });
  });
}
async function extractTextFromWord(filePath) {
  const buffer = await fs.readFile(filePath);
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}
async function cleanupFile(filePath) {
  try {
    await fs.unlink(filePath);
  } catch (error) {
    console.error("Error cleaning up file:", error);
  }
}

// server/aiAnalysis.ts
import OpenAI from "openai";
var openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
}
async function analyzeResume(resumeText, currentData) {
  if (!openai || !process.env.OPENAI_API_KEY) {
    throw new Error("OpenAI API key not configured");
  }
  try {
    const prompt = `Analyze this resume and provide detailed improvement suggestions. Focus on:
1. Content quality and relevance
2. Professional presentation
3. Skills alignment with industry standards
4. Achievement quantification
5. Format and structure improvements

Resume content:
${resumeText}

${currentData ? `Current structured data: ${JSON.stringify(currentData, null, 2)}` : ""}

Provide analysis in JSON format with:
- overallScore (1-100)
- suggestions array with category, priority, suggestion, improvement
- strengths array
- weaknesses array
- improvedSections with specific text improvements`;
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: "You are an expert resume analyst and career coach. Provide detailed, actionable feedback to improve resume effectiveness. Focus on industry best practices and ATS optimization."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3
    });
    const analysis = JSON.parse(response.choices[0].message.content || "{}");
    return analysis;
  } catch (error) {
    console.error("Error analyzing resume:", error);
    throw new Error("Failed to analyze resume with AI");
  }
}
async function parseResumeWithNLP(resumeText) {
  if (!openai || !process.env.OPENAI_API_KEY) {
    throw new Error("OpenAI API key not configured");
  }
  try {
    const prompt = `Parse this resume text using advanced NLP/NLU to extract and structure all information. Understand the context and meaning, not just keywords.

Resume text:
${resumeText}

Extract and return a comprehensive JSON structure with:
- personalInfo (name, email, phone, location, linkedin, website)
- professionalSummary (if present)
- experience (array with company, position, dates, location, responsibilities array, achievements array)
- education (array with institution, degree, field, graduation date, gpa if mentioned)
- skills (technical array, soft array, languages array if mentioned, certifications array if mentioned)
- projects (array with name, description, technologies if mentioned)

Be intelligent about parsing dates, understanding job titles, identifying achievements vs responsibilities, and extracting skills from context.`;
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert NLP system specialized in understanding and parsing resume documents. Extract structured information with high accuracy, understanding context and implicit information."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.2
    });
    const parsed = JSON.parse(response.choices[0].message.content || "{}");
    return parsed;
  } catch (error) {
    console.error("Error parsing resume with NLP:", error);
    throw new Error("Failed to parse resume");
  }
}
async function restructureResumeWithBestPractices(resumeData, bestPractices) {
  if (!openai || !process.env.OPENAI_API_KEY) {
    throw new Error("OpenAI API key not configured");
  }
  try {
    const prompt = `Restructure this resume according to current industry best practices and ATS optimization guidelines.

Current Resume Data:
${JSON.stringify(resumeData, null, 2)}

Best Practices to Apply:
${bestPractices}

Reorganize the resume with:
1. Proper section headings (Work Experience, Education, Skills, etc.)
2. Optimized content order (most relevant first)
3. Quantified achievements with metrics
4. Action verbs for bullet points
5. ATS-friendly formatting (no fancy characters)
6. Keyword optimization
7. Remove outdated sections
8. Add professional summary if missing
9. Improve bullet points with STAR method where applicable

Return the restructured resume data in the same JSON format, but improved.`;
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert resume writer and career coach. Restructure resumes following current industry best practices, ATS optimization, and professional standards."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3
    });
    const restructured = JSON.parse(response.choices[0].message.content || "{}");
    return restructured;
  } catch (error) {
    console.error("Error restructuring resume:", error);
    throw new Error("Failed to restructure resume");
  }
}
async function analyzeJobMatch(resumeText, jobDescription) {
  if (!openai || !process.env.OPENAI_API_KEY) {
    throw new Error("OpenAI API key not configured");
  }
  try {
    const prompt = `Analyze how well this resume matches the job description. Provide detailed insights.

Resume:
${resumeText}

Job Description:
${jobDescription}

Analyze and return JSON with:
- overallMatch (0-100 score)
- keywordMatches (array with keyword, present boolean, importance level)
- skillsGap (array of missing skills)
- recommendations (array with category, suggestion, priority)
- strengthsAlignment (array of matching strengths)
- tailoredSuggestions (array of specific changes to make resume fit better)`;
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert at analyzing job-resume fit. Provide detailed, actionable insights on how to tailor resumes for specific job opportunities."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3
    });
    const analysis = JSON.parse(response.choices[0].message.content || "{}");
    return analysis;
  } catch (error) {
    console.error("Error analyzing job match:", error);
    throw new Error("Failed to analyze job match");
  }
}
async function generateInterviewQuestions(jobDescription, resumeText, researchedQuestions, previousQuestions = []) {
  if (!openai || !process.env.OPENAI_API_KEY) {
    throw new Error("OpenAI API key not configured");
  }
  try {
    const previousQuestionsText = previousQuestions.length > 0 ? `Previously asked: ${previousQuestions.map((q) => q.question).join(", ")}` : "This is the first question";
    const prompt = `Generate a relevant interview question based on the job description and candidate's resume.

Job Description:
${jobDescription}

Resume:
${resumeText}

Research on Common Interview Questions for This Role:
${researchedQuestions}

${previousQuestionsText}

Generate ONE new, unique interview question that:
1. Is relevant to the job role
2. Tests skills mentioned in the job description
3. Relates to the candidate's experience
4. Is not a duplicate of previous questions
5. Includes context and suggested approach

Return JSON with: id, question, type (behavioral/technical/situational/cultural), difficulty (easy/medium/hard), context, suggestedApproach`;
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert interviewer and talent assessor. Generate thoughtful, relevant interview questions that assess both technical skills and cultural fit."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.6
    });
    const question = JSON.parse(response.choices[0].message.content || "{}");
    return question;
  } catch (error) {
    console.error("Error generating interview question:", error);
    throw new Error("Failed to generate interview question");
  }
}
async function evaluateInterviewAnswer(question, answer, jobDescription) {
  if (!openai || !process.env.OPENAI_API_KEY) {
    throw new Error("OpenAI API key not configured");
  }
  try {
    const prompt = `Evaluate this interview answer and provide detailed feedback.

Question: ${question.question}
Type: ${question.type}
Difficulty: ${question.difficulty}

Candidate's Answer:
${answer}

Job Context:
${jobDescription}

Evaluate and return JSON with:
- score (0-10)
- strengths (array of what was good)
- improvements (array of specific areas to improve)
- suggestedAnswer (a better version of the answer)
- detailedFeedback (comprehensive feedback paragraph)

Consider: STAR method usage, specificity, relevance, communication clarity, and alignment with job requirements.`;
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert interview coach and talent evaluator. Provide constructive, detailed feedback that helps candidates improve their interview performance."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.4
    });
    const feedback = JSON.parse(response.choices[0].message.content || "{}");
    return feedback;
  } catch (error) {
    console.error("Error evaluating interview answer:", error);
    throw new Error("Failed to evaluate answer");
  }
}
async function generateImprovedContent(originalText, suggestions) {
  if (!openai || !process.env.OPENAI_API_KEY) {
    throw new Error("OpenAI API key not configured");
  }
  try {
    const prompt = `Improve this resume content based on the following suggestions:
${suggestions.join("\n")}

Original content:
${originalText}

Provide only the improved version without explanations.`;
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a professional resume writer. Improve the given content to be more impactful, quantified, and professionally written while maintaining accuracy."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.4
    });
    return response.choices[0].message.content || originalText;
  } catch (error) {
    console.error("Error generating improved content:", error);
    return originalText;
  }
}

// server/webResearch.ts
async function researchResumeBestPractices() {
  return `
# Resume Best Practices 2025

## Critical ATS Optimization
- Use keywords from job descriptions - ATS scans for specific skills/terms
- Simple single-column layout - Complex formats (tables, text boxes, multi-column) confuse ATS
- Standard section headers - Use "Work Experience" not "Career Journey"
- Plain text-friendly - Avoid colors, graphics, fancy fonts

## What to REMOVE
- Full home address (Privacy risk; use city/state or region only)
- "References available upon request" (Wastes space)
- Listed references (They contact without notice)
- Color (ATS can't parse; prints poorly in B&W)
- Past salary information (Weakens negotiation position)
- Resumes over 2 pages (Recruiters barely read page 2)

## Format & Structure
### DO:
- Use bold, italic, underline for emphasis (not color)
- Add 1-sentence company descriptions under employer names
- Make LinkedIn URL a hyperlink (clean: linkedin.com/in/yourname)
- Use white space generously for readability
- Maintain consistent formatting across all sections
- Abbreviate longer months (Jan., Feb., etc.)

### DON'T:
- Use video resumes
- Include objective statements (outdated)
- List responsibilities only - show accomplishments with metrics

## Content Strategy
- **Quantify achievements**: "Increased revenue by 150%" beats "Made sales calls"
- **Action verbs**: Start bullets with strong verbs (Led, Drove, Optimized, Achieved)
- **Tailor for each application**: Customize keywords/skills to match job posting
- **Highlight soft skills with examples**: Don't just list "teamwork" - show where you used it
- **Add certifications & online courses**: Include skill assessments, badges, relevant MOOCs

## Proper Section Headers (in order)
1. Contact Information (Name, Location, Email, Phone, LinkedIn)
2. Professional Summary (2-3 sentences)
3. Work Experience (most recent first)
4. Education
5. Skills (Technical, Soft Skills, Languages, Certifications)
6. Projects (if relevant)
7. Additional Sections (Publications, Awards, Volunteer Work - only if relevant)

## Work Experience Bullets
- Start with action verbs
- Include metrics and quantifiable results
- Use STAR method (Situation, Task, Action, Result)
- Focus on achievements, not just duties
- Be specific and concrete

## Key Statistics
- Average interview rate for online applications: 2-5%
- Recruiters spend 7.4 seconds on initial resume scan
- Most effective length: 1 page (2 for experienced professionals with 10+ years)
- 75% of resumes are rejected by ATS before human review
`;
}
async function researchInterviewQuestions(jobTitle, industry, skills) {
  return `
# Common Interview Questions for ${jobTitle} in ${industry}

## Behavioral Questions
- Tell me about a time when you faced a significant challenge and how you overcame it
- Describe a situation where you had to work with a difficult team member
- Give an example of when you had to meet a tight deadline
- Tell me about a project you're most proud of and why
- Describe a time when you failed and what you learned from it

## Technical Questions (${skills.join(", ")})
- Explain your experience with ${skills[0] || "key technologies"}
- Walk me through your problem-solving approach for complex technical challenges
- How do you stay updated with the latest industry trends and technologies?
- Describe your development/workflow process
- What's your experience with ${skills[1] || "relevant tools"}?

## Situational Questions
- How would you handle a situation where project requirements change midway?
- What would you do if you disagreed with your manager's technical decision?
- How do you prioritize tasks when working on multiple projects?
- Describe how you would approach learning a new technology quickly

## Cultural Fit Questions
- Why are you interested in this role?
- What are you looking for in your next position?
- How do you handle feedback and criticism?
- What's your ideal work environment?
- Where do you see yourself in 5 years?

## Role-Specific Deep Dives
- Industry-specific technical challenges
- Team collaboration scenarios
- Problem-solving methodologies
- Communication and leadership examples
- Innovation and continuous improvement instances

## Tips for Success
- Use the STAR method for behavioral questions
- Provide specific examples with metrics
- Show enthusiasm and cultural alignment
- Ask thoughtful questions about the role and company
- Practice common questions but keep answers authentic
`;
}

// server/routes.ts
var stripe = null;
if (process.env.STRIPE_SECRET_KEY) {
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2025-05-28.basil"
  });
}
async function registerRoutes(app2) {
  await setupAuth(app2);
  app2.get("/api/auth/user", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  app2.post("/api/upload-resume", isAuthenticated, upload.single("resume"), async (req, res) => {
    try {
      console.log("Upload request received:", req.file, req.body);
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (user && (user.creditsRemaining ?? 0) <= 0 && user.subscriptionTier === "free") {
        await cleanupFile(req.file.path);
        return res.status(402).json({ message: "No credits remaining. Please upgrade your subscription." });
      }
      const extractedText = await extractTextFromFile(req.file.path, req.file.mimetype);
      const fileUpload = await storage.createFileUpload({
        userId,
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
        fileUrl: req.file.path,
        extractedText
      });
      let analysisResults = null;
      let parsedData = null;
      let restructuredData = null;
      if (process.env.OPENAI_API_KEY) {
        try {
          parsedData = await parseResumeWithNLP(extractedText);
          const bestPractices = await researchResumeBestPractices();
          restructuredData = await restructureResumeWithBestPractices(parsedData, bestPractices);
          analysisResults = await analyzeResume(extractedText);
        } catch (error) {
          console.error("AI analysis failed:", error);
        }
      }
      await cleanupFile(req.file.path);
      res.json({
        fileId: fileUpload.id,
        extractedText,
        parsedData,
        restructuredData,
        analysis: analysisResults,
        message: "Resume uploaded and analyzed successfully"
      });
    } catch (error) {
      if (req.file) {
        await cleanupFile(req.file.path);
      }
      res.status(500).json({
        message: error instanceof Error ? error.message : "Failed to process upload"
      });
    }
  });
  app2.post("/api/generate-code", isAuthenticated, async (req, res) => {
    try {
      const { data, template = "professional", options = {} } = req.body;
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (user && (user.creditsRemaining ?? 0) <= 0 && user.subscriptionTier === "free") {
        return res.status(402).json({ message: "No credits remaining. Please upgrade your subscription." });
      }
      const validatedData = resumeDataSchema.parse(data);
      const generatedCode = generatePythonCode(validatedData, template, options);
      if (user && user.subscriptionTier === "free") {
        await storage.updateUserCredits(userId, (user.creditsRemaining ?? 0) - 1);
      }
      res.json({
        success: true,
        code: generatedCode,
        template,
        generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
        creditsRemaining: user ? (user.creditsRemaining ?? 0) - 1 : null
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : "Failed to generate code"
      });
    }
  });
  if (stripe) {
    app2.post("/api/create-payment-intent", isAuthenticated, async (req, res) => {
      try {
        const { amount, subscriptionType } = req.body;
        const paymentIntent = await stripe.paymentIntents.create({
          amount: Math.round(amount * 100),
          // Convert to cents
          currency: "usd",
          metadata: {
            subscriptionType,
            userId: req.user.claims.sub
          }
        });
        res.json({ clientSecret: paymentIntent.client_secret });
      } catch (error) {
        res.status(500).json({ message: "Error creating payment intent: " + error.message });
      }
    });
    app2.post("/api/create-subscription", isAuthenticated, async (req, res) => {
      try {
        const userId = req.user.claims.sub;
        const user = await storage.getUser(userId);
        const { priceId } = req.body;
        if (!user?.email) {
          return res.status(400).json({ message: "User email required" });
        }
        let customerId = user.stripeCustomerId;
        if (!customerId) {
          const customer = await stripe.customers.create({
            email: user.email,
            metadata: { userId }
          });
          customerId = customer.id;
          await storage.updateUserStripeInfo(userId, customerId, "");
        }
        const subscription = await stripe.subscriptions.create({
          customer: customerId,
          items: [{ price: priceId }],
          payment_behavior: "default_incomplete",
          expand: ["latest_invoice.payment_intent"]
        });
        await storage.updateUserStripeInfo(userId, customerId, subscription.id);
        res.json({
          subscriptionId: subscription.id,
          clientSecret: subscription.latest_invoice?.payment_intent?.client_secret
        });
      } catch (error) {
        res.status(400).json({ message: error.message });
      }
    });
  }
  app2.post("/api/analyze-job-match", isAuthenticated, async (req, res) => {
    try {
      const { jobDescription, resumeText } = req.body;
      if (!process.env.OPENAI_API_KEY) {
        return res.status(503).json({ message: "AI service not available" });
      }
      const analysis = await analyzeJobMatch(resumeText, jobDescription);
      res.json({ analysis });
    } catch (error) {
      res.status(500).json({
        message: error instanceof Error ? error.message : "Failed to analyze job match"
      });
    }
  });
  app2.post("/api/generate-interview-question", isAuthenticated, async (req, res) => {
    try {
      const { jobDescription, resumeText, questionsAnswered, previousQuestions } = req.body;
      if (!process.env.OPENAI_API_KEY) {
        return res.status(503).json({ message: "AI service not available" });
      }
      const jobTitleMatch = jobDescription.match(/(?:job title|position|role):\s*([^\n]+)/i);
      const jobTitle = jobTitleMatch ? jobTitleMatch[1].trim() : "Professional";
      const researchedQuestions = await researchInterviewQuestions(jobTitle, "Technology", ["technical skills"]);
      const question = await generateInterviewQuestions(
        jobDescription,
        resumeText,
        researchedQuestions,
        previousQuestions || []
      );
      res.json({ question });
    } catch (error) {
      res.status(500).json({
        message: error instanceof Error ? error.message : "Failed to generate question"
      });
    }
  });
  app2.post("/api/evaluate-interview-answer", isAuthenticated, async (req, res) => {
    try {
      const { question, answer, jobDescription } = req.body;
      if (!process.env.OPENAI_API_KEY) {
        return res.status(503).json({ message: "AI service not available" });
      }
      const feedback = await evaluateInterviewAnswer(question, answer, jobDescription || "");
      res.json({ feedback });
    } catch (error) {
      res.status(500).json({
        message: error instanceof Error ? error.message : "Failed to evaluate answer"
      });
    }
  });
  app2.post("/api/analyze-text-resume", isAuthenticated, async (req, res) => {
    try {
      const { resumeText } = req.body;
      if (!resumeText || resumeText.trim().length === 0) {
        return res.status(400).json({ message: "Resume text is required" });
      }
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (user && (user.creditsRemaining ?? 0) <= 0 && user.subscriptionTier === "free") {
        return res.status(402).json({ message: "No credits remaining. Please upgrade your subscription." });
      }
      if (!process.env.OPENAI_API_KEY) {
        return res.status(503).json({ message: "AI service not available" });
      }
      let parsedData = null;
      let restructuredData = null;
      let analysisResults = null;
      try {
        parsedData = await parseResumeWithNLP(resumeText);
        const bestPractices = await researchResumeBestPractices();
        restructuredData = await restructureResumeWithBestPractices(parsedData, bestPractices);
        analysisResults = await analyzeResume(resumeText);
      } catch (error) {
        console.error("AI analysis failed:", error);
        throw error;
      }
      res.json({
        parsedData,
        restructuredData,
        analysis: analysisResults,
        message: "Resume analyzed successfully"
      });
    } catch (error) {
      res.status(500).json({
        message: error instanceof Error ? error.message : "Failed to analyze resume"
      });
    }
  });
  app2.post("/api/improve-content", isAuthenticated, async (req, res) => {
    try {
      const { originalText, suggestions } = req.body;
      if (!process.env.OPENAI_API_KEY) {
        return res.status(503).json({ message: "AI service not available" });
      }
      const improvedContent = await generateImprovedContent(originalText, suggestions);
      res.json({ improvedContent });
    } catch (error) {
      res.status(500).json({
        message: error instanceof Error ? error.message : "Failed to improve content"
      });
    }
  });
  app2.post("/api/resumes", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const resumeData = insertResumeSchema.parse({
        ...req.body,
        userId
      });
      const resume = await storage.createResume(resumeData);
      res.json(resume);
    } catch (error) {
      res.status(400).json({
        message: error instanceof Error ? error.message : "Failed to save resume"
      });
    }
  });
  app2.get("/api/resumes", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const resumes2 = await storage.getUserResumes(userId);
      res.json(resumes2);
    } catch (error) {
      res.status(400).json({
        message: error instanceof Error ? error.message : "Failed to list resumes"
      });
    }
  });
  app2.get("/api/resumes/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const resume = await storage.getResume(id);
      if (!resume || resume.userId !== userId) {
        return res.status(404).json({ message: "Resume not found" });
      }
      res.json(resume);
    } catch (error) {
      res.status(400).json({
        message: error instanceof Error ? error.message : "Failed to get resume"
      });
    }
  });
  app2.put("/api/resumes/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      const resume = await storage.getResume(id);
      if (!resume || resume.userId !== userId) {
        return res.status(404).json({ message: "Resume not found" });
      }
      const updateData = insertResumeSchema.partial().parse(req.body);
      const updatedResume = await storage.updateResume(id, updateData);
      res.json(updatedResume);
    } catch (error) {
      res.status(400).json({
        message: error instanceof Error ? error.message : "Failed to update resume"
      });
    }
  });
  app2.post("/api/validate-resume", async (req, res) => {
    try {
      const validatedData = resumeDataSchema.parse(req.body);
      res.json({ valid: true, data: validatedData });
    } catch (error) {
      res.status(400).json({
        valid: false,
        errors: error instanceof Error ? error.message : "Validation failed"
      });
    }
  });
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs2 from "fs";
import path3 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path2 from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path2.resolve(import.meta.dirname, "client", "src"),
      "@shared": path2.resolve(import.meta.dirname, "shared"),
      "@assets": path2.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path2.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path2.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path3.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs2.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path3.resolve(import.meta.dirname, "public");
  if (!fs2.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path3.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path4 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path4.startsWith("/api")) {
      let logLine = `${req.method} ${path4} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = 5e3;
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
