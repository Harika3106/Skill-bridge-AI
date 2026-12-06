package com.skillbridge.model

import java.time.Instant

// ─── Branch DTOs ─────────────────────────────────────────────────────────────

data class BranchDto(
    val id: Long?,
    val code: String,
    val name: String,
    val category: String,
    val description: String,
    val coreSubjects: List<String>,
    val isDefault: Boolean
) {
    companion object {
        fun from(b: EngineeringBranch) = BranchDto(
            id = b.id,
            code = b.code,
            name = b.name,
            category = b.category,
            description = b.description,
            coreSubjects = b.coreSubjects.split(",").map { it.trim() }.filter { it.isNotBlank() },
            isDefault = b.isDefault
        )
    }
}

data class CreateBranchRequest(
    val code: String,
    val name: String,
    val category: String = "Core Engineering",
    val description: String = "",
    val coreSubjects: List<String> = emptyList()
)

// ─── Resume Intelligence DTOs ────────────────────────────────────────────────

data class ExtractedSourceCitation(
    val item: String,
    val section: String,
    val contextSnippet: String,
    val confidence: Double = 0.95
)

data class ParsedResumeDto(
    val resumeId: Long,
    val fileName: String,
    val personalDetails: Map<String, String>,
    val detectedBranch: String,
    val detectedDegree: String,
    val college: String?,
    val cgpa: String?,
    val graduationYear: String?,
    val experienceYears: Double,
    val technicalSkills: List<ExtractedSourceCitation>,
    val softSkills: List<ExtractedSourceCitation>,
    val tools: List<ExtractedSourceCitation>,
    val programmingLanguages: List<ExtractedSourceCitation>,
    val frameworks: List<ExtractedSourceCitation>,
    val databases: List<ExtractedSourceCitation>,
    val cloudTechnologies: List<ExtractedSourceCitation>,
    val domainSkills: List<ExtractedSourceCitation>,
    val certifications: List<String>,
    val projects: List<Map<String, Any>>,
    val structuredClaims: List<ResumeSkillClaimDto>
)

data class ResumeSkillClaimDto(
    val id: Long?,
    val skill: String,
    val category: String,
    val claimedExperienceYears: Double,
    val sourceContextSnippet: String,
    val verificationStatus: String,
    val initialScore: Double?,
    val demonstratedScore: Double?,
    val demonstratedLevel: String,
    val verificationNotes: String?,
    val verifiedAt: Instant?
) {
    companion object {
        fun from(c: ResumeSkillClaim) = ResumeSkillClaimDto(
            id = c.id,
            skill = c.skill,
            category = c.category,
            claimedExperienceYears = c.claimedExperienceYears,
            sourceContextSnippet = c.sourceContextSnippet,
            verificationStatus = c.verificationStatus.name,
            initialScore = c.initialScore,
            demonstratedScore = c.demonstratedScore,
            demonstratedLevel = c.demonstratedLevel,
            verificationNotes = c.verificationNotes,
            verifiedAt = c.verifiedAt
        )
    }
}

// ─── Assessment DTOs ──────────────────────────────────────────────────────────

data class AssessmentQuestionDto(
    val questionCode: String,
    val section: String,
    val topic: String,
    val difficulty: String,
    val questionType: String,
    val prompt: String,
    val options: List<String>,
    val timeLimitSeconds: Int,
    val scoreWeight: Int
)

data class StartAssessmentRequest(
    val assessmentType: AssessmentType,
    val branchCode: String? = null,
    val targetSkills: List<String>? = null,
    val examLength: Int? = null
)

data class AssessmentSessionDto(
    val sessionCode: String,
    val assessmentType: String,
    val branchCode: String?,
    val totalQuestions: Int,
    val completedQuestions: Int,
    val questions: List<AssessmentQuestionDto>,
    val status: String,
    val startedAt: Instant
)

data class SubmitAnswerRequest(
    val sessionCode: String,
    val questionCode: String,
    val selectedAnswer: String,
    val timeSpentSeconds: Int = 10
)

data class SubmitAnswerResponse(
    val questionCode: String,
    val isCorrect: Boolean,
    val scoreAwarded: Double,
    val explanation: String,
    val completedCount: Int,
    val totalCount: Int
)

data class AssessmentResultDto(
    val sessionCode: String,
    val assessmentType: String,
    val totalQuestions: Int,
    val correctAnswers: Int,
    val overallPercentage: Double,
    val sectionScores: Map<String, Double>,
    val skillImpacts: List<Map<String, Any>>,
    val performanceTier: String,
    val recommendations: List<String>
)

// ─── Coding Exam DTOs ────────────────────────────────────────────────────────

data class CodingProblemDto(
    val problemCode: String,
    val title: String,
    val branchCategory: String,
    val supportedLanguages: List<String>,
    val difficulty: String,
    val description: String,
    val inputFormat: String,
    val outputFormat: String,
    val constraints: String,
    val sampleInput: String,
    val sampleOutput: String,
    val starterCodes: Map<String, String>,
    val timeLimitMs: Int,
    val memoryLimitMb: Int
)

data class SubmitCodeRequest(
    val problemCode: String,
    val language: String,
    val code: String
)

data class TestCaseResult(
    val testCaseNumber: Int,
    val input: String,
    val expectedOutput: String,
    val actualOutput: String,
    val passed: Boolean,
    val isHidden: Boolean
)

data class CodingEvaluationDto(
    val problemCode: String,
    val language: String,
    val passedTestCases: Int,
    val totalTestCases: Int,
    val correctnessPercent: Double,
    val codeQualityPercent: Double,
    val efficiencyPercent: Double,
    val finalScore: Double,
    val executionVerdict: String,
    val testCaseResults: List<TestCaseResult>,
    val feedback: String
)

// ─── Full Skill Training DTOs ────────────────────────────────────────────────

data class TrainingModuleDto(
    val moduleId: String,
    val title: String,
    val level: String, // FOUNDATION, INTERMEDIATE, ADVANCED, EXPERT
    val learningObjectives: List<String>,
    val theoryContent: String,
    val practicalTask: String,
    val practiceCodeOrSolution: String,
    val exercises: List<TrainingExerciseDto> = emptyList(),
    val miniTest: List<MiniTestQuestionDto> = emptyList(),
    val projectTask: TrainingProjectDto? = null,
    val isCompleted: Boolean = false
)

data class SkillTrainingTrackDto(
    val id: Long?,
    val skill: String,
    val initialLevel: Int,
    val currentLevel: Int,
    val targetLevel: Int,
    val trackDepth: String,
    val modules: List<TrainingModuleDto>,
    val completedCount: Int,
    val totalModules: Int,
    val practiceCompletedCount: Int,
    val isReadyForRetest: Boolean
)

data class CompleteTrainingModuleRequest(
    val skill: String,
    val moduleId: String,
    val practicalNotes: String? = null
)

// ─── Skill Mastery & Radar DTOs ──────────────────────────────────────────────

data class SkillMasteryItemDto(
    val skill: String,
    val category: String,
    val knowledgeScore: Double,
    val practicalScore: Double,
    val problemSolvingScore: Double,
    val codingScore: Double,
    val scenarioScore: Double,
    val consistencyScore: Double,
    val initialScore: Double,
    val currentScore: Double,
    val growthPercent: Double,
    val masteryLevel: String,
    val verificationStatus: String,
    val evidenceCount: Int,
    val lastAssessedAt: Instant
) {
    companion object {
        fun from(m: SkillMasteryRecord) = SkillMasteryItemDto(
            skill = m.skill,
            category = m.category,
            knowledgeScore = m.knowledgeScore,
            practicalScore = m.practicalScore,
            problemSolvingScore = m.problemSolvingScore,
            codingScore = m.codingScore,
            scenarioScore = m.scenarioScore,
            consistencyScore = m.consistencyScore,
            initialScore = m.initialScore,
            currentScore = m.currentScore,
            growthPercent = m.growthPercent,
            masteryLevel = m.masteryLevel,
            verificationStatus = m.verificationStatus.name,
            evidenceCount = m.evidenceCount,
            lastAssessedAt = m.lastAssessedAt
        )
    }
}

data class SkillRadarPointDto(
    val skill: String,
    val beforeScore: Double,
    val afterScore: Double,
    val targetScore: Double = 90.0
)

data class SkillMasteryMatrixDto(
    val candidateName: String,
    val branch: String,
    val totalSkillsTracked: Int,
    val verifiedExpertCount: Int,
    val verifiedAdvancedCount: Int,
    val overallCompetencyAverage: Double,
    val averageGrowth: Double,
    val skills: List<SkillMasteryItemDto>,
    val radarPoints: List<SkillRadarPointDto>
)

// ─── AI Technical Interview DTOs ─────────────────────────────────────────────

data class AiInterviewStartRequest(
    val track: String = "SYSTEM_ARCHITECTURE",
    val targetRole: String? = null
)

data class AiInterviewQuestionDto(
    val id: Int,
    val category: String,
    val question: String,
    val intent: String,
    val modelAnswer: String? = null
)

data class AiInterviewStartResponse(
    val interviewId: Long,
    val projectTitle: String,
    val technologies: String,
    val branch: String,
    val track: String = "SYSTEM_ARCHITECTURE",
    val questions: List<AiInterviewQuestionDto>
)

data class AiInterviewSubmitRequest(
    val interviewId: Long,
    val responses: List<String>
)

data class AiInterviewEvaluationDto(
    val interviewId: Long,
    val overallScore: Double,
    val performanceTier: String,
    val architectureDepth: Double,
    val tradeOffAwareness: Double,
    val practicalContribution: Double,
    val strengths: List<String>,
    val improvementAreas: List<String>,
    val examinerNotes: String,
    val modelAnswers: List<String> = emptyList()
)

// ─── Practical Engineering Project Lab DTOs ────────────────────────────────

data class ProjectMilestoneDto(
    val id: String,
    val title: String,
    val description: String,
    val deliverables: String,
    val completed: Boolean = false
)

data class ProjectLabItemDto(
    val projectCode: String,
    val title: String,
    val branchCode: String,
    val branchName: String,
    val difficulty: String, // BEGINNER, INTERMEDIATE, ADVANCED_CAPSTONE
    val estimatedHours: Int,
    val description: String,
    val architectureSpec: String,
    val targetSkills: List<String>,
    val milestones: List<ProjectMilestoneDto>,
    val testCriteria: List<String>,
    val industryPartner: String? = null,
    val status: String = "AVAILABLE", // AVAILABLE, IN_PROGRESS, COMPLETED, EVIDENCED
    val repoUrl: String? = null,
    val liveDemoUrl: String? = null,
    val verifiedScore: Int? = null
)

data class SubmitProjectRequest(
    val projectCode: String,
    val repoUrl: String,
    val liveDemoUrl: String? = null,
    val architecturalNotes: String = "",
    val completedMilestoneIds: List<String> = emptyList()
)

data class AttachProjectEvidenceRequest(
    val projectCode: String,
    val targetSkill: String,
    val repoUrl: String,
    val liveDemoUrl: String? = null,
    val designNotes: String = ""
)

data class AttachProjectEvidenceResponse(
    val success: Boolean,
    val message: String,
    val evidencedSkill: String,
    val newTrustLevel: String,
    val verifiedScore: Int,
    val evidenceId: Long?
)

// ─── Digital Skill Passport & Career Matching DTOs ───────────────────────────

data class UniversalCareerMatchDto(
    val roleTitle: String,
    val domain: String,
    val recommendedBranch: String,
    val matchPercentage: Double,
    val requiredSkills: List<String>,
    val verifiedMatchedSkills: List<String>,
    val developmentGaps: List<String>,
    val medianSalaryRange: String,
    val marketDemandIndex: String
)

data class DigitalSkillPassportDto(
    val reportId: String,
    val candidateName: String,
    val candidateEmail: String,
    val branchCode: String,
    val branchName: String,
    val college: String?,
    val overallReadinessScore: Double,
    val competencyTier: String,
    val verificationDate: Instant,
    val securityHash: String,
    val verifiedClaims: List<ResumeSkillClaimDto>,
    val masteryMatrix: List<SkillMasteryItemDto>,
    val radarPoints: List<SkillRadarPointDto>,
    val topCareerMatches: List<UniversalCareerMatchDto>,
    val platformNotice: String = "SkillBridge AI Verified Competency Assessment Report. Algorithmic, evidence-based demonstration."
)

// ─── Admin & Industry Analytics DTOs ─────────────────────────────────────────

data class AdminUniversalAnalyticsDto(
    val totalUsers: Long,
    val totalResumesParsed: Long,
    val totalAssessmentsCompleted: Long,
    val totalSkillsVerified: Long,
    val totalSkillsInTraining: Long,
    val averageGrowthPercent: Double,
    val branchDistribution: Map<String, Long>,
    val assessmentTypeCounts: Map<String, Long>,
    val topVerifiedSkills: Map<String, Long>,
    val competencyTierDistribution: Map<String, Long>
)

data class IndustryCandidateFilterRequest(
    val branch: String? = null,
    val skill: String? = null,
    val minimumMasteryLevel: String? = null, // EXPERT, ADVANCED, INTERMEDIATE
    val minimumReadinessScore: Double? = null,
    val experienceMinYears: Double? = null
)

data class VerifiedCandidateSummaryDto(
    val candidateId: Long,
    val name: String,
    val branch: String,
    val college: String?,
    val readinessScore: Double,
    val topVerifiedSkills: List<Map<String, Any>>,
    val totalVerifiedCount: Int,
    val reportId: String?
)

// ─── SkillBridge Central Intelligence DTOs ────────────────────────────────────

data class IntelligenceQueryRequest(
    val query: String,
    val contextPage: String? = null,
    val topic: String? = null,
    val codeSnippet: String? = null,
    val language: String? = null,
    val conversationHistory: List<Map<String, String>> = emptyList()
)

data class IntelligenceResponse(
    val response: String,
    val provider: String,
    val model: String,
    val isLiveProvider: Boolean,
    val followUpSuggestions: List<String> = emptyList(),
    val citations: List<String> = emptyList(),
    val nextActionSteps: List<String> = emptyList()
)

data class CodeReviewRequest(
    val problemCode: String? = null,
    val language: String,
    val code: String
)

data class CodeReviewResponse(
    val correctnessAnalysis: String,
    val timeComplexity: String,
    val spaceComplexity: String,
    val edgeCases: List<String>,
    val optimizationSuggestions: List<String>,
    val refactoredCode: String? = null
)

data class QuestionExplanationRequest(
    val questionCode: String,
    val prompt: String,
    val selectedAnswer: String,
    val correctAnswer: String,
    val topic: String
)

data class QuestionExplanationResponse(
    val stepByStepDerivation: String,
    val formulasUsed: List<String>,
    val distractorAnalysis: Map<String, String>,
    val keyTakeaway: String
)

data class CareerRoadmapRequest(
    val targetRole: String? = null,
    val durationDays: Int = 30,
    val focusBranch: String? = null
)

data class RoadmapMilestoneDto(
    val dayRange: String,
    val milestoneTitle: String,
    val focusSkills: List<String>,
    val practicalDeliverable: String,
    val recommendedProjects: List<String>
)

data class CareerRoadmapResponse(
    val title: String,
    val durationDays: Int,
    val milestones: List<RoadmapMilestoneDto>,
    val weeklyCommitmentHours: Int
)

// ─── Enhanced Training Module DTOs ───────────────────────────────────────────

data class TrainingExerciseDto(
    val exerciseId: String,
    val title: String,
    val prompt: String,
    val starterCode: String? = null,
    val solutionReference: String? = null,
    val expectedKeywords: List<String> = emptyList()
)

data class MiniTestQuestionDto(
    val questionId: String,
    val prompt: String,
    val options: List<String>,
    val correctAnswerIndex: Int,
    val explanation: String
)

data class TrainingProjectDto(
    val projectId: String,
    val title: String,
    val objectives: List<String>,
    val deliverables: List<String>,
    val evaluationCriteria: List<String>
)

data class SubmitExerciseRequest(
    val skill: String,
    val moduleId: String,
    val exerciseId: String,
    val submissionTextOrCode: String
)

data class SubmitMiniTestRequest(
    val skill: String,
    val moduleId: String,
    val answers: Map<String, Int> // questionId -> selectedIndex
)

data class SubmitMiniTestResponse(
    val score: Int,
    val total: Int,
    val passed: Boolean,
    val percentage: Double,
    val feedback: String,
    val updatedSkillScore: Double
)
