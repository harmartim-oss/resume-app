# Resume Code Generator Pro

## Overview

This is a comprehensive AI-powered resume enhancement platform that generates Python scripts for creating professional Word documents. The application now includes user authentication, file upload capabilities, AI-powered resume analysis, subscription management, and payment processing. Users can upload existing resumes for analysis, receive improvement suggestions, and generate optimized Python code using the python-docx library.

## System Architecture

The application follows a modern full-stack architecture with clear separation between frontend, backend, and shared components:

- **Frontend**: React/TypeScript SPA with Vite build system
- **Backend**: Express.js server with TypeScript
- **Database**: PostgreSQL with Drizzle ORM (configured but not fully implemented)
- **Shared**: Common TypeScript schemas and types

## Key Components

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite with development and production configurations
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design system
- **State Management**: React Query for server state, local state for form data
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Server**: Express.js with TypeScript
- **Database ORM**: Drizzle with PostgreSQL adapter
- **Storage**: In-memory storage implementation (production would use PostgreSQL)
- **API Design**: RESTful endpoints for resume operations and code generation
- **Development**: Hot reload with Vite integration in development mode

### Database Schema
- **Users Table**: Basic user authentication structure
- **Resumes Table**: Stores resume data with JSON fields and generated code
- **Validation**: Zod schemas for type-safe data validation

## Data Flow

1. **User Input**: Multi-step wizard collects resume information
2. **Form Validation**: Client-side validation using Zod schemas
3. **State Management**: React Query manages API calls and caching
4. **Code Generation**: Backend generates Python code using template system
5. **Storage**: Resume data can be saved to database (when implemented)
6. **Output**: Generated Python code displayed with copy/download functionality

## External Dependencies

### Frontend Dependencies
- **UI Components**: Extensive Radix UI component library
- **Styling**: Tailwind CSS with PostCSS processing
- **Icons**: Lucide React icon library
- **Date Handling**: date-fns for date formatting
- **Form Validation**: React Hook Form with Hookform/resolvers
- **Carousel**: Embla Carousel for UI components

### Backend Dependencies
- **Database**: Neon serverless PostgreSQL driver
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Session Management**: connect-pg-simple for PostgreSQL sessions
- **Build**: esbuild for production bundling

### Development Dependencies
- **Runtime**: tsx for TypeScript execution in development
- **Database Migrations**: Drizzle Kit for schema management

## Deployment Strategy

### Development Environment
- **Runtime**: Node.js 20 with Replit environment
- **Database**: PostgreSQL 16 module in Replit
- **Hot Reload**: Vite development server with Express integration
- **Port Configuration**: Development on port 5000, external port 80

### Production Build
- **Frontend**: Vite builds client to `dist/public`
- **Backend**: esbuild bundles server code to `dist/index.js`
- **Deployment**: Replit autoscale deployment target
- **Environment**: Production mode with optimized builds

### Database Configuration
- **Development**: Uses DATABASE_URL environment variable
- **Migrations**: Located in `./migrations` directory
- **Schema**: Shared schema definition in `shared/schema.ts`

## Recent Changes

- October 16, 2025: Advanced AI and NLP/NLU Integration
  * Implemented advanced NLP resume parsing with intelligent context understanding
  * Added AI-powered resume restructuring using 2025 industry best practices
  * Integrated comprehensive resume best practices based on web research
  * Built intelligent job description matching with keyword analysis and skills gap identification
  * Created AI-driven mock interview system with role-specific questions
  * Added detailed answer evaluation with STAR method feedback and scoring
  * Implemented text copy-paste functionality for both resumes and job descriptions
  * Enhanced all endpoints to use real OpenAI GPT-4o instead of mock data
  * Added web research module with 2025 ATS optimization guidelines
  * Improved frontend integration to properly consume AI-analyzed structured data
- June 20, 2025: Platform polish and UX refinements based on user feedback
  * Enhanced landing page with improved hero section and feature showcase
  * Refined file upload UI with better visual feedback and animations
  * Improved analysis results display with enhanced scoring visualization
  * Added smooth transitions and hover effects throughout the platform
  * Enhanced subscription page with more detailed feature comparisons
  * Fixed all navigation links and upgrade functionality
- June 20, 2025: Major UI/UX improvements and feature fixes
  * Fixed file upload functionality with proper styling and error handling
  * Created dedicated subscription management page with Stripe integration
  * Enhanced visual design with gradient backgrounds and improved navigation
  * Added Progress and Tabs UI components for better user experience
  * Improved dashboard with color-coded cards and better visual hierarchy
  * Fixed authentication flow and credit tracking display
- June 20, 2025: Enhanced platform with authentication, AI analysis, and payment system
  * Added Replit OAuth authentication with user management
  * Implemented file upload for PDF/DOC/DOCX resume analysis
  * Integrated OpenAI for AI-powered resume improvement suggestions
  * Added Stripe payment processing for subscription tiers
  * Created PostgreSQL database with user profiles and resume storage
  * Built comprehensive dashboard with credit tracking
  * Added landing page with pricing tiers (Free/Basic/Premium)
- June 20, 2025: Initial resume generator setup

## Subscription Tiers

- **Free Plan**: 3 resume generations, basic templates, file upload
- **Basic Plan** ($9/month): 20 generations, all templates, AI suggestions
- **Premium Plan** ($19/month): Unlimited generations, premium features

## User Preferences

Preferred communication style: Simple, everyday language.