package com.skillbridge.controller

import com.skillbridge.model.*
import com.skillbridge.repository.*
import com.skillbridge.security.JwtService
import com.skillbridge.service.*
import jakarta.servlet.http.HttpServletRequest
import jakarta.validation.Valid
import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.security.core.Authentication
import org.springframework.web.bind.annotation.*
import org.springframework.web.multipart.MultipartFile

// ─── Helper to get user safely ────────────────────────────────────────────────

private fun UserRepository.getByEmail(email: String): User =
    findByEmail(email) ?: throw NoSuchElementException("User not found: $email")

// ─── Health ───────────────────────────────────────────────────────────────────

@RestController
@RequestMapping("/api")
class HealthController {
    @GetMapping("/health")
    fun health() = mapOf(
        "status" to "UP",
        "service" to "SkillBridge AI Advanced",
        "version" to "3.0.0",
        "timestamp" to java.time.Instant.now().toString()
    )
}

// ─── Auth Controller ──────────────────────────────────────────────────────────

@RestController
@RequestMapping("/api/auth")
class AuthController(private val auth: AuthService, private val jwt: JwtService) {

    data class RegisterRequest(
        @field:NotBlank val name: String,
        @field:Email val email: String,
        @field:NotBlank @field:Size(min = 6) val password: String,
        val role: Role = Role.STUDENT,
        val organization: String? = null
    )

    data class LoginRequest(
        @field:Email val email: String,
        @field:NotBlank val password: String
    )

    data class AuthResponse(
        val token: String, val user: String, val email: String,
        val role: String, val organization: String
    )

    @PostMapping("/register")
    fun register(@Valid @RequestBody r: RegisterRequest): AuthResponse {
        if (r.role == Role.ADMIN) {
            throw IllegalArgumentException("Public registration as ADMIN is not permitted. Admins must be provisioned through a protected setup process.")
        }
        val user = auth.register(r.name, r.email, r.password, r.role, r.organization)
        return AuthResponse(jwt.create(user), user.name, user.email, user.role.name, user.organization ?: "")
    }

    @PostMapping("/login")
    fun login(@Valid @RequestBody r: LoginRequest): AuthResponse {
        val user = auth.authenticate(r.email, r.password)
        return AuthResponse(jwt.create(user), user.name, user.email, user.role.name, user.organization ?: "")
    }
}

// ─── Profile Controller ───────────────────────────────────────────────────────

@RestController
@RequestMapping("/api/profile")
class ProfileController(private val auth: AuthService, private val users: UserRepository) {

    data class UpdateProfileRequest(
        val headline: String? = null, val bio: String? = null, val location: String? = null,
        val organization: String? = null, val department: String? = null,
        val githubUrl: String? = null, val linkedinUrl: String? = null,
        val careerInterests: String? = null
    )

    data class ConsentRequest(val consent: Boolean)
    data class VisibilityRequest(val visibility: ProfileVisibility)

    @GetMapping("/me")
    fun me(a: Authentication): UserDto = UserDto.from(users.getByEmail(a.name))

    @PutMapping("/me")
    fun update(@RequestBody req: UpdateProfileRequest, a: Authentication): UserDto {
        val user = auth.updateProfile(
            a.name, req.headline, req.bio, req.location, req.organization,
            req.githubUrl, req.linkedinUrl, req.department, req.careerInterests
        )
        return UserDto.from(user)
    }

    @PutMapping("/consent")
    fun setConsent(@RequestBody req: ConsentRequest, a: Authentication): UserDto =
        UserDto.from(auth.setConsent(a.name, req.consent))

    @PutMapping("/visibility")
    fun setVisibility(@RequestBody req: VisibilityRequest, a: Authentication): UserDto =
        UserDto.from(auth.setVisibility(a.name, req.visibility))
}

// ─── Career Digital Twin Controller ──────────────────────────────────────────

@RestController
@RequestMapping("/api/twin")
@PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
class DigitalTwinController(
    private val twinService: DigitalTwinService,
    private val goalRepo: CareerGoalRepository,
    private val users: UserRepository
) {

    data class CareerGoalRequest(
        val targetRole: String,
        val targetTimeline: String = "6 months",
        val weeklyHoursAvailable: Int = 10,
        val careerInterests: String? = null,
        val targetLocation: String? = null,
        val workPreference: WorkPreference = WorkPreference.ANY,
        val salaryExpectation: String? = null
    )

    @GetMapping
    fun twin(a: Authentication): CareerDigitalTwinDto =
        twinService.buildTwin(users.getByEmail(a.name))

    @GetMapping("/goal")
    fun getGoal(a: Authentication): CareerGoalDto? =
        goalRepo.findByStudentAndIsActiveTrue(users.getByEmail(a.name))?.let { CareerGoalDto.from(it) }

    @PostMapping("/goal")
    fun setGoal(@RequestBody req: CareerGoalRequest, a: Authentication): CareerGoalDto {
        val student = users.getByEmail(a.name)
        // Deactivate existing goal
        goalRepo.findByStudentAndIsActiveTrue(student)?.let {
            it.isActive = false
            goalRepo.save(it)
        }
        val goal = goalRepo.save(
            CareerGoal(
                student = student, targetRole = req.targetRole, targetTimeline = req.targetTimeline,
                weeklyHoursAvailable = req.weeklyHoursAvailable, careerInterests = req.careerInterests,
                targetLocation = req.targetLocation, workPreference = req.workPreference,
                salaryExpectation = req.salaryExpectation, isActive = true
            )
        )
        return CareerGoalDto.from(goal)
    }
}

// ─── Roadmap Controller ───────────────────────────────────────────────────────

@RestController
@RequestMapping("/api/roadmap")
@PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
class RoadmapController(
    private val roadmapService: CareerRoadmapService,
    private val users: UserRepository
) {

    @GetMapping
    fun getSprints(a: Authentication): List<RoadmapSprintDto> =
        roadmapService.getSprints(users.getByEmail(a.name))

    @PostMapping("/generate")
    fun generate(a: Authentication): List<RoadmapSprintDto> =
        roadmapService.generateRoadmap(users.getByEmail(a.name))

    @PostMapping("/{sprintId}/complete")
    fun completeSprint(@PathVariable sprintId: Long, a: Authentication): RoadmapSprintDto =
        roadmapService.completeSprint(users.getByEmail(a.name), sprintId)
}

// ─── Opportunities Controller ─────────────────────────────────────────────────

@RestController
@RequestMapping("/api/opportunities")
class OpportunityController(
    private val repo: OpportunityRepository,
    private val appRepo: ApplicationRepository,
    private val service: OpportunityService,
    private val users: UserRepository
) {

    @GetMapping
    fun all(
        @RequestParam(required = false) q: String?,
        @RequestParam(required = false) type: String?
    ): List<OpportunityDto> {
        val list = repo.findAllByOrderByCreatedAtDesc()
        val filtered = list.filter { opp ->
            val matchQuery = q.isNullOrBlank() || opp.title.contains(q, ignoreCase = true) ||
                    opp.company.contains(q, ignoreCase = true) ||
                    opp.requiredSkills.any { it.contains(q, ignoreCase = true) }
            val matchType = type.isNullOrBlank() || opp.type.name.equals(type, ignoreCase = true)
            matchQuery && matchType
        }
        return filtered.map { opp ->
            val count = appRepo.countByOpportunity(opp)
            OpportunityDto.from(opp, count)
        }
    }

    @GetMapping("/{id}")
    fun one(@PathVariable id: Long): OpportunityDto {
        val opp = repo.findById(id).orElseThrow { NoSuchElementException("Opportunity not found") }
        val count = appRepo.countByOpportunity(opp)
        return OpportunityDto.from(opp, count)
    }

    data class CreateOppRequest(
        @field:NotBlank val title: String,
        val company: String? = null,
        val type: OpportunityType = OpportunityType.INTERNSHIP,
        val location: String = "Hybrid",
        val mode: String = "Hybrid",
        val description: String = "",
        val stipend: String? = null,
        val experience: String? = null,
        val requiredSkills: List<String> = emptyList(),
        val preferredSkills: List<String> = emptyList(),
        val minSkillLevel: Int = 60
    )

    @PostMapping
    @PreAuthorize("hasAnyRole('INDUSTRY', 'ADMIN')")
    fun create(@Valid @RequestBody req: CreateOppRequest, a: Authentication): OpportunityDto {
        val u = users.getByEmail(a.name)
        return service.create(
            user = u, title = req.title, company = req.company ?: u.organization ?: "Company",
            type = req.type, location = req.location, mode = req.mode,
            description = req.description, stipend = req.stipend, experience = req.experience,
            requiredSkills = req.requiredSkills, preferredSkills = req.preferredSkills,
            minSkillLevel = req.minSkillLevel
        )
    }

    @GetMapping("/my-posted")
    @PreAuthorize("hasAnyRole('INDUSTRY', 'ADMIN')")
    fun myPosted(a: Authentication): List<OpportunityDto> =
        service.findMyPosted(users.getByEmail(a.name))
}

// ─── Skills Controller ────────────────────────────────────────────────────────

@RestController
@RequestMapping("/api/skills")
class SkillController(
    private val repo: SkillRepository,
    private val evidenceRepo: SkillEvidenceRepository,
    private val users: UserRepository
) {

    @GetMapping("/me")
    fun me(a: Authentication): List<SkillDto> {
        val student = users.getByEmail(a.name)
        val skills = repo.findByStudentOrderByLevelDesc(student)
        val evidenceMap = evidenceRepo.findByStudent(student).groupBy { it.skill?.id }
        return skills.map { SkillDto.from(it, evidenceMap[it.id] ?: emptyList()) }
    }

    data class AddSkillRequest(
        @field:NotBlank val skill: String,
        val level: Int,
        val category: String = "Technical",
        val yearsExperience: Double = 0.0
    )

    @PostMapping
    fun add(@Valid @RequestBody s: AddSkillRequest, a: Authentication): SkillDto {
        val student = users.getByEmail(a.name)
        val existing = repo.findByStudentAndSkillIgnoreCase(student, s.skill.trim())
        val saved = if (existing != null) {
            existing.level = s.level.coerceIn(0, 100)
            existing.category = s.category
            existing.yearsExperience = s.yearsExperience
            repo.save(existing)
        } else {
            repo.save(
                StudentSkill(
                    student = student, skill = s.skill.trim(),
                    level = s.level.coerceIn(0, 100), category = s.category,
                    trustLevel = TrustLevel.SELF_DECLARED, yearsExperience = s.yearsExperience
                )
            )
        }
        return SkillDto.from(saved, evidenceRepo.findBySkill(saved))
    }

    @DeleteMapping("/{id}")
    fun delete(@PathVariable id: Long, a: Authentication): Map<String, String> {
        val student = users.getByEmail(a.name)
        repo.deleteByStudentAndId(student, id)
        return mapOf("message" to "Skill deleted")
    }

    data class AddEvidenceRequest(
        val type: EvidenceType,
        @field:NotBlank val title: String,
        val description: String? = null,
        val url: String? = null,
        val score: Int? = null
    )

    @PostMapping("/{id}/evidence")
    fun addEvidence(
        @PathVariable id: Long,
        @Valid @RequestBody req: AddEvidenceRequest,
        a: Authentication
    ): SkillEvidenceDto {
        val student = users.getByEmail(a.name)
        val skill = repo.findById(id).orElseThrow { NoSuchElementException("Skill not found") }
        require(skill.student?.id == student.id) { "Not your skill" }

        // Upgrade trust level based on evidence type
        val newTrustLevel = when (req.type) {
            EvidenceType.ASSESSMENT_SCORE -> TrustLevel.ASSESSED
            EvidenceType.PROJECT_LINK -> TrustLevel.PROJECT_EVIDENCED
            EvidenceType.CERTIFICATE -> TrustLevel.PROJECT_EVIDENCED
            EvidenceType.MENTOR_NOTE -> TrustLevel.MENTOR_VERIFIED
            else -> skill.trustLevel
        }
        if (newTrustLevel.ordinal > skill.trustLevel.ordinal) {
            skill.trustLevel = newTrustLevel
            skill.verified = true
            skill.lastEvidenced = java.time.Instant.now()
            repo.save(skill)
        }

        val ev = evidenceRepo.save(
            SkillEvidence(
                skill = skill, student = student, type = req.type, title = req.title,
                description = req.description, url = req.url, score = req.score
            )
        )
        return SkillEvidenceDto.from(ev)
    }

    @GetMapping("/{id}/evidence")
    fun getEvidence(@PathVariable id: Long, a: Authentication): List<SkillEvidenceDto> {
        val student = users.getByEmail(a.name)
        val skill = repo.findById(id).orElseThrow { NoSuchElementException("Skill not found") }
        require(skill.student?.id == student.id) { "Not your skill" }
        return evidenceRepo.findBySkill(skill).map { SkillEvidenceDto.from(it) }
    }
}

// ─── AI / Intelligence Controller ────────────────────────────────────────────

@RestController
@RequestMapping("/api/ai")
class AiController(
    private val matcher: MatchingService,
    private val screening: AiScreeningService,
    private val users: UserRepository,
    private val skills: SkillRepository,
    private val opps: OpportunityRepository,
    private val intelligenceService: SkillBridgeIntelligenceService
) {

    @GetMapping("/matches")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun matches(a: Authentication): List<MatchResultDto> =
        matcher.matches(users.getByEmail(a.name))

    @GetMapping("/skill-gaps")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun gaps(a: Authentication): Map<String, Any> {
        val u = users.getByEmail(a.name)
        val ss = skills.findByStudent(u)
        val readiness = matcher.readinessScore(u)
        val prioritizedGaps = matcher.prioritizedGaps(u)

        return mapOf(
            "overallScore" to readiness,
            "scoreLabel" to "Estimated Readiness Score",
            "readinessTier" to when {
                readiness >= 85 -> "Production Ready"
                readiness >= 70 -> "Industry Capable"
                readiness >= 50 -> "Developing"
                else -> "Building Foundation"
            },
            "totalSkills" to ss.size,
            "verifiedSkills" to ss.count { it.verified },
            "gaps" to prioritizedGaps,
            "estimatedNote" to "⚠️ Scores are estimates based on declared skills and evidence quality."
        )
    }

    @GetMapping("/simulate")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun simulate(
        @RequestParam skill: String,
        @RequestParam from: Int,
        @RequestParam to: Int,
        a: Authentication
    ): SimulationResultDto = matcher.simulate(users.getByEmail(a.name), skill, from, to)

    data class CareerQuestion(val question: String)

    @PostMapping("/career-advice")
    fun advice(@RequestBody q: CareerQuestion, a: Authentication): Map<String, Any> {
        val u = users.getByEmail(a.name)
        val res = intelligenceService.askAssistant(u, IntelligenceQueryRequest(query = q.question, contextPage = "Career Guidance"))
        val allSkills = skills.findByStudent(u)
        val topSkills = allSkills.sortedByDescending { it.level }.take(5).map { it.skill }

        return mapOf(
            "question" to q.question,
            "profileSignals" to topSkills,
            "advice" to res.response,
            "answer" to res.response,
            "nextSteps" to res.nextActionSteps,
            "provider" to res.provider,
            "isLiveProvider" to res.isLiveProvider,
            "suggestions" to res.followUpSuggestions,
            "citations" to res.citations,
            "estimatedNote" to "⚡ Synthesized by SkillBridge Intelligence (${res.provider})"
        )
    }

    @PostMapping("/start-screening/{opportunityId}")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun startScreening(@PathVariable opportunityId: Long, a: Authentication): List<AiScreeningService.QuestionItem> =
        screening.generateQuestions(users.getByEmail(a.name), opportunityId)

    data class SubmitAnswersRequest(val answers: List<String>)

    @PostMapping("/submit-screening/{opportunityId}")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun submitScreening(
        @PathVariable opportunityId: Long,
        @RequestBody req: SubmitAnswersRequest,
        a: Authentication
    ): AiScreeningService.ScreeningResult =
        screening.evaluateAndSubmit(users.getByEmail(a.name), opportunityId, req.answers)
}

// ─── Applications Controller ──────────────────────────────────────────────────

@RestController
@RequestMapping("/api/applications")
class ApplicationController(
    private val service: ApplicationService,
    private val apps: ApplicationRepository,
    private val users: UserRepository,
    private val opps: OpportunityRepository
) {

    data class ApplyRequest(val notes: String? = null)

    @PostMapping("/{opportunityId}")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun apply(
        @PathVariable opportunityId: Long,
        @RequestBody(required = false) req: ApplyRequest?,
        a: Authentication
    ): ApplicationDto = service.apply(users.getByEmail(a.name), opportunityId, req?.notes)

    @GetMapping("/me")
    fun me(a: Authentication): List<ApplicationDto> {
        val student = users.getByEmail(a.name)
        return apps.findByStudentOrderByAppliedAtDesc(student)
            .map { ApplicationDto.from(it, showStudentDetails = true) }
    }

    @GetMapping("/opportunity/{opportunityId}")
    @PreAuthorize("hasAnyRole('INDUSTRY', 'ACADEMICIAN', 'ADMIN')")
    fun getForOpportunity(@PathVariable opportunityId: Long, a: Authentication): List<ApplicationDto> {
        val viewer = users.getByEmail(a.name)
        val opp = opps.findById(opportunityId).orElseThrow { NoSuchElementException("Opportunity not found") }
        // Only the recruiter who posted it (or admin) can view applicants
        if (viewer.role != Role.ADMIN && opp.postedBy?.id != viewer.id) {
            throw IllegalAccessException("You can only view applicants for your own postings")
        }
        return apps.findByOpportunityOrderByAppliedAtDesc(opp)
            .map { ApplicationDto.from(it, showStudentDetails = viewer.role == Role.ADMIN || opp.postedBy?.id == viewer.id) }
    }

    data class StatusUpdateRequest(val status: ApplicationStatus, val note: String? = null)

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('INDUSTRY', 'ADMIN')")
    fun updateStatus(
        @PathVariable id: Long,
        @RequestBody req: StatusUpdateRequest,
        a: Authentication
    ): ApplicationDto = service.updateStatus(id, req.status, req.note)
}

// ─── Resume Controller ────────────────────────────────────────────────────────

@RestController
@RequestMapping("/api/resumes")
class ResumeController(
    private val service: ResumeService,
    private val users: UserRepository,
    private val repo: ResumeRepository
) {

    @PostMapping("/upload")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun upload(@RequestParam("file") file: MultipartFile, a: Authentication): Map<String, Any> {
        val resume = service.saveAndExtract(users.getByEmail(a.name), file)
        return mapOf(
            "id" to (resume.id ?: 0L),
            "originalFileName" to resume.originalFileName,
            "extractedSkills" to resume.extractedSkills,
            "uploadedAt" to resume.uploadedAt.toString(),
            "message" to "Resume processed — ${resume.extractedSkills.size} skills extracted"
        )
    }

    @GetMapping("/me")
    fun me(a: Authentication): List<Map<String, Any>> =
        repo.findByStudentOrderByUploadedAtDesc(users.getByEmail(a.name)).map { r ->
            mapOf(
                "id" to (r.id ?: 0L),
                "originalFileName" to r.originalFileName,
                "extractedSkills" to r.extractedSkills,
                "sizeBytes" to r.sizeBytes,
                "uploadedAt" to r.uploadedAt.toString()
            )
        }
}

// ─── Notifications Controller ─────────────────────────────────────────────────

@RestController
@RequestMapping("/api/notifications")
class NotificationController(
    private val repo: NotificationRepository,
    private val service: NotificationService,
    private val users: UserRepository
) {

    @GetMapping("/me")
    fun me(a: Authentication): Map<String, Any> {
        val user = users.getByEmail(a.name)
        val notifications = repo.findByUserOrderByCreatedAtDesc(user)
        return mapOf(
            "notifications" to notifications.map {
                mapOf(
                    "id" to (it.id ?: 0L), "type" to it.type.name,
                    "title" to it.title, "message" to it.message,
                    "readFlag" to it.readFlag, "createdAt" to it.createdAt.toString()
                )
            },
            "unreadCount" to notifications.count { !it.readFlag }
        )
    }

    @PostMapping("/read-all")
    fun readAll(a: Authentication): Map<String, String> {
        service.markAllAsRead(users.getByEmail(a.name))
        return mapOf("message" to "All notifications marked as read")
    }
}

// ─── Dashboard Controller ─────────────────────────────────────────────────────

@RestController
@RequestMapping("/api/dashboard")
class DashboardController(
    private val users: UserRepository,
    private val skills: SkillRepository,
    private val apps: ApplicationRepository,
    private val opps: OpportunityRepository,
    private val matcher: MatchingService,
    private val careerGoalRepo: CareerGoalRepository,
    private val masteryRepo: SkillMasteryRecordRepository,
    private val assessmentRepo: UniversalAssessmentSessionRepository,
    private val codingSubmissionRepo: CodingSubmissionRepository,
    private val interviewSessionRepo: AiInterviewSessionRepository,
    private val trainingTrackRepo: SkillTrainingTrackRepository
) {

    @GetMapping("/student")
    @PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
    fun student(a: Authentication): StudentDashboardDto {
        val u = users.getByEmail(a.name)
        val ss = skills.findByStudent(u)
        val aa = apps.findByStudentOrderByAppliedAtDesc(u)
        val topMatches = matcher.matches(u).take(3)

        // 1. Genuine Competency Radar Calculation
        val masteryList = masteryRepo.findByStudent(u)
        val assessments = assessmentRepo.findByStudentOrderByStartedAtDesc(u)
        val knowledgeScore = if (masteryList.isNotEmpty()) {
            masteryList.map { it.knowledgeScore }.average().toInt().coerceIn(30, 98)
        } else if (assessments.isNotEmpty()) {
            assessments.filter { it.status == SessionStatus.COMPLETED }.map { it.overallScore }.average().toInt().coerceIn(30, 98)
        } else {
            ss.map { it.level }.average().takeIf { !it.isNaN() }?.toInt() ?: 65
        }

        val trainingTracks = trainingTrackRepo.findByStudent(u)
        val practicalScore = if (masteryList.isNotEmpty()) {
            masteryList.map { it.practicalScore }.average().toInt().coerceIn(35, 96)
        } else if (trainingTracks.isNotEmpty()) {
            trainingTracks.map { it.currentLevel }.average().toInt().coerceIn(35, 96)
        } else {
            68
        }

        val codingSubs = codingSubmissionRepo.findByStudentOrderBySubmittedAtDesc(u)
        val problemSolvingScore = if (codingSubs.isNotEmpty()) {
            codingSubs.map { it.finalScore }.maxOrNull()?.toInt() ?: 75
        } else if (masteryList.isNotEmpty()) {
            masteryList.map { it.problemSolvingScore }.average().toInt().coerceIn(40, 95)
        } else {
            70
        }

        val interviewSessions = interviewSessionRepo.findByStudentOrderByCreatedAtDesc(u)
        val architectureScore = if (interviewSessions.isNotEmpty()) {
            interviewSessions.firstOrNull()?.overallScore?.toInt() ?: 78
        } else {
            72
        }

        val competencyRadar = mapOf(
            "knowledge" to knowledgeScore,
            "practical" to practicalScore,
            "problemSolving" to problemSolvingScore,
            "architecture" to architectureScore
        )

        // 2. Active Career Goal
        val activeGoalEntity = careerGoalRepo.findByStudentAndIsActiveTrue(u)
        val activeGoalMap = if (activeGoalEntity != null) {
            mapOf(
                "targetRole" to activeGoalEntity.targetRole,
                "targetTimeline" to activeGoalEntity.targetTimeline,
                "weeklyHours" to activeGoalEntity.weeklyHoursAvailable,
                "careerInterests" to (activeGoalEntity.careerInterests ?: ""),
                "targetLocation" to (activeGoalEntity.targetLocation ?: "India (Hybrid)"),
                "salaryExpectation" to (activeGoalEntity.salaryExpectation ?: "₹8.0 - 14.0 LPA")
            )
        } else {
            mapOf(
                "targetRole" to (if (u.department == "ECE") "Embedded Systems & VLSI Engineer" else if (u.department == "AIML") "AI/ML Systems Engineer" else "Full-Stack Backend Cloud Architect"),
                "targetTimeline" to "3 Months",
                "weeklyHours" to 12,
                "careerInterests" to "Distributed Microservices, Cloud Security, System Design",
                "targetLocation" to "Bengaluru / Remote",
                "salaryExpectation" to "₹8.5 - 15.0 LPA"
            )
        }

        // 3. Active Training Track
        val activeTrack = trainingTracks.firstOrNull()?.let { t ->
            mapOf(
                "skill" to t.skill,
                "progressPercent" to t.currentLevel,
                "completedModules" to t.practiceCompletedCount,
                "totalModules" to 3,
                "trackDepth" to t.trackDepth
            )
        } ?: mapOf(
            "skill" to (ss.firstOrNull()?.skill ?: "Software Architecture & Microservices"),
            "progressPercent" to 60,
            "completedModules" to 2,
            "totalModules" to 3,
            "trackDepth" to "INTERMEDIATE"
        )

        // 4. Actionable Next Steps
        val nextActions = mutableListOf<String>()
        if (assessments.isEmpty()) {
            nextActions.add("Take your first 30-Question Branch Assessment to empirically verify core engineering principles.")
        }
        if (codingSubs.isEmpty()) {
            nextActions.add("Execute a live problem in the Sandboxed Coding Lab to verify problem-solving speed.")
        }
        if (interviewSessions.isEmpty()) {
            nextActions.add("Complete an AI Technical Interview session to verify architecture and project claims.")
        }
        if (topMatches.isNotEmpty()) {
            nextActions.add("Review top-matched role '${topMatches.first().title}' at ${topMatches.first().company} (${topMatches.first().stipend ?: "₹ INR"}).")
        }
        if (nextActions.size < 3) {
            nextActions.add("Submit a practical capstone deliverable in Project Lab to attach verifiable evidence to your Digital Skill Passport.")
        }

        return StudentDashboardDto(
            name = u.name, role = u.role.name,
            skillScore = matcher.readinessScore(u),
            profileCompletion = u.profileCompletion,
            applications = aa.size,
            opportunities = opps.count(),
            skillCount = ss.size,
            verifiedSkills = ss.count { it.verified },
            selected = aa.count { it.status == ApplicationStatus.SELECTED },
            shortlisted = aa.count { it.status == ApplicationStatus.SHORTLISTED },
            recentMatches = topMatches,
            competencyRadar = competencyRadar,
            activeGoal = activeGoalMap,
            activeTrack = activeTrack,
            nextActions = nextActions
        )
    }

    @GetMapping("/recruiter")
    @PreAuthorize("hasRole('INDUSTRY') or hasRole('ADMIN')")
    fun recruiter(a: Authentication): RecruiterDashboardDto {
        val u = users.getByEmail(a.name)
        val myOpps = opps.findByPostedByOrderByCreatedAtDesc(u)
        val totalApplicants = myOpps.sumOf { apps.countByOpportunity(it).toInt() }
        val shortlisted = myOpps.sumOf { apps.countByOpportunityAndStatus(it, ApplicationStatus.SHORTLISTED).toInt() }
        val selected = myOpps.sumOf { apps.countByOpportunityAndStatus(it, ApplicationStatus.SELECTED).toInt() }
        return RecruiterDashboardDto(
            name = u.name, company = u.organization ?: "Company",
            postedOpportunities = myOpps.size, totalApplicants = totalApplicants,
            activeRoles = myOpps.count { it.status == OpportunityStatus.OPEN },
            shortlistedCount = shortlisted, selectedCount = selected
        )
    }
}

// ─── Analytics Controller ─────────────────────────────────────────────────────

@RestController
@RequestMapping("/api/analytics")
class AnalyticsController(
    private val users: UserRepository,
    private val skills: SkillRepository,
    private val opps: OpportunityRepository,
    private val apps: ApplicationRepository
) {

    @GetMapping("/institution")
    @PreAuthorize("hasAnyRole('ACADEMICIAN', 'INSTITUTION', 'ADMIN')")
    fun analytics(a: Authentication): InstitutionDashboardDto {
        val students = users.findByRole(Role.STUDENT)
        val allSkills = students.flatMap { skills.findByStudent(it) }

        val topStudentSkills = allSkills.groupingBy { it.skill }.eachCount()
            .entries.sortedByDescending { it.value }.take(8)
            .map { mapOf("skill" to it.key, "count" to it.value, "avgLevel" to
                allSkills.filter { s -> s.skill == it.key }.map { s -> s.level }.average().toInt()) }

        val industryDemand = opps.findAllByOrderByCreatedAtDesc()
            .flatMap { it.requiredSkills }.groupingBy { it }.eachCount()
            .entries.sortedByDescending { it.value }.take(10)
            .map { mapOf("skill" to it.key, "demand" to it.value) }

        val avgReadiness = if (students.isNotEmpty())
            students.map { s -> skills.findByStudent(s).map { it.level }.average().takeIf { !it.isNaN() } ?: 0.0 }.average().toInt()
        else 0

        val atRisk = students.count { student ->
            val ss = skills.findByStudent(student)
            ss.isEmpty() || ss.map { it.level }.average() < 40
        }

        val skillGapDomains = listOf("Docker/DevOps", "Generative AI & LLMs", "Cloud Architecture", "System Design")

        return InstitutionDashboardDto(
            totalStudents = students.size,
            totalOpportunities = opps.count(),
            readinessIndex = avgReadiness,
            placementRate = "${if (students.isNotEmpty()) (apps.count() * 100 / students.size.coerceAtLeast(1)).coerceAtMost(100) else 0}%",
            topStudentSkills = topStudentSkills,
            industryDemand = industryDemand,
            skillGapDomains = skillGapDomains,
            atRiskStudentCount = atRisk
        )
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    fun adminAnalytics(a: Authentication): Map<String, Any> {
        return mapOf(
            "totalUsers" to users.count(),
            "studentCount" to users.countByRole(Role.STUDENT),
            "recruiterCount" to users.countByRole(Role.INDUSTRY),
            "academicianCount" to users.countByRole(Role.ACADEMICIAN),
            "totalOpportunities" to opps.count(),
            "openOpportunities" to opps.findByStatusOrderByCreatedAtDesc(OpportunityStatus.OPEN).size,
            "totalApplications" to apps.count(),
            "platformHealth" to "Operational",
            "timestamp" to java.time.Instant.now().toString()
        )
    }
}

// ─── Courses Controller ───────────────────────────────────────────────────────

@RestController
@RequestMapping("/api/courses")
class CourseController(private val repo: CourseRepository) {

    @GetMapping
    fun all(): List<Course> = repo.findAll()

    @GetMapping("/recommended")
    fun recommended(@RequestParam(required = false) skill: String?): List<Course> {
        if (!skill.isNullOrBlank()) {
            val specific = repo.findBySkillTagIgnoreCase(skill)
            if (specific.isNotEmpty()) return specific.take(6)
        }
        return repo.findAll().take(6)
    }
}

// ─── Audit Controller ─────────────────────────────────────────────────────────

@RestController
@RequestMapping("/api/audit")
@PreAuthorize("hasRole('ADMIN')")
class AuditController(private val repo: AuditEventRepository) {

    @GetMapping
    fun recent(): List<AuditEvent> = repo.findTop100ByOrderByCreatedAtDesc()
}
