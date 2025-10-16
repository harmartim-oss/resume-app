import type { Express } from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";
import { insertResumeSchema, resumeDataSchema } from "@shared/schema";
import { generatePythonCode } from "../client/src/lib/code-generator";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { upload, extractTextFromFile, cleanupFile } from "./fileUpload";
import { 
  analyzeResume, 
  generateImprovedContent,
  parseResumeWithNLP,
  restructureResumeWithBestPractices,
  analyzeJobMatch,
  generateInterviewQuestions,
  evaluateInterviewAnswer,
  type StructuredResumeData,
  type InterviewQuestion
} from "./aiAnalysis";
import { researchResumeBestPractices, researchInterviewQuestions } from "./webResearch";

// Initialize Stripe if keys are available
let stripe: Stripe | null = null;
if (process.env.STRIPE_SECRET_KEY) {
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2025-05-28.basil",
  });
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Upload and analyze resume
  app.post("/api/upload-resume", isAuthenticated, upload.single('resume'), async (req: any, res) => {
    try {
      console.log('Upload request received:', req.file, req.body);
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Check user credits
      if (user && (user.creditsRemaining ?? 0) <= 0 && user.subscriptionTier === "free") {
        await cleanupFile(req.file.path);
        return res.status(402).json({ message: "No credits remaining. Please upgrade your subscription." });
      }

      // Extract text from uploaded file
      const extractedText = await extractTextFromFile(req.file.path, req.file.mimetype);
      
      // Store file upload record
      const fileUpload = await storage.createFileUpload({
        userId,
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
        fileUrl: req.file.path,
        extractedText,
      });

      // Analyze resume with AI
      let analysisResults = null;
      let parsedData: StructuredResumeData | null = null;
      let restructuredData: StructuredResumeData | null = null;
      
      if (process.env.OPENAI_API_KEY) {
        try {
          // Step 1: Parse resume with advanced NLP
          parsedData = await parseResumeWithNLP(extractedText);
          
          // Step 2: Research best practices
          const bestPractices = await researchResumeBestPractices();
          
          // Step 3: Restructure with best practices
          restructuredData = await restructureResumeWithBestPractices(parsedData, bestPractices);
          
          // Step 4: Analyze for improvements
          analysisResults = await analyzeResume(extractedText);
        } catch (error) {
          console.error("AI analysis failed:", error);
        }
      }

      // Clean up uploaded file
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

  // Generate Python code from resume data (protected route)
  app.post("/api/generate-code", isAuthenticated, async (req: any, res) => {
    try {
      const { data, template = "professional", options = {} } = req.body;
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Check user credits
      if (user && (user.creditsRemaining ?? 0) <= 0 && user.subscriptionTier === "free") {
        return res.status(402).json({ message: "No credits remaining. Please upgrade your subscription." });
      }
      
      // Validate resume data
      const validatedData = resumeDataSchema.parse(data);
      
      // Generate Python code
      const generatedCode = generatePythonCode(validatedData, template, options);
      
      // Deduct credit for free users
      if (user && user.subscriptionTier === "free") {
        await storage.updateUserCredits(userId, (user.creditsRemaining ?? 0) - 1);
      }
      
      res.json({ 
        success: true, 
        code: generatedCode,
        template,
        generatedAt: new Date().toISOString(),
        creditsRemaining: user ? (user.creditsRemaining ?? 0) - 1 : null
      });
    } catch (error) {
      res.status(400).json({ 
        success: false, 
        message: error instanceof Error ? error.message : "Failed to generate code" 
      });
    }
  });

  // Stripe payment routes
  if (stripe) {
    app.post("/api/create-payment-intent", isAuthenticated, async (req: any, res) => {
      try {
        const { amount, subscriptionType } = req.body;
        const paymentIntent = await stripe!.paymentIntents.create({
          amount: Math.round(amount * 100), // Convert to cents
          currency: "usd",
          metadata: {
            subscriptionType,
            userId: req.user.claims.sub,
          }
        });
        res.json({ clientSecret: paymentIntent.client_secret });
      } catch (error: any) {
        res.status(500).json({ message: "Error creating payment intent: " + error.message });
      }
    });

    app.post('/api/create-subscription', isAuthenticated, async (req: any, res) => {
      try {
        const userId = req.user.claims.sub;
        const user = await storage.getUser(userId);
        const { priceId } = req.body;

        if (!user?.email) {
          return res.status(400).json({ message: 'User email required' });
        }

        let customerId = user.stripeCustomerId;
        if (!customerId) {
          const customer = await stripe!.customers.create({
            email: user.email,
            metadata: { userId }
          });
          customerId = customer.id;
          await storage.updateUserStripeInfo(userId, customerId, "");
        }

        const subscription = await stripe!.subscriptions.create({
          customer: customerId,
          items: [{ price: priceId }],
          payment_behavior: 'default_incomplete',
          expand: ['latest_invoice.payment_intent'],
        });

        await storage.updateUserStripeInfo(userId, customerId, subscription.id);

        res.json({
          subscriptionId: subscription.id,
          clientSecret: (subscription.latest_invoice as any)?.payment_intent?.client_secret,
        });
      } catch (error: any) {
        res.status(400).json({ message: error.message });
      }
    });
  }

  // Job description matching analysis
  app.post("/api/analyze-job-match", isAuthenticated, async (req: any, res) => {
    try {
      const { jobDescription, resumeText } = req.body;
      
      if (!process.env.OPENAI_API_KEY) {
        return res.status(503).json({ message: "AI service not available" });
      }

      // Use real AI analysis
      const analysis = await analyzeJobMatch(resumeText, jobDescription);

      res.json({ analysis });
    } catch (error) {
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to analyze job match" 
      });
    }
  });

  // Generate interview questions
  app.post("/api/generate-interview-question", isAuthenticated, async (req: any, res) => {
    try {
      const { jobDescription, resumeText, questionsAnswered, previousQuestions } = req.body;
      
      if (!process.env.OPENAI_API_KEY) {
        return res.status(503).json({ message: "AI service not available" });
      }

      // Extract job title and skills from job description for research
      const jobTitleMatch = jobDescription.match(/(?:job title|position|role):\s*([^\n]+)/i);
      const jobTitle = jobTitleMatch ? jobTitleMatch[1].trim() : "Professional";
      
      // Research common interview questions for this role
      const researchedQuestions = await researchInterviewQuestions(jobTitle, "Technology", ["technical skills"]);
      
      // Generate question using AI with research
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

  // Evaluate interview answers
  app.post("/api/evaluate-interview-answer", isAuthenticated, async (req: any, res) => {
    try {
      const { question, answer, jobDescription } = req.body;
      
      if (!process.env.OPENAI_API_KEY) {
        return res.status(503).json({ message: "AI service not available" });
      }

      // Use real AI evaluation
      const feedback = await evaluateInterviewAnswer(question, answer, jobDescription || "");

      res.json({ feedback });
    } catch (error) {
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to evaluate answer" 
      });
    }
  });

  // Analyze resume from text input (copy-paste)
  app.post("/api/analyze-text-resume", isAuthenticated, async (req: any, res) => {
    try {
      const { resumeText } = req.body;
      
      if (!resumeText || resumeText.trim().length === 0) {
        return res.status(400).json({ message: "Resume text is required" });
      }

      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Check user credits
      if (user && (user.creditsRemaining ?? 0) <= 0 && user.subscriptionTier === "free") {
        return res.status(402).json({ message: "No credits remaining. Please upgrade your subscription." });
      }

      if (!process.env.OPENAI_API_KEY) {
        return res.status(503).json({ message: "AI service not available" });
      }

      let parsedData: StructuredResumeData | null = null;
      let restructuredData: StructuredResumeData | null = null;
      let analysisResults = null;

      try {
        // Step 1: Parse resume with advanced NLP
        parsedData = await parseResumeWithNLP(resumeText);
        
        // Step 2: Research best practices
        const bestPractices = await researchResumeBestPractices();
        
        // Step 3: Restructure with best practices
        restructuredData = await restructureResumeWithBestPractices(parsedData, bestPractices);
        
        // Step 4: Analyze for improvements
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

  // AI improvement suggestions
  app.post("/api/improve-content", isAuthenticated, async (req: any, res) => {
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

  // Save resume (protected)
  app.post("/api/resumes", isAuthenticated, async (req: any, res) => {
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

  // Get user's resumes
  app.get("/api/resumes", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const resumes = await storage.getUserResumes(userId);
      res.json(resumes);
    } catch (error) {
      res.status(400).json({ 
        message: error instanceof Error ? error.message : "Failed to list resumes" 
      });
    }
  });

  // Get specific resume
  app.get("/api/resumes/:id", isAuthenticated, async (req: any, res) => {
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

  // Update resume
  app.put("/api/resumes/:id", isAuthenticated, async (req: any, res) => {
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

  // Validate resume data
  app.post("/api/validate-resume", async (req, res) => {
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

  const httpServer = createServer(app);
  return httpServer;
}
