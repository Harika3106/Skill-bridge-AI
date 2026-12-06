package com.skillbridge.model

import com.fasterxml.jackson.annotation.JsonIgnore
import com.fasterxml.jackson.annotation.JsonIgnoreProperties
import jakarta.persistence.*
import java.time.Instant

// ─── Enums for Universal Engineering Verification ────────────────────────────

enum class QuestionDifficulty { BEGINNER, DEVELOPING, INTERMEDIATE, ADVANCED, EXPERT }

enum class QuestionType {
    MCQ, MULTI_SELECT, TRUE_FALSE, SCENARIO, DEBUGGING, NUMERICAL, CASE_STUDY, PRACTICAL, CODING
}

enum class ClaimVerificationStatus {
    NEEDS_VERIFICATION,
    PARTIALLY_VERIFIED,
    VERIFIED,
    NOT_DEMONSTRATED,
    INSUFFICIENT_EVIDENCE
}

enum class AssessmentType {
    UNIVERSAL_COMMON,
    BRANCH_TECHNICAL,
    RESUME_SPECIFIC,
    CODING_PRACTICAL,
    RETEST
}

enum class SessionStatus { IN_PROGRESS, COMPLETED, ABANDONED }

// ─── Engineering Branch Entity (Dynamic & Configurable) ──────────────────────

@Entity
@Table(name = "engineering_branches")
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class EngineeringBranch(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @Column(nullable = false, unique = true) var code: String = "",
    @Column(nullable = false) var name: String = "",
    var category: String = "Core Engineering",
    @Column(length = 2000) var description: String = "",
    @Column(length = 2000) var coreSubjects: String = "",
    var isDefault: Boolean = true,
    var createdAt: Instant = Instant.now()
)

// ─── Resume Skill Claim Entity ───────────────────────────────────────────────

@Entity
@Table(name = "resume_skill_claims")
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class ResumeSkillClaim(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id")
    @JsonIgnore var student: User? = null,
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id")
    @JsonIgnore var resume: Resume? = null,
    @Column(nullable = false) var skill: String = "",
    var category: String = "Technical",
    var claimedExperienceYears: Double = 1.0,
    @Column(length = 3000) var sourceContextSnippet: String = "",
    @Enumerated(EnumType.STRING) var verificationStatus: ClaimVerificationStatus = ClaimVerificationStatus.NEEDS_VERIFICATION,
    var initialScore: Double? = null,
    var demonstratedScore: Double? = null,
    var demonstratedLevel: String = "Needs Verification",
    @Column(length = 2000) var verificationNotes: String? = null,
    var verifiedAt: Instant? = null,
    var createdAt: Instant = Instant.now()
)

// ─── Question Bank Item Entity ───────────────────────────────────────────────

@Entity
@Table(name = "question_bank", indexes = [
    Index(name = "idx_qbank_branch", columnList = "branchCode"),
    Index(name = "idx_qbank_skill", columnList = "skill"),
    Index(name = "idx_qbank_section", columnList = "section"),
    Index(name = "idx_qbank_semhash", columnList = "semanticHash")
])
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class QuestionBankItem(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @Column(nullable = false, unique = true) var questionCode: String = "",
    var branchCode: String? = null, // null = Common to all engineering branches
    var skill: String? = null,
    var section: String = "ENGINEERING_FUNDAMENTALS",
    var topic: String = "General",
    @Enumerated(EnumType.STRING) var difficulty: QuestionDifficulty = QuestionDifficulty.INTERMEDIATE,
    @Enumerated(EnumType.STRING) var questionType: QuestionType = QuestionType.MCQ,
    @Column(length = 4000, nullable = false) var prompt: String = "",
    @Column(length = 4000, nullable = false) var optionsJson: String = "[]",
    @Column(length = 1000, nullable = false) var correctAnswer: String = "",
    @Column(length = 3000) var explanation: String = "",
    var timeLimitSeconds: Int = 90,
    var scoreWeight: Int = 10,
    @Column(nullable = false) var semanticHash: String = "",
    var problemFamily: String = "GEN_ENG",
    var createdAt: Instant = Instant.now()
)

// ─── Candidate Question History (Strict Non-Repetition Tracker) ──────────────

@Entity
@Table(name = "candidate_question_history", indexes = [
    Index(name = "idx_cqh_student", columnList = "student_id"),
    Index(name = "idx_cqh_qcode", columnList = "questionCode"),
    Index(name = "idx_cqh_hash", columnList = "semanticHash")
])
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class CandidateQuestionHistory(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id")
    @JsonIgnore var student: User? = null,
    @Column(nullable = false) var questionCode: String = "",
    @Column(nullable = false) var semanticHash: String = "",
    var problemFamily: String = "",
    var examType: String = "COMMON",
    var wasCorrect: Boolean = false,
    var scoreAwarded: Int = 0,
    var attemptedAt: Instant = Instant.now()
)

// ─── Coding Problem Entity ───────────────────────────────────────────────────

@Entity
@Table(name = "coding_problems", indexes = [
    Index(name = "idx_cp_family", columnList = "familyId"),
    Index(name = "idx_cp_branch", columnList = "branchCategory")
])
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class CodingProblem(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @Column(nullable = false, unique = true) var problemCode: String = "",
    @Column(nullable = false) var title: String = "",
    var branchCategory: String = "ALL_ENGINEERING", // ALL_ENGINEERING, COMPUTING, CIRCUIT, CORE_ENGG
    var supportedLanguages: String = "python,java,cpp,c,javascript,sql",
    @Enumerated(EnumType.STRING) var difficulty: QuestionDifficulty = QuestionDifficulty.INTERMEDIATE,
    @Column(nullable = false) var familyId: String = "",
    var variationIndex: Int = 1,
    @Column(length = 4000, nullable = false) var description: String = "",
    @Column(length = 1000) var inputFormat: String = "",
    @Column(length = 1000) var outputFormat: String = "",
    @Column(length = 1000) var constraints: String = "",
    @Column(length = 2000) var sampleInput: String = "",
    @Column(length = 2000) var sampleOutput: String = "",
    @Column(length = 8000) var testCasesJson: String = "[]",
    @Column(length = 4000) var starterCodeJson: String = "{}",
    var timeLimitMs: Int = 2000,
    var memoryLimitMb: Int = 256,
    var createdAt: Instant = Instant.now()
)

// ─── Coding Submission Entity ────────────────────────────────────────────────

@Entity
@Table(name = "coding_submissions")
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class CodingSubmission(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id")
    @JsonIgnore var student: User? = null,
    @Column(nullable = false) var problemCode: String = "",
    var language: String = "python",
    @Column(length = 8000) var code: String = "",
    var passedTestCases: Int = 0,
    var totalTestCases: Int = 0,
    var correctnessPercent: Double = 0.0,
    var codeQualityPercent: Double = 0.0,
    var efficiencyPercent: Double = 0.0,
    var finalScore: Double = 0.0,
    @Column(length = 4000) var evaluationDetailsJson: String = "{}",
    var submittedAt: Instant = Instant.now()
)

// ─── Universal Assessment Session Entity ─────────────────────────────────────

@Entity
@Table(name = "universal_assessment_sessions")
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class UniversalAssessmentSession(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @Column(nullable = false, unique = true) var sessionCode: String = "",
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id")
    @JsonIgnore var student: User? = null,
    @Enumerated(EnumType.STRING) var assessmentType: AssessmentType = AssessmentType.UNIVERSAL_COMMON,
    var branchCode: String? = null,
    @Column(length = 2000) var targetSkillsJson: String? = null,
    var totalQuestions: Int = 0,
    var completedQuestions: Int = 0,
    var overallScore: Double = 0.0,
    @Column(length = 4000) var sectionScoresJson: String = "{}",
    @Enumerated(EnumType.STRING) var status: SessionStatus = SessionStatus.IN_PROGRESS,
    var startedAt: Instant = Instant.now(),
    var completedAt: Instant? = null
)

// ─── Assessment Answer Entity ────────────────────────────────────────────────

@Entity
@Table(name = "assessment_answers")
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class AssessmentAnswer(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id")
    @JsonIgnore var session: UniversalAssessmentSession? = null,
    @Column(nullable = false) var questionCode: String = "",
    @Column(length = 2000) var selectedAnswer: String = "",
    var isCorrect: Boolean = false,
    var scoreAwarded: Double = 0.0,
    var timeSpentSeconds: Int = 0,
    var submittedAt: Instant = Instant.now()
)

// ─── Skill Mastery Record (Multi-Dimensional Competency Matrix) ──────────────

@Entity
@Table(name = "skill_mastery_records", indexes = [
    Index(name = "idx_smr_student", columnList = "student_id"),
    Index(name = "idx_smr_skill", columnList = "skill")
])
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class SkillMasteryRecord(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id")
    @JsonIgnore var student: User? = null,
    @Column(nullable = false) var skill: String = "",
    var category: String = "Technical",
    var knowledgeScore: Double = 0.0,
    var practicalScore: Double = 0.0,
    var problemSolvingScore: Double = 0.0,
    var codingScore: Double = 0.0,
    var scenarioScore: Double = 0.0,
    var consistencyScore: Double = 0.0,
    var initialScore: Double = 0.0,
    var currentScore: Double = 0.0,
    var growthPercent: Double = 0.0,
    var masteryLevel: String = "Developing", // Beginner, Developing, Intermediate, Advanced, Expert
    @Enumerated(EnumType.STRING) var verificationStatus: ClaimVerificationStatus = ClaimVerificationStatus.NEEDS_VERIFICATION,
    var evidenceCount: Int = 0,
    var lastAssessedAt: Instant = Instant.now(),
    var updatedAt: Instant = Instant.now()
)

// ─── Full Skill Training Track Entity ────────────────────────────────────────

@Entity
@Table(name = "skill_training_tracks")
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class SkillTrainingTrack(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id")
    @JsonIgnore var student: User? = null,
    @Column(nullable = false) var skill: String = "",
    var initialLevel: Int = 40,
    var currentLevel: Int = 40,
    var targetLevel: Int = 85,
    var trackDepth: String = "FOUNDATION_TO_ADVANCED",
    @Column(length = 8000) var modulesJson: String = "[]",
    @Column(length = 4000) var completedModulesJson: String = "[]",
    var practiceCompletedCount: Int = 0,
    var isReadyForRetest: Boolean = false,
    var updatedAt: Instant = Instant.now()
)

// ─── AI Technical Interview Session Entity ───────────────────────────────────

@Entity
@Table(name = "ai_interview_sessions")
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class AiInterviewSession(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id")
    @JsonIgnore var student: User? = null,
    var branch: String = "CSE",
    var projectTitle: String = "System Architecture",
    var projectTechnologies: String = "Java, Spring Boot, MySQL",
    @Column(length = 6000) var questionsJson: String = "[]",
    @Column(length = 8000) var responsesJson: String = "[]",
    @Column(length = 4000) var evaluationJson: String = "{}",
    var overallScore: Double = 0.0,
    @Column(length = 2000) var strengthsJson: String = "[]",
    @Column(length = 2000) var improvementAreasJson: String = "[]",
    var status: String = "COMPLETED",
    var createdAt: Instant = Instant.now()
)

// ─── Digital Skill Passport & Verification Report Entity ─────────────────────

@Entity
@Table(name = "digital_skill_passports")
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class DigitalSkillPassport(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @Column(nullable = false, unique = true) var reportId: String = "", // e.g. SB-2026-ENG-84920
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id")
    @JsonIgnore var student: User? = null,
    var candidateName: String = "",
    var branchName: String = "",
    var college: String? = null,
    var overallReadinessScore: Double = 0.0,
    var competencyTier: String = "Developing",
    @Column(length = 8000) var verifiedSkillsJson: String = "[]",
    @Column(length = 8000) var masteryMatrixJson: String = "{}",
    @Column(length = 4000) var careerMatchesJson: String = "[]",
    @Column(nullable = false) var securityHash: String = "",
    var verificationDate: Instant = Instant.now(),
    var isPublic: Boolean = true
)
