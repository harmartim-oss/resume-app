import {
  users,
  resumes,
  fileUploads,
  analysisSuggestions,
  type User,
  type UpsertUser,
  type Resume,
  type InsertResume,
  type FileUpload,
  type AnalysisSuggestion,
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserCredits(id: string, credits: number): Promise<User | undefined>;
  updateUserStripeInfo(id: string, stripeCustomerId: string, stripeSubscriptionId: string): Promise<User | undefined>;
  
  // Resume operations
  createResume(resume: InsertResume): Promise<Resume>;
  getResume(id: number): Promise<Resume | undefined>;
  updateResume(id: number, resume: Partial<InsertResume>): Promise<Resume | undefined>;
  deleteResume(id: number): Promise<boolean>;
  listResumes(userId?: string): Promise<Resume[]>;
  getUserResumes(userId: string): Promise<Resume[]>;
  
  // File upload operations
  createFileUpload(fileUpload: Omit<FileUpload, "id" | "uploadedAt">): Promise<FileUpload>;
  getFileUpload(id: number): Promise<FileUpload | undefined>;
  
  // Analysis operations
  createAnalysisSuggestion(suggestion: Omit<AnalysisSuggestion, "id" | "createdAt">): Promise<AnalysisSuggestion>;
  getAnalysisSuggestions(resumeId: number): Promise<AnalysisSuggestion[]>;
  updateSuggestionStatus(id: number, applied: boolean): Promise<AnalysisSuggestion | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserCredits(id: string, credits: number): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ creditsRemaining: credits, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async updateUserStripeInfo(id: string, stripeCustomerId: string, stripeSubscriptionId: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ 
        stripeCustomerId, 
        stripeSubscriptionId, 
        updatedAt: new Date() 
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Resume operations
  async createResume(insertResume: InsertResume): Promise<Resume> {
    const [resume] = await db
      .insert(resumes)
      .values({
        ...insertResume,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .returning();
    return resume;
  }

  async getResume(id: number): Promise<Resume | undefined> {
    const [resume] = await db.select().from(resumes).where(eq(resumes.id, id));
    return resume;
  }

  async updateResume(id: number, updateData: Partial<InsertResume>): Promise<Resume | undefined> {
    const [resume] = await db
      .update(resumes)
      .set({ 
        ...updateData, 
        updatedAt: new Date().toISOString() 
      })
      .where(eq(resumes.id, id))
      .returning();
    return resume;
  }

  async deleteResume(id: number): Promise<boolean> {
    const result = await db.delete(resumes).where(eq(resumes.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async listResumes(userId?: string): Promise<Resume[]> {
    if (userId) {
      return await db.select().from(resumes).where(eq(resumes.userId, userId));
    }
    return await db.select().from(resumes);
  }

  async getUserResumes(userId: string): Promise<Resume[]> {
    return await db.select().from(resumes).where(eq(resumes.userId, userId));
  }

  // File upload operations
  async createFileUpload(fileUploadData: Omit<FileUpload, "id" | "uploadedAt">): Promise<FileUpload> {
    const [fileUpload] = await db
      .insert(fileUploads)
      .values({
        ...fileUploadData,
        uploadedAt: new Date(),
      })
      .returning();
    return fileUpload;
  }

  async getFileUpload(id: number): Promise<FileUpload | undefined> {
    const [fileUpload] = await db.select().from(fileUploads).where(eq(fileUploads.id, id));
    return fileUpload;
  }

  // Analysis operations
  async createAnalysisSuggestion(suggestionData: Omit<AnalysisSuggestion, "id" | "createdAt">): Promise<AnalysisSuggestion> {
    const [suggestion] = await db
      .insert(analysisSuggestions)
      .values({
        ...suggestionData,
        createdAt: new Date(),
      })
      .returning();
    return suggestion;
  }

  async getAnalysisSuggestions(resumeId: number): Promise<AnalysisSuggestion[]> {
    return await db.select().from(analysisSuggestions).where(eq(analysisSuggestions.resumeId, resumeId));
  }

  async updateSuggestionStatus(id: number, applied: boolean): Promise<AnalysisSuggestion | undefined> {
    const [suggestion] = await db
      .update(analysisSuggestions)
      .set({ applied })
      .where(eq(analysisSuggestions.id, id))
      .returning();
    return suggestion;
  }
}

export const storage = new DatabaseStorage();
