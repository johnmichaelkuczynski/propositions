# Philosophical Learning Platform

## Overview

An advanced philosophical learning platform leveraging cutting-edge AI technologies to create an engaging, personalized educational experience. The platform is designed to integrate with any philosophical text or book content, providing tools for discussion, rewriting, study guides, and testing. Its core purpose is to make complex philosophical concepts accessible and interactive through AI-powered analysis and personalized learning pathways.

## User Preferences

Preferred communication style: Simple, everyday language.
Chat interface should be much larger (made 420px wide)
User input should be a large textarea, not small input field
Email functionality should only appear when user clicks on a specific response, not as a persistent input field
AI responses should be very short (3-4 sentences maximum) unless user specifically asks for elaboration
Enter key should send messages (Shift+Enter for new lines)

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **UI Framework**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query for server state, React hooks for local state
- **Routing**: Wouter for lightweight client-side routing
- **Math Rendering**: KaTeX for mathematical notation display
- **UI/UX Decisions**: Optimized for readability with enhanced typography, visual hierarchy, responsive design for mobile (20px navigation, 4px chat, max-width content), and maximized content viewing space (max-w-7xl document area). Color schemes use darker text colors for visibility.

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM for persistent storage and session management
- **Session Storage**: Database-backed sessions for user login persistence.
- **Build System**: Vite for frontend, esbuild for backend bundling

### Development Environment
- **Dev Server**: Vite with HMR and error overlay
- **Environment**: Replit-optimized with cartographer integration
- **Type Checking**: TypeScript strict mode enabled

### Key Features & Design Patterns
- **Document Processing**: Handles pre-loaded academic paper content, converts plain text to structured HTML, and renders mathematical notation. Supports structured sections with auto-generated navigation.
- **AI Integration**: Multi-model support (DeepSeek, OpenAI GPT-4, Claude 3, Perplexity) with context-aware processing (full document context provided to AI). Supports dual interface types: chat for Q&A and instruction for content modification/analysis. AI responses are cleaned of markdown.
- **User Interface**: Features a navigation sidebar with auto-linked document sections, model selector, chat interface, instruction box, and export functionalities (PDF, TXT, email, clipboard).
- **Text Selection & Interaction**: Users can highlight text to trigger actions like "Discuss" (AI-generated explanation of passage), "Rewrite" (with recursive rewriting), "Create Test," "Study Guide," "Podcast" (with audio generation), "Suggested Readings," and "Cognitive Map." Large text selections trigger a chunking modal for processing.
- **Authentication & Credits**: Credit-based access for AI features with real content previews for unregistered users. Admin bypass for unlimited access for specific users.
- **Test Generation & Grading**: Generates multi-format tests (MCQ, short/long answer) with AI-powered grading, answer key generation, and recursive testing capabilities.
- **Podcast Generation**: AI-powered script generation for conversational podcasts, with real audio generation via OpenAI's TTS API.
- **Cognitive Map**: Generates visual concept maps (thesis, sub-claims, premises, definitions) using AI and Mermaid diagrams.
- **Suggested Readings**: Instantly generates 5-10 academic works with author and relevance explanations based on selected text.
- **Math Perfection Mode**: Toggle for displaying mathematical notation with full KaTeX rendering or converting to plain text for accessibility.
- **Isolated Chat Sessions**: Chat history is isolated per book/document using session keys.

## External Dependencies

- **@anthropic-ai/sdk**: Claude AI integration
- **@neondatabase/serverless**: PostgreSQL database connection
- **@sendgrid/mail**: Email functionality for sharing (Note: Removed and re-implemented multiple times, current status implies no active SendGrid dependency)
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/***: Accessible UI component primitives
- **class-variance-authority**: Component variant styling
- **cmdk**: Command palette functionality
- **date-fns**: Date formatting utilities
- **drizzle-kit**: Database schema management and migrations
- **tsx**: TypeScript execution for development
- **wouter**: Lightweight routing solution
- **openai**: OpenAI API (GPT models, TTS)
- **stripe**: Stripe payment processing (Note: Removed and re-implemented multiple times, current status implies no active Stripe dependency)
- **@paypal/paypal-server-sdk**: PayPal payment integration
- **katex**: Mathematical notation rendering
- **mermaid**: Diagramming and charting tool (implied for Cognitive Map)
- **Azure Speech Services**: Speech-to-Text and Text-to-Speech
- **Google Cloud Speech-to-Text**: Speech-to-Text