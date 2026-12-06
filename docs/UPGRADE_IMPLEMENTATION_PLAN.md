# SkillBridge AI — Future-Ready Engineering & Career Intelligence Platform Upgrade Plan

## 1. Executive Summary & Audit Findings
A comprehensive codebase audit was conducted across the Kotlin/Spring Boot backend, React 19/Vite frontend, JPA database entities, and external service integrations.

### Key Audit Findings & Deficiencies
1. **AI Assistant & Intelligence**:
   - Backend `AiController` was relying on simplistic keyword/substring matching (`when { lowerQ.contains(...) }`) with static canned responses.
   - Frontend `AiAssistantDrawer` contained fallback catch-blocks outputting hardcoded canned text when requests failed.
   - No live AI provider integration (Google Gemini / OpenAI REST) or environment-variable API keys existed in `.env.example`.
   - Floating chat buttons and widgets were duplicated across multiple views.
2. **Skill Training Pipeline**:
   - `FullSkillTrainingView.jsx` crashed immediately on render due to a syntax bug on line 99 (`track.totalModules.coerceAtLeast(1)` calling a Kotlin method on a JavaScript number).
   - Training lacked interactive lesson rendering, practical exercise submissions, scored mini-tests, and real-time competency recalculations.
3. **Exam Engine & Question Bank**:
   - `UniversalAssessmentService.kt` hardcoded questions to 8-10.
   - `QuestionBankService.kt` contained only ~25 hardcoded questions across only 3 branches (CSE, ECE, MECH), leaving 12 branches with zero questions and making 30/60/100-question assessments impossible.
4. **Coding Sandbox**:
   - `CodingExamService.kt` evaluated submissions by checking `code.length > 250` instead of actually executing the code.
5. **Phone OTP Verification**:
   - In mock mode, the service returned `mockOtp` in plain JSON. Missing SMS configurations were not clearly communicated to the user.
6. **Jobs & Internships**:
   - Listings were limited and generic, lacking broad engineering branch representation and authentic Indian engineering companies.
   - Displayed metrics and compensation formats needed strict INR normalization.
7. **Dashboard & UI**:
   - Hardcoded fallbacks (e.g., `skillScore ?? 78`) presented fabricated percentages to users without real assessment data.
   - UI navigation lacked the structured enterprise hierarchy specified in the prompt (`LEARN`, `CAREER`, `INTELLIGENCE`, `ACCOUNT`).

---

## 2. Upgrade Architecture & Implementation Phases

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                    SKILLBRIDGE INTELLIGENCE CORE ENGINE                      │
│   Gemini 1.5/2.0 API + OpenAI REST Provider  •  Candidate Context Ingestion  │
│   (Branch, Resume Skills, Assessment History, Goals, Adaptive Prompts)       │
└──────────────────────┬───────────────────────────────┬───────────────────────┘
                       │                               │
        ┌──────────────▼──────────────┐ ┌──────────────▼──────────────┐
        │   ADAPTIVE SKILL TRAINING   │ │     ADVANCED EXAM ENGINE    │
        │ • 15 Branch Learning Tracks │ │ • 15 Branch Question Banks  │
        │ • Multi-Step Lesson Engine  │ │ • Configurable Sizes        │
        │ • Practical Sandboxed Tasks │ │   (10, 30, 60, 100 Qs)      │
        │ • Mini-Tests & Scoring      │ │ • Anti-Repetition Engine    │
        │ • Re-assessment Validation  │ │   (SHA-256 Semantic Hash)   │
        └──────────────┬──────────────┘ └──────────────┬──────────────┘
                       │                               │
        ┌──────────────▼──────────────┐ ┌──────────────▼──────────────┐
        │     REAL CODING SANDBOX     │ │   INDIAN JOBS & INTERNSHIPS │
        │ • Python / JS / Java Runner │ │ • 100% INR Compensation     │
        │ • Isolated Subprocess Exec  │ │ • 15 Engineering Branches   │
        │ • Timeout & Memory Bounds   │ │ • Verified Indian Employers │
        │ • Test Case Verifier        │ │ • Application Tracking      │
        └──────────────┬──────────────┘ └──────────────┬──────────────┘
                       │                               │
        ┌──────────────▼───────────────────────────────▼──────────────┐
        │                 FUTURISTIC ENTERPRISE UI                    │
        │ • Restrained Palette: Midnight Navy (#101828), Indigo, Teal │
        │ • LEARN / CAREER / INTELLIGENCE / ACCOUNT Navigation        │
        │ • Real Computed Metrics (Zero Fake Stats)                   │
        │ • Unified AI Intelligence Center & Contextual Drawer        │
        └─────────────────────────────────────────────────────────────┘
```

### Phase 1: Backend Intelligence & AI Service (`SkillBridgeIntelligenceService`)
- Create real AI provider integration supporting Google Gemini API (`GEMINI_API_KEY`) and OpenAI-compatible API (`OPENAI_API_KEY`).
- Provide rich candidate context injection: engineering branch, resume claims, assessment scores, goal targets.
- Implement specialized AI actions:
  - Career guidance & advice
  - Technical question explanation & step-by-step math formulas
  - Code review, optimization & algorithmic analysis
  - Resume improvement & skill claim verification
  - Adaptive lesson generator & project recommendations
- Return honest status when API key is missing with clear setup instructions and database-grounded fallbacks.

### Phase 2: Full-Skill Training Pipeline End-to-End
- Fix JSX runtime syntax crash in `FullSkillTrainingView.jsx`.
- Enhance `FullSkillTrainingService.kt` to generate full curriculum pathways:
  - Lessons with theoretical foundations & architectural principles.
  - Practical exercises with interactive submission & verification.
  - Interactive mini-quizzes with real-time scoring.
  - Capstone project assignments with evaluation rubrics.
  - Navigation: Next Lesson, Previous Lesson, Practice, Submit, Re-assess.
  - Persist all lesson progress, exercise answers, test scores, and recalculate candidate mastery level.

### Phase 3: Comprehensive 15-Branch Question Bank & Exam Engine
- Expand `QuestionBankService.kt` with hundreds of curated questions across all 15 branches:
  1. CSE, 2. AIML, 3. AIDS, 4. IT, 5. ECE, 6. EEE, 7. MECH, 8. CIVIL, 9. CHEM, 10. BIOTECH, 11. AERO, 12. AUTO, 13. INST, 14. MECHTRON, 15. OTHER / Universal Aptitude.
- Support exam size presets:
  - Quick Practice: 10 questions
  - Standard Exam: 30 questions
  - Comprehensive Exam: 60 questions
  - Advanced Mock Exam: 100 questions
- Implement dynamic algorithmic problem generator for high-volume mock exams to prevent repetition.
- Anti-repetition engine checking question IDs, semantic hashes, and candidate history.

### Phase 4: Sandboxed Coding Execution Engine
- Implement real code evaluation runner for Python, JavaScript, Java, and SQL.
- Run code in isolated process with time limits (3-5s), memory limits, and input redirection.
- Evaluate sample and hidden test cases, reporting correctness, execution time, and stdout/stderr.

### Phase 5: Indian Engineering Jobs & Internships (INR Only)
- Implement genuine Indian opportunities across all 15 branches from top Indian engineering organizations.
- 100% INR compensation: ₹3.5 LPA - ₹24 LPA for jobs, ₹15,000 - ₹50,000/month for internships.
- Dedicated Jobs view and Internships view with branch, location, experience, and salary filters.

### Phase 6: Real Mobile OTP SMS Provider & Security
- Check for real SMS credentials (`TWILIO_ACCOUNT_SID`, `FAST2SMS_API_KEY`, `TWOFACTOR_API_KEY`, `MSG91_AUTH_KEY`).
- Return clear, honest status when SMS provider is unconfigured.
- Strictly hash OTP values with SHA-256 + salt; enforce 60s cooldown and 5-minute expiry.

### Phase 7: Futuristic Enterprise UI Redesign
- Implement the requested enterprise palette: `#101828` (Midnight Navy), `#3949AB` (Royal Indigo), `#0F766E` (Muted Teal), `#F8FAFC` (Cool White), `#344054` (Slate Text), `#E4E7EC` (Light Border).
- Redesign navigation into `LEARN`, `CAREER`, `INTELLIGENCE`, `ACCOUNT`.
- Rebuild personalized dashboard using real backend records with zero fabricated statistics.
- Consolidate AI entry points into one primary navigation item and a contextual drawer.
- Polish accessibility, keyboard navigation, and responsive typography.
