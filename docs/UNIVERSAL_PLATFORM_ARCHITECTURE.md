# SkillBridge AI – Universal Engineering Competency Platform Architecture & Documentation

## 1. System Overview
**SkillBridge AI** is an advanced, production-grade **Universal Resume-to-Skill Verification, Competency Development & Career Intelligence Platform** supporting all engineering disciplines.

### Core Workflow Pipeline
```
[ REGISTER / LOGIN ]
         ↓
[ SELECT / DETECT ENGINEERING BRANCH ] (CSE, AIML, AI&DS, IT, ECE, EEE, MECH, CIVIL, Chemical, Biotech, Aerospace, etc.)
         ↓
[ UPLOAD RESUME ] (PDF, DOCX, TXT with validation & drag-and-drop)
         ↓
[ RESUME INTELLIGENCE & CITATION ENGINE ] (Extracts claims with exact source context snippets)
         ↓
[ UNIVERSAL ENGINEERING COMMON EXAM ] (12 branch-neutral engineering & employability sections)
         ↓
[ BRANCH-SPECIFIC & RESUME-SPECIFIC EXAM ] (Adaptive technical depth, non-repeating questions)
         ↓
[ CODING & COMPUTATIONAL PROBLEM SOLVING ] (Multi-language test suite: Correctness, Quality, Efficiency)
         ↓
[ MULTI-DIMENSIONAL EVIDENCE VERIFICATION ] (Knowledge, Practical, Problem Solving, Coding, Consistency)
         ↓
[ FULL-SKILL ADAPTIVE TRAINING ] (ALL skills enrolled: Foundation → Intermediate → Advanced → Expert)
         ↓
[ NON-REPEATING RE-ASSESSMENT & RE-TEST ] (Controlled problem families, variant generation)
         ↓
[ SKILL MASTERY MATRIX & DYNAMIC RADAR ] (Before vs After training delta)
         ↓
[ AI PROJECT TECHNICAL INTERVIEW ] (Context-grounded architecture & contribution questions)
         ↓
[ DIGITAL SKILL PASSPORT & REPORT ] (Official report `SB-2026-ENG-XXXXX` + SHA-256 verification hash)
         ↓
[ CROSS-BRANCH CAREER MATCHING ] (Readiness %, skill gaps, salary benchmark, market demand)
         ↓
[ ADMIN & RECRUITER GOVERNANCE ] (Strictly real calculated metrics, verified candidate discovery)
```

---

## 2. Entity Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o{ RESUMES : uploads
    USERS ||--o{ RESUME_SKILL_CLAIMS : owns
    USERS ||--o{ UNIVERSAL_ASSESSMENT_SESSIONS : attempts
    USERS ||--o{ CANDIDATE_QUESTION_HISTORY : records
    USERS ||--o{ CODING_SUBMISSIONS : executes
    USERS ||--o{ SKILL_MASTERY_RECORDS : maintains
    USERS ||--o{ SKILL_TRAINING_TRACKS : develops
    USERS ||--o{ AI_INTERVIEW_SESSIONS : undergoes
    USERS ||--o| DIGITAL_SKILL_PASSPORTS : receives

    BRANCHES ||--o{ QUESTION_BANK : contextualizes
    QUESTION_BANK ||--o{ CANDIDATE_QUESTION_HISTORY : references
    UNIVERSAL_ASSESSMENT_SESSIONS ||--o{ ASSESSMENT_ANSWERS : contains
    CODING_PROBLEMS ||--o{ CODING_SUBMISSIONS : tests

    USERS {
        bigint id PK
        string email UK
        string password
        string name
        string role
        string department
        string organization
    }

    BRANCHES {
        bigint id PK
        string code UK
        string name
        string category
        text core_subjects
        boolean is_default
    }

    RESUME_SKILL_CLAIMS {
        bigint id PK
        bigint student_id FK
        string skill
        string category
        double claimed_experience_years
        text source_context_snippet
        string verification_status
        double initial_score
        double demonstrated_score
        string demonstrated_level
    }

    QUESTION_BANK {
        bigint id PK
        string question_code UK
        string section
        string branch_code
        string target_skill
        string difficulty
        text prompt
        text options_json
        string correct_answer
        string semantic_hash
    }

    CANDIDATE_QUESTION_HISTORY {
        bigint id PK
        bigint student_id FK
        bigint question_id FK
        string semantic_hash
        boolean answered_correctly
        timestamp served_at
    }

    UNIVERSAL_ASSESSMENT_SESSIONS {
        bigint id PK
        string session_code UK
        bigint student_id FK
        string assessment_type
        string branch_code
        double overall_score
        string status
    }

    CODING_PROBLEMS {
        bigint id PK
        string problem_code UK
        string family_id
        int variation_index
        string supported_languages
        text test_cases_json
    }

    SKILL_MASTERY_RECORDS {
        bigint id PK
        bigint student_id FK
        string skill
        double knowledge_score
        double practical_score
        double problem_solving_score
        double coding_score
        double consistency_score
        double initial_score
        double current_score
        double growth_percent
        string mastery_level
        string verification_status
    }

    DIGITAL_SKILL_PASSPORTS {
        bigint id PK
        string report_id UK
        bigint student_id FK
        string branch_code
        double overall_readiness_score
        string competency_tier
        string security_hash
    }
```

---

## 3. Supported Engineering Branches
The platform dynamically recognizes and maintains question banks for 15+ engineering faculties:
1. **CSE** – Computer Science & Engineering
2. **AIML** – Artificial Intelligence & Machine Learning
3. **AI&DS** – Artificial Intelligence & Data Science
4. **IT** – Information Technology
5. **ECE** – Electronics & Communication Engineering
6. **EEE** – Electrical & Electronics Engineering
7. **MECH** – Mechanical Engineering
8. **CIVIL** – Civil Engineering
9. **CHEM** – Chemical Engineering
10. **BIOTECH** – Biotechnology
11. **AERO** – Aerospace Engineering
12. **AUTO** – Automobile Engineering
13. **INST** – Instrumentation & Control Engineering
14. **MECHTRON** – Mechatronics Engineering
15. **OTHER** – Interdisciplinary / Custom Engineering (Extensible runtime registration via `POST /api/branches`)

---

## 4. The 12 Universal Common Assessment Sections (Branch-Neutral)
All engineering students regardless of branch are evaluated on universal employability fundamentals:
1. **Quantitative Aptitude**: Industrial rates, ratios, percentages, numerical estimation.
2. **Logical Reasoning**: Critical deduction, premise evaluation, workflow sequencing.
3. **Verbal Ability**: Technical clarity, synthesis of engineering reports, precise vocabulary.
4. **Data Interpretation**: Sensor dashboards, trend extrapolation, variance analysis.
5. **Problem Solving**: Root cause identification, constraint satisfaction, modular triage.
6. **Basic Engineering Mathematics**: Matrix determinants, rate-of-change, numerical methods.
7. **Engineering Fundamentals**: Dimensional units, thermodynamics basics, conservation laws.
8. **Digital Literacy**: Cloud data handling, version control basics, information security.
9. **Communication**: Stakeholder updates, specification drafting, cross-team handoffs.
10. **Workplace Problem Solving**: Schedule trade-offs, resource bottleneck resolution.
11. **Engineering Ethics**: Whistleblowing, public safety priority, intellectual property.
12. **Safety Awareness**: OSHA/ISO protocols, fail-safe procedures, personal protective gear.

---

## 5. Non-Repeating Question & Coding Problem Engine

### Anti-Repetition Mechanism:
1. Every question in the Question Bank is fingerprinted with a SHA-256 semantic hash based on its core prompt tokens and mathematical relationships.
2. When a candidate requests an assessment or re-test, the engine queries `CandidateQuestionHistory` for that student.
3. Any question with a matching `question_code` or `semantic_hash` that the candidate has previously encountered is excluded.
4. For coding problems, problems are organized into `family_id` clusters with distinct `variation_index` instances (e.g., duplicate finding vs. frequency thresholding vs. first non-repeating element). Re-tests cycle through subsequent variants to ensure candidates face fresh challenges.

---

## 6. REST API Reference

### 1. Authentication (`/api/auth`)
- `POST /api/auth/register` - Register candidate or recruiter
  - Body: `{ name, email, password, role, department, organization }`
- `POST /api/auth/login` - Authenticate and acquire JWT
  - Body: `{ email, password }`
  - Response: `{ token, type, id, email, name, role, department }`

### 2. Engineering Branches (`/api/branches`)
- `GET /api/branches` - List all supported engineering branches (Public)
- `POST /api/branches` - Register a new branch configuration dynamically (`ADMIN` role)

### 3. Resume Intelligence (`/api/resume`)
- `POST /api/resume/upload` - Upload PDF/DOCX/TXT resume (`multipart/form-data`)
  - Response: `ParsedResumeDto` (Personal details, branch auto-detection, CGPA, experience, projects, skills citations)
- `GET /api/resume/claims` - Retrieve candidate's structured skill claims with source snippets

### 4. Assessments (`/api/assessment`)
- `POST /api/assessment/start` - Initialize non-repeating assessment session
  - Body: `{ assessmentType: "UNIVERSAL_COMMON" | "BRANCH_TECHNICAL" | "RESUME_SPECIFIC" | "RETEST", branchCode, targetSkills }`
  - Response: `AssessmentSessionDto`
- `POST /api/assessment/answer` - Submit answer to active question
  - Body: `{ sessionCode, questionCode, selectedAnswer, timeSpentSeconds }`
  - Response: `SubmitAnswerResponse`
- `POST /api/assessment/submit` - Finalize assessment and compute section analytics
  - Body: `{ sessionCode }`
  - Response: `AssessmentResultDto`

### 5. Coding & Problem Solving (`/api/coding`)
- `GET /api/coding/problem?isRetest=false` - Retrieve next non-repeating coding problem
  - Response: `CodingProblemDto` (Title, constraints, test cases, starter code)
- `POST /api/coding/submit` - Execute multi-factor code evaluation
  - Body: `{ problemCode, language, code }`
  - Response: `CodingEvaluationDto` (Pass rate, correctness %, code quality %, efficiency %, final score %, verdict)

### 6. Full-Skill Adaptive Training (`/api/training`)
- `GET /api/training/tracks` - Get adaptive training tracks for all resume skills
- `POST /api/training/complete-module` - Mark theory & practical tasks complete
  - Body: `{ skill, moduleId, practicalNotes }`

### 7. Skill Mastery Matrix & Radar (`/api/mastery`)
- `GET /api/mastery/matrix` - Retrieve multi-factor competency matrix
- `GET /api/mastery/radar` - Retrieve before vs after radar datapoints

### 8. AI Technical Interview (`/api/interview`)
- `POST /api/interview/start` - Generate project-grounded architecture questions
  - Body: `{ projectName, technologiesUsed, roleDescription }`
- `POST /api/interview/submit` - Submit interview answers for depth evaluation

### 9. Digital Skill Passport & Career Matching (`/api/skill-passport`, `/api/careers`)
- `GET /api/skill-passport` - Retrieve candidate's official passport (`SB-2026-ENG-XXXXX`)
- `GET /api/skill-passport/{reportId}` - Public verification lookup (Public)
- `GET /api/careers/match` - Multi-branch career readiness matches & development gaps

### 10. Admin & Industry Recruitment (`/api/admin`, `/api/industry`)
- `GET /api/admin/universal-analytics` - Real calculated database metrics (`ADMIN` role)
- `POST /api/industry/candidates` - Search verified candidates by branch & skill (`INDUSTRY` role)

---

## 7. Demo Accounts & Verification Credentials
| Role | Email | Password | Primary Capabilities |
| :--- | :--- | :--- | :--- |
| **Student** | `student@skillbridge.ai` | `password123` | Complete universal workflow, exams, coding, training, passport |
| **Recruiter** | `recruiter@technova.com` | `password123` | Talent search, verified competency filtering, applicant screening |
| **Academician** | `faculty@university.edu` | `password123` | Student mentorship, curriculum alignment, cohort progress |
| **Institution** | `institution@university.edu` | `password123` | Department analytics, placement readiness, accreditation metrics |
| **Admin** | `admin@skillbridge.ai` | `password123` | Platform analytics, dynamic branch registration, question oversight |
