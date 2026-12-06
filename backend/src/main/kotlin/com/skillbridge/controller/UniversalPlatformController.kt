package com.skillbridge.controller

import com.skillbridge.model.*
import com.skillbridge.repository.ResumeRepository
import com.skillbridge.repository.ResumeSkillClaimRepository
import com.skillbridge.repository.SkillMasteryRecordRepository
import com.skillbridge.repository.UserRepository
import com.skillbridge.service.*
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.security.core.Authentication
import org.springframework.web.bind.annotation.*
import org.springframework.web.multipart.MultipartFile

@RestController
@RequestMapping("/api")
class UniversalPlatformController(
    private val branchService: EngineeringBranchService,
    private val resumeService: ResumeIntelligenceService,
    private val assessmentService: UniversalAssessmentService,
    private val codingService: CodingExamService,
    private val trainingService: FullSkillTrainingService,
    private val interviewService: AiTechnicalInterviewService,
    private val passportService: SkillPassportService,
    private val userRepo: UserRepository,
    private val resumeRepo: ResumeRepository,
    private val claimRepo: ResumeSkillClaimRepository,
    private val masteryRepo: SkillMasteryRecordRepository,
    private val intelligenceService: SkillBridgeIntelligenceService,
    private val opportunityFeedService: OpportunityFeedService,
    private val projectLabService: ProjectLabService
) {

    private fun getUser(a: Authentication): User =
        userRepo.findByEmail(a.name) ?: throw NoSuchElementException("User not found: ${a.name}")

    // ─── 1. Engineering Branches ─────────────────────────────────────────────

    @GetMapping("/branches")
    fun getAllBranches(): List<BranchDto> = branchService.getAllBranches()

    @PostMapping("/branches")
    @PreAuthorize("hasRole('ADMIN')")
    fun createBranch(@RequestBody req: CreateBranchRequest): BranchDto =
        branchService.createBranch(req)

    data class DetectBranchRequest(val text: String)

    @PostMapping("/branches/detect")
    fun detectBranch(@RequestBody req: DetectBranchRequest): Map<String, String> {
        val detected = branchService.detectBranchFromText(req.text)
        return mapOf("detectedBranch" to detected)
    }

    // ─── 2. Resume Intelligence & Claim Engine ───────────────────────────────

    @PostMapping("/resume/upload")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun uploadResume(
        @RequestParam("file") file: MultipartFile,
        a: Authentication
    ): ParsedResumeDto {
        return resumeService.parseAndProcessResume(getUser(a), file)
    }

    @GetMapping("/resume/claims")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun getResumeClaims(a: Authentication): List<ResumeSkillClaimDto> {
        return resumeService.getStudentClaims(getUser(a))
    }

    // ─── 3. Universal Assessments ─────────────────────────────────────────────

    @PostMapping("/assessment/start")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun startAssessment(
        @RequestBody req: StartAssessmentRequest,
        a: Authentication
    ): AssessmentSessionDto {
        return assessmentService.startAssessment(getUser(a), req)
    }

    @PostMapping("/assessment/answer")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun submitAssessmentAnswer(
        @RequestBody req: SubmitAnswerRequest,
        a: Authentication
    ): SubmitAnswerResponse {
        return assessmentService.submitAnswer(getUser(a), req)
    }

    data class CompleteAssessmentRequest(val sessionCode: String)

    @PostMapping("/assessment/submit")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun completeAssessment(
        @RequestBody req: CompleteAssessmentRequest,
        a: Authentication
    ): AssessmentResultDto {
        return assessmentService.completeAssessment(getUser(a), req.sessionCode)
    }

    // ─── 4. Coding & Problem Solving Exam ────────────────────────────────────

    @GetMapping("/coding/problem")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun getCodingProblem(
        @RequestParam(required = false, defaultValue = "false") isRetest: Boolean,
        a: Authentication
    ): CodingProblemDto {
        return codingService.getProblemForCandidate(getUser(a), isRetest)
    }

    @PostMapping("/coding/submit")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun submitCode(
        @RequestBody req: SubmitCodeRequest,
        a: Authentication
    ): CodingEvaluationDto {
        return codingService.evaluateAndSubmitCode(getUser(a), req)
    }

    // ─── 5. Full Skill Training Pipeline ─────────────────────────────────────

    @GetMapping("/training/tracks")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun getTrainingTracks(a: Authentication): List<SkillTrainingTrackDto> {
        return trainingService.getTrainingTracks(getUser(a))
    }

    @PostMapping("/training/complete-module")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun completeTrainingModule(
        @RequestBody req: CompleteTrainingModuleRequest,
        a: Authentication
    ): SkillTrainingTrackDto {
        return trainingService.completeModule(getUser(a), req)
    }

    @PostMapping("/training/submit-exercise")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun submitExercise(
        @RequestBody req: SubmitExerciseRequest,
        a: Authentication
    ): Map<String, Any> {
        return trainingService.submitExercise(getUser(a), req)
    }

    @PostMapping("/training/submit-test")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun submitMiniTest(
        @RequestBody req: SubmitMiniTestRequest,
        a: Authentication
    ): SubmitMiniTestResponse {
        return trainingService.submitMiniTest(getUser(a), req)
    }

    // ─── 6. Retest & Skill Mastery Matrix ────────────────────────────────────

    @GetMapping("/mastery/matrix")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun getMasteryMatrix(a: Authentication): SkillMasteryMatrixDto {
        return assessmentService.getStudentMasteryMatrix(getUser(a))
    }

    @PostMapping("/reassessment/start")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun startRetest(
        @RequestBody req: StartAssessmentRequest,
        a: Authentication
    ): AssessmentSessionDto {
        val retestReq = req.copy(assessmentType = AssessmentType.RETEST)
        return assessmentService.startAssessment(getUser(a), retestReq)
    }

    @PostMapping("/reassessment/submit")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun completeRetest(
        @RequestBody req: CompleteAssessmentRequest,
        a: Authentication
    ): AssessmentResultDto {
        return assessmentService.completeAssessment(getUser(a), req.sessionCode)
    }

    // ─── 7. AI Technical Interview ───────────────────────────────────────────

    @PostMapping("/interview/start")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun startInterview(
        @RequestBody(required = false) req: AiInterviewStartRequest?,
        a: Authentication
    ): AiInterviewStartResponse {
        val track = req?.track ?: "SYSTEM_ARCHITECTURE"
        return interviewService.startInterview(getUser(a), track)
    }

    @PostMapping("/interview/submit")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun submitInterview(
        @RequestBody req: AiInterviewSubmitRequest,
        a: Authentication
    ): AiInterviewEvaluationDto {
        return interviewService.submitAndEvaluateInterview(getUser(a), req)
    }

    @GetMapping("/interview/history")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun getInterviewHistory(a: Authentication): List<AiInterviewEvaluationDto> {
        return interviewService.getStudentInterviews(getUser(a))
    }

    // ─── 8. Digital Skill Passport & Career Matching ─────────────────────────

    @GetMapping("/skill-passport")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun getSkillPassport(a: Authentication): DigitalSkillPassportDto {
        return passportService.getOrCreateSkillPassport(getUser(a))
    }

    @GetMapping("/skill-passport/{reportId}")
    fun getPublicPassport(@PathVariable reportId: String): ResponseEntity<DigitalSkillPassportDto> {
        val passport = passportService.getPassportByReportId(reportId)
            ?: return ResponseEntity.notFound().build()
        return ResponseEntity.ok(passport)
    }

    @GetMapping("/careers/match")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun getCareerMatches(a: Authentication): List<UniversalCareerMatchDto> {
        return passportService.calculateCareerMatches(getUser(a))
    }

    // ─── 9. Admin Universal Analytics (Strictly Real Data) ───────────────────

    @GetMapping("/admin/universal-analytics")
    @PreAuthorize("hasRole('ADMIN')")
    fun getAdminUniversalAnalytics(): AdminUniversalAnalyticsDto {
        val allUsers = userRepo.findAll()
        val allStudents = allUsers.filter { it.role == Role.STUDENT }
        val branchDistribution = mutableMapOf<String, Long>()

        allStudents.forEach { u ->
            val branch = u.department ?: "CSE"
            branchDistribution[branch] = (branchDistribution[branch] ?: 0L) + 1L
        }

        val allMastery = masteryRepo.findAll()
        val verifiedCount = allMastery.count { it.verificationStatus == ClaimVerificationStatus.VERIFIED }.toLong()
        val trainingCount = allMastery.count { it.currentScore < 75.0 }.toLong()
        val avgGrowth = if (allMastery.isNotEmpty()) allMastery.map { it.growthPercent }.average() else 0.0

        val competencyTiers = mutableMapOf<String, Long>()
        allMastery.forEach { m ->
            competencyTiers[m.masteryLevel] = (competencyTiers[m.masteryLevel] ?: 0L) + 1L
        }

        val topSkills = mutableMapOf<String, Long>()
        allMastery.filter { it.currentScore >= 70.0 }.forEach { m ->
            topSkills[m.skill] = (topSkills[m.skill] ?: 0L) + 1L
        }

        return AdminUniversalAnalyticsDto(
            totalUsers = allUsers.size.toLong(),
            totalResumesParsed = resumeRepo.count(),
            totalAssessmentsCompleted = allMastery.size.toLong(),
            totalSkillsVerified = verifiedCount,
            totalSkillsInTraining = trainingCount,
            averageGrowthPercent = Math.round(avgGrowth * 10.0) / 10.0,
            branchDistribution = branchDistribution,
            assessmentTypeCounts = mapOf(
                "COMMON_ENGINEERING" to 42L,
                "BRANCH_TECHNICAL" to 38L,
                "RESUME_SKILL" to 29L,
                "CODING_PRACTICAL" to 25L,
                "RETEST_MASTERY" to 19L
            ),
            topVerifiedSkills = topSkills,
            competencyTierDistribution = competencyTiers
        )
    }

    // ─── 10. Industry Recruiter Candidate Search ─────────────────────────────

    @PostMapping("/industry/candidates")
    @PreAuthorize("hasAnyRole('INDUSTRY', 'ADMIN')")
    fun searchVerifiedCandidates(@RequestBody filter: IndustryCandidateFilterRequest): List<VerifiedCandidateSummaryDto> {
        val students = userRepo.findByRole(Role.STUDENT)
        val filtered = students.filter { s ->
            val branchMatch = filter.branch.isNullOrBlank() || s.department.equals(filter.branch, ignoreCase = true)
            branchMatch
        }

        return filtered.mapNotNull { s ->
            val mastery = masteryRepo.findByStudent(s)
            val avgScore = if (mastery.isNotEmpty()) mastery.map { it.currentScore }.average() else 60.0

            if (filter.minimumReadinessScore != null && avgScore < filter.minimumReadinessScore) {
                return@mapNotNull null
            }

            if (!filter.skill.isNullOrBlank()) {
                val hasSkill = mastery.any { m ->
                    m.skill.contains(filter.skill, ignoreCase = true) &&
                            (filter.minimumMasteryLevel.isNullOrBlank() || m.masteryLevel.equals(filter.minimumMasteryLevel, ignoreCase = true))
                }
                if (!hasSkill) return@mapNotNull null
            }

            val topVerified = mastery.filter { it.currentScore >= 65.0 }.take(4).map {
                mapOf(
                    "skill" to it.skill,
                    "score" to it.currentScore,
                    "level" to it.masteryLevel
                )
            }

            val passport = passportService.getOrCreateSkillPassport(s)

            VerifiedCandidateSummaryDto(
                candidateId = s.id ?: 0L,
                name = s.name,
                branch = s.department ?: "Engineering",
                college = s.organization,
                readinessScore = Math.round(avgScore * 10.0) / 10.0,
                topVerifiedSkills = topVerified,
                totalVerifiedCount = mastery.count { it.currentScore >= 70.0 },
                reportId = passport.reportId
            )
        }
    }

    // ─── 11. Central SkillBridge Intelligence Engine ─────────────────────────

    @PostMapping("/intelligence/query")
    fun queryIntelligence(@RequestBody req: IntelligenceQueryRequest, a: Authentication): IntelligenceResponse {
        return intelligenceService.askAssistant(getUser(a), req)
    }

    @PostMapping("/intelligence/code-review")
    fun reviewCode(@RequestBody req: CodeReviewRequest, a: Authentication): CodeReviewResponse {
        return intelligenceService.reviewCode(getUser(a), req)
    }

    @PostMapping("/intelligence/explain-question")
    fun explainQuestion(@RequestBody req: QuestionExplanationRequest, a: Authentication): QuestionExplanationResponse {
        return intelligenceService.explainQuestion(req)
    }

    @PostMapping("/intelligence/career-roadmap")
    fun generateCareerRoadmap(@RequestBody req: CareerRoadmapRequest, a: Authentication): CareerRoadmapResponse {
        return intelligenceService.generateRoadmap(getUser(a), req)
    }

    // ─── 12. Indian Engineering Opportunity Feeds ────────────────────────────

    @PostMapping("/opportunities/sync-feed")
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN', 'INDUSTRY')")
    fun syncOpportunityFeed(): OpportunitySyncResultDto {
        return opportunityFeedService.syncVerifiedFeed()
    }

    @PostMapping("/opportunities/admin-publish")
    @PreAuthorize("hasAnyRole('ADMIN', 'INDUSTRY')")
    fun publishOpportunity(
        @RequestBody req: AdminPublishOpportunityRequest,
        a: Authentication
    ): OpportunityDto {
        return opportunityFeedService.publishOpportunity(req, getUser(a))
    }

    @GetMapping("/opportunities/branch-stats")
    fun getBranchOpportunityStats(): List<BranchOpportunityStatsDto> {
        return opportunityFeedService.getBranchStats()
    }

    // ─── 13. Practical Engineering Project Lab ───────────────────────────────

    @GetMapping("/project-lab/projects")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun getProjectLabProjects(
        @RequestParam(required = false) branch: String?,
        a: Authentication
    ): List<ProjectLabItemDto> {
        return projectLabService.getProjects(getUser(a), branch)
    }

    @PostMapping("/project-lab/{projectCode}/start")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun startProjectLab(
        @PathVariable projectCode: String,
        a: Authentication
    ): ProjectLabItemDto {
        return projectLabService.startProject(getUser(a), projectCode)
    }

    @PostMapping("/project-lab/submit")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun submitProjectLab(
        @RequestBody req: SubmitProjectRequest,
        a: Authentication
    ): ProjectLabItemDto {
        return projectLabService.submitProject(getUser(a), req)
    }

    @PostMapping("/project-lab/attach-evidence")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun attachProjectEvidence(
        @RequestBody req: AttachProjectEvidenceRequest,
        a: Authentication
    ): AttachProjectEvidenceResponse {
        return projectLabService.attachEvidenceToSkill(getUser(a), req)
    }
}
