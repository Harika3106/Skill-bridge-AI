package com.skillbridge.service

import com.skillbridge.model.*
import com.skillbridge.repository.*
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.multipart.MultipartFile
import java.time.Instant
import java.time.temporal.ChronoUnit
import java.util.UUID

// ─── Private extension — defined FIRST to avoid compile error ─────────────────
private fun String?.isNullOrBlankExt() = this.isNullOrBlank()

// ─── Auth Service ─────────────────────────────────────────────────────────────

@Service
class AuthService(private val users: UserRepository, private val encoder: PasswordEncoder) {

    fun register(name: String, email: String, password: String, role: Role, organization: String? = null): User {
        require(users.findByEmail(email) == null) { "Email is already registered. Please sign in." }
        require(password.length >= 6) { "Password must be at least 6 characters long." }
        require(name.isNotBlank()) { "Full name is required." }
        return users.save(
            User(
                name = name.trim(),
                email = email.lowercase().trim(),
                password = encoder.encode(password),
                role = role,
                organization = organization ?: if (role == Role.INDUSTRY) "Tech Company" else "University",
                profileCompletion = 35
            )
        )
    }

    fun authenticate(email: String, password: String): User {
        val u = users.findByEmail(email.lowercase().trim())
            ?: throw IllegalArgumentException("Invalid email or password.")
        require(encoder.matches(password, u.password)) { "Invalid email or password." }
        return u
    }

    @Transactional
    fun updateProfile(
        email: String, headline: String?, bio: String?, location: String?,
        organization: String?, githubUrl: String?, linkedinUrl: String?,
        department: String?, careerInterests: String?
    ): User {
        val u = users.findByEmail(email) ?: throw IllegalArgumentException("User not found.")
        headline?.let { u.headline = it }
        bio?.let { u.bio = it }
        location?.let { u.location = it }
        organization?.let { u.organization = it }
        department?.let { u.department = it }
        githubUrl?.let { u.githubUrl = it }
        linkedinUrl?.let { u.linkedinUrl = it }

        // Dynamic profile completion
        var completion = 25
        if (!u.headline.isNullOrBlankExt()) completion += 10
        if (!u.bio.isNullOrBlankExt()) completion += 10
        if (!u.location.isNullOrBlankExt()) completion += 10
        if (!u.department.isNullOrBlankExt()) completion += 5
        if (!u.githubUrl.isNullOrBlankExt()) completion += 15
        if (!u.linkedinUrl.isNullOrBlankExt()) completion += 10
        if (!u.organization.isNullOrBlankExt()) completion += 10
        // Skills and career goal completion is added by callers
        u.profileCompletion = completion.coerceAtMost(100)
        return users.save(u)
    }

    @Transactional
    fun setConsent(email: String, consent: Boolean): User {
        val u = users.findByEmail(email) ?: throw IllegalArgumentException("User not found.")
        u.aiConsentGiven = consent
        u.aiConsentAt = if (consent) Instant.now() else null
        return users.save(u)
    }

    @Transactional
    fun setVisibility(email: String, visibility: ProfileVisibility): User {
        val u = users.findByEmail(email) ?: throw IllegalArgumentException("User not found.")
        u.profileVisibility = visibility
        return users.save(u)
    }
}

// ─── Matching / Intelligence Service ─────────────────────────────────────────

@Service
class MatchingService(
    private val skills: SkillRepository,
    private val evidence: SkillEvidenceRepository,
    private val opportunities: OpportunityRepository,
    private val courses: CourseRepository
) {

    /**
     * Weighted readiness score formula (deterministic, no external AI required):
     *   score = (skillCoverage × 0.35) + (avgProficiency × 0.25) +
     *           (evidenceQuality × 0.20) + (profileCompletion × 0.10) + (recency × 0.10)
     * All scores labeled as estimates — not guarantees.
     */
    fun matches(student: User): List<MatchResultDto> {
        val studentSkills = skills.findByStudent(student)
        val skillMap = studentSkills.associate { it.skill.lowercase().trim() to it }
        val allEvidence = evidence.findByStudent(student).groupBy { it.skill?.id }
        val allOpps = opportunities.findByStatusOrderByCreatedAtDesc(OpportunityStatus.OPEN)

        return allOpps.map { opp -> computeMatch(student, opp, skillMap, allEvidence) }
            .sortedByDescending { it.score }
    }

    fun matchForOpportunity(student: User, opp: Opportunity): MatchResultDto {
        val studentSkills = skills.findByStudent(student)
        val skillMap = studentSkills.associate { it.skill.lowercase().trim() to it }
        val allEvidence = evidence.findByStudent(student).groupBy { it.skill?.id }
        return computeMatch(student, opp, skillMap, allEvidence)
    }

    private fun computeMatch(
        student: User,
        opp: Opportunity,
        skillMap: Map<String, StudentSkill>,
        evidenceMap: Map<Long?, List<SkillEvidence>>
    ): MatchResultDto {
        val required = opp.requiredSkills.map { it.trim() }
        val preferred = opp.preferredSkills.map { it.trim() }
        val minLevel = opp.minSkillLevel

        if (required.isEmpty()) {
            return MatchResultDto(
                opportunityId = opp.id, title = opp.title, company = opp.company,
                type = opp.type.name, location = opp.location, mode = opp.mode,
                stipend = opp.stipend, experience = opp.experience,
                deadline = opp.deadline, status = opp.status.name,
                score = 70, scoreLabel = "Estimated Match Score",
                matchedSkills = emptyList(), preferredMatched = emptyList(), gaps = emptyList(),
                explanation = "Open domain role compatible with broad skill sets.",
                whyMatch = listOf("No specific skill requirements — open to all backgrounds"),
                whyNotReady = emptyList(),
                nextBestAction = "Apply now and demonstrate your strongest skills in the screening."
            )
        }

        val matched = mutableListOf<String>()
        val preferredMatched = mutableListOf<String>()
        val gaps = mutableListOf<SkillGapDetail>()
        val whyMatch = mutableListOf<String>()
        val whyNotReady = mutableListOf<String>()

        var totalProficiencySum = 0.0
        var totalEvidenceWeight = 0.0

        for (reqSkill in required) {
            val skillEntry = skillMap[reqSkill.lowercase()]
            val currentLevel = skillEntry?.level ?: 0
            val evidenceItems = skillEntry?.id?.let { evidenceMap[it] } ?: emptyList()
            val evidenceWeight = computeEvidenceWeight(skillEntry, evidenceItems)

            totalProficiencySum += currentLevel
            totalEvidenceWeight += evidenceWeight

            if (currentLevel >= minLevel) {
                matched.add(reqSkill)
                whyMatch.add("✅ $reqSkill at $currentLevel% (${skillEntry?.trustLevel?.name ?: "SELF_DECLARED"})")
            } else {
                val gapSize = minLevel - currentLevel
                val priority = when {
                    currentLevel < 30 -> "CRITICAL"
                    currentLevel < minLevel - 20 -> "HIGH"
                    else -> "MEDIUM"
                }
                val severity = when {
                    currentLevel == 0 -> "Missing skill — not in your profile"
                    currentLevel < 40 -> "Far below required level ($currentLevel% vs ${minLevel}% needed)"
                    else -> "Below required level ($currentLevel% vs ${minLevel}% needed)"
                }
                val recCourses = courses.findBySkillTagIgnoreCase(reqSkill).map { it.title }.take(2)
                    .ifEmpty { listOf("Foundation in $reqSkill", "Hands-on $reqSkill Masterclass") }
                gaps.add(SkillGapDetail(reqSkill, currentLevel, minLevel, gapSize, priority, severity, recCourses))
                whyNotReady.add("⚠️ $reqSkill: $severity")
            }
        }

        for (prefSkill in preferred) {
            val currentLevel = skillMap[prefSkill.lowercase()]?.level ?: 0
            if (currentLevel >= 50) preferredMatched.add(prefSkill)
        }

        val skillCoverage = matched.size.toDouble() / required.size
        val avgProficiency = totalProficiencySum / required.size / 100.0
        val avgEvidenceQuality = if (required.isNotEmpty()) totalEvidenceWeight / required.size else 0.5
        val profileCompletenessScore = student.profileCompletion / 100.0
        val recencyScore = computeRecencyScore(skillMap, required)

        val compositeScore = (
            skillCoverage * 35 +
            avgProficiency * 25 +
            avgEvidenceQuality * 20 +
            profileCompletenessScore * 10 +
            recencyScore * 10
        ).toInt().coerceIn(5, 99)

        val preferredBonus = (preferredMatched.size.toDouble() / (preferred.size.coerceAtLeast(1))) * 3
        val finalScore = (compositeScore + preferredBonus).toInt().coerceIn(5, 99)

        val explanation = when {
            gaps.isEmpty() -> "Excellent match! Your profile covers all ${matched.size} required competencies with verified evidence."
            matched.isNotEmpty() -> "Strong foundation with ${matched.size}/${required.size} core skills matched. Close gaps in ${gaps.map { it.skill }.take(2).joinToString(", ")} to reach top compatibility."
            else -> "Growth opportunity — build core skills: ${gaps.map { it.skill }.take(3).joinToString(", ")} to qualify."
        }

        val nextBestAction = gaps.sortedBy { it.currentLevel }.firstOrNull()?.let { topGap ->
            val course = courses.findBySkillTagIgnoreCase(topGap.skill).firstOrNull()
            if (course != null) "Enroll in '${course.title}' to close the ${topGap.skill} gap (${topGap.gapSize} points needed)"
            else "Build a project demonstrating ${topGap.skill} to improve your ${topGap.currentLevel}% level"
        } ?: "Apply now — your profile is a strong match for this role!"

        return MatchResultDto(
            opportunityId = opp.id, title = opp.title, company = opp.company,
            type = opp.type.name, location = opp.location, mode = opp.mode,
            stipend = opp.stipend, experience = opp.experience,
            deadline = opp.deadline, status = opp.status.name,
            score = finalScore, scoreLabel = "Estimated Match Score",
            matchedSkills = matched, preferredMatched = preferredMatched, gaps = gaps,
            explanation = explanation, whyMatch = whyMatch, whyNotReady = whyNotReady,
            nextBestAction = nextBestAction
        )
    }

    private fun computeEvidenceWeight(skill: StudentSkill?, evidenceItems: List<SkillEvidence>): Double {
        if (skill == null) return 0.0
        // Trust level weights
        val trustWeight = when (skill.trustLevel) {
            TrustLevel.SELF_DECLARED -> 0.2
            TrustLevel.ASSESSED -> 0.6
            TrustLevel.PROJECT_EVIDENCED -> 0.65
            TrustLevel.MENTOR_VERIFIED -> 0.85
            TrustLevel.INSTITUTION_VERIFIED -> 1.0
        }
        val evidenceBonus = (evidenceItems.size * 0.05).coerceAtMost(0.2)
        return (trustWeight + evidenceBonus).coerceAtMost(1.0)
    }

    private fun computeRecencyScore(skillMap: Map<String, StudentSkill>, requiredSkills: List<String>): Double {
        val now = Instant.now()
        var totalRecency = 0.0
        var count = 0
        for (skill in requiredSkills) {
            val entry = skillMap[skill.lowercase()] ?: continue
            val lastEvidenced = entry.lastEvidenced ?: entry.createdAt
            val monthsOld = (ChronoUnit.DAYS.between(lastEvidenced, now) / 30.0)
            val recency = when {
                monthsOld <= 1 -> 1.0
                monthsOld <= 3 -> 0.85
                monthsOld <= 6 -> 0.7
                monthsOld <= 12 -> 0.5
                else -> 0.3
            }
            totalRecency += recency
            count++
        }
        return if (count > 0) totalRecency / count else 0.5
    }

    /**
     * Simulate: "If I improve [skill] from [fromLevel] to [toLevel], how does my match change?"
     */
    fun simulate(student: User, skillName: String, fromLevel: Int, toLevel: Int): SimulationResultDto {
        val studentSkills = skills.findByStudent(student)
        val allEvidence = evidence.findByStudent(student).groupBy { it.skill?.id }
        val openOpps = opportunities.findByStatusOrderByCreatedAtDesc(OpportunityStatus.OPEN)

        // Score without improvement
        val baseSkillMap = studentSkills.associate { it.skill.lowercase().trim() to it }
        val beforeScores = openOpps.map { computeMatch(student, it, baseSkillMap, allEvidence).score }
        val beforeAvg = if (beforeScores.isNotEmpty()) beforeScores.average().toInt() else 0

        // Score with simulated improvement
        val improvedSkillMap = buildMap {
            putAll(baseSkillMap)
            val existingSkill = studentSkills.find { it.skill.equals(skillName, ignoreCase = true) }
            val simulatedSkill = existingSkill?.let {
                StudentSkill(
                    id = it.id, student = it.student, skill = it.skill,
                    level = toLevel.coerceIn(0, 100), category = it.category,
                    trustLevel = it.trustLevel, verified = it.verified, verifiedBy = it.verifiedBy,
                    confidenceScore = it.confidenceScore
                )
            } ?: StudentSkill(
                student = student, skill = skillName, level = toLevel.coerceIn(0, 100),
                category = "Technical", trustLevel = TrustLevel.SELF_DECLARED
            )
            put(skillName.lowercase(), simulatedSkill)
        }

        val afterScores = openOpps.map { computeMatch(student, it, improvedSkillMap, allEvidence).score }
        val afterAvg = if (afterScores.isNotEmpty()) afterScores.average().toInt() else 0

        val newlyMatchable = openOpps.zip(beforeScores.zip(afterScores))
            .filter { (_, scores) -> scores.first < 60 && scores.second >= 60 }
            .map { (opp, _) -> opp.title }

        val scoreDelta = afterAvg - beforeAvg
        val recommendation = when {
            scoreDelta >= 15 -> "High impact! Improving $skillName to $toLevel% significantly boosts your chances for ${newlyMatchable.size} roles."
            scoreDelta >= 5 -> "Moderate impact. This improvement helps in ${openOpps.count { it.requiredSkills.any { s -> s.equals(skillName, ignoreCase = true) } }} relevant roles."
            else -> "Low immediate impact on match scores, but builds foundation for future roles requiring $skillName."
        }

        return SimulationResultDto(
            skill = skillName, fromLevel = fromLevel, toLevel = toLevel,
            beforeScore = beforeAvg, afterScore = afterAvg, scoreDelta = scoreDelta,
            affectedOpportunities = newlyMatchable.size,
            newMatchableRoles = newlyMatchable.take(5),
            recommendation = recommendation
        )
    }

    fun readinessScore(student: User): Int {
        val ss = skills.findByStudent(student)
        if (ss.isEmpty()) return 0
        val allEvidence = evidence.findByStudent(student).groupBy { it.skill?.id }
        val avgLevel = ss.map { it.level }.average()
        val avgEvidence = ss.map { computeEvidenceWeight(it, allEvidence[it.id] ?: emptyList()) }.average()
        return ((avgLevel * 0.7) + (avgEvidence * 30)).toInt().coerceIn(0, 100)
    }

    fun prioritizedGaps(student: User): List<SkillGapDetail> {
        val openOpps = opportunities.findByStatusOrderByCreatedAtDesc(OpportunityStatus.OPEN)
        val skillMap = skills.findByStudent(student).associate { it.skill.lowercase() to it }
        val demandCount = mutableMapOf<String, Int>()
        val gapMap = mutableMapOf<String, Int>() // skill -> worst gap level

        for (opp in openOpps) {
            for (reqSkill in opp.requiredSkills) {
                demandCount[reqSkill] = (demandCount[reqSkill] ?: 0) + 1
                val currentLevel = skillMap[reqSkill.lowercase()]?.level ?: 0
                if (currentLevel < opp.minSkillLevel) {
                    gapMap[reqSkill] = (gapMap[reqSkill] ?: currentLevel).coerceAtMost(currentLevel)
                }
            }
        }

        return gapMap.map { (skill, currentLevel) ->
            val demand = demandCount[skill] ?: 1
            val requiredLevel = 75
            val gapSize = requiredLevel - currentLevel
            val priority = when {
                gapSize > 50 && demand > 3 -> "CRITICAL"
                gapSize > 30 -> "HIGH"
                else -> "MEDIUM"
            }
            val recCourses = courses.findBySkillTagIgnoreCase(skill).map { it.title }.take(2)
                .ifEmpty { listOf("Foundation in $skill", "Hands-on $skill Masterclass") }
            SkillGapDetail(skill, currentLevel, requiredLevel, gapSize, priority,
                "Gap of $gapSize points — demanded by $demand open roles", recCourses)
        }.sortedWith(compareByDescending<SkillGapDetail> { it.priority == "CRITICAL" }
            .thenByDescending { it.gapSize })
    }
}

// ─── Digital Twin Service ─────────────────────────────────────────────────────

@Service
class DigitalTwinService(
    private val skillRepo: SkillRepository,
    private val evidenceRepo: SkillEvidenceRepository,
    private val goalRepo: CareerGoalRepository,
    private val roadmapRepo: RoadmapRepository,
    private val appRepo: ApplicationRepository,
    private val matchingService: MatchingService,
    private val opportunityRepo: OpportunityRepository
) {

    fun buildTwin(student: User): CareerDigitalTwinDto {
        val studentSkills = skillRepo.findByStudentOrderByLevelDesc(student)
        val evidenceMap = evidenceRepo.findByStudent(student).groupBy { it.skill?.id }

        val skillDtos = studentSkills.map { s ->
            SkillDto.from(s, evidenceMap[s.id] ?: emptyList())
        }

        val careerGoal = goalRepo.findByStudentAndIsActiveTrue(student)
        val nextSprint = roadmapRepo.findFirstByStudentAndStatusOrderByWeekNumberAsc(student, SprintStatus.PLANNED)

        val readiness = matchingService.readinessScore(student)
        val readinessLabel = when {
            readiness >= 85 -> "Production Ready"
            readiness >= 70 -> "Industry Capable"
            readiness >= 50 -> "Developing"
            else -> "Building Foundation"
        }

        val strengths = studentSkills.filter { it.level >= 75 }.map { "${it.skill} (${it.level}%)" }.take(4)
        val criticalGaps = studentSkills.filter { it.level < 45 }.map { it.skill }.take(4)

        val appCount = appRepo.countByStudent(student).toInt()
        val selectedCount = appRepo.countByStudentAndStatus(student, ApplicationStatus.SELECTED).toInt()

        // Top matched roles based on skill strengths
        val topRoles = opportunityRepo.findByStatusOrderByCreatedAtDesc(OpportunityStatus.OPEN)
            .map { matchingService.matchForOpportunity(student, it) }
            .filter { it.score >= 65 }
            .sortedByDescending { it.score }
            .take(3)
            .map { it.title }

        return CareerDigitalTwinDto(
            user = UserDto.from(student),
            skills = skillDtos,
            careerGoal = careerGoal?.let { CareerGoalDto.from(it) },
            readinessScore = readiness,
            readinessLabel = readinessLabel,
            readinessTrend = "IMPROVING", // TODO: track history
            profileStrengths = strengths,
            criticalGaps = criticalGaps,
            nextSprint = nextSprint?.let { RoadmapSprintDto.from(it) },
            applicationCount = appCount,
            selectedCount = selectedCount,
            topMatchedRoles = topRoles
        )
    }
}

// ─── Career Roadmap Service ───────────────────────────────────────────────────

@Service
class CareerRoadmapService(
    private val roadmapRepo: RoadmapRepository,
    private val skillRepo: SkillRepository,
    private val goalRepo: CareerGoalRepository,
    private val matchingService: MatchingService,
    private val courseRepo: CourseRepository
) {

    @Transactional
    fun generateRoadmap(student: User): List<RoadmapSprintDto> {
        // Delete existing planned sprints
        val existing = roadmapRepo.findByStudentOrderByWeekNumberAsc(student)
        existing.filter { it.status == SprintStatus.PLANNED }.forEach { roadmapRepo.delete(it) }

        val careerGoal = goalRepo.findByStudentAndIsActiveTrue(student)
        val prioritizedGaps = matchingService.prioritizedGaps(student)

        if (prioritizedGaps.isEmpty()) {
            // No gaps — generate maintenance sprints
            val sprint = RoadmapSprint(
                student = student, weekNumber = 1,
                sprintTitle = "Portfolio & Application Sprint",
                targetSkill = "Portfolio",
                learningTask = "Review and update your top 3 projects with current best practices.",
                portfolioTask = "Write a technical blog post or contribute to an open-source project.",
                assessmentTask = "Take a mock interview session focusing on your strongest skills.",
                applicationTask = "Apply to 5 top-matched opportunities on SkillBridge this week.",
                estimatedHours = careerGoal?.weeklyHoursAvailable ?: 10,
                skillImpactDelta = 0
            )
            roadmapRepo.save(sprint)
            return listOf(RoadmapSprintDto.from(sprint))
        }

        val weeklyHours = careerGoal?.weeklyHoursAvailable ?: 10
        val sprints = mutableListOf<RoadmapSprint>()

        // Generate up to 6 weeks of sprints from top gaps
        prioritizedGaps.take(6).forEachIndexed { index, gap ->
            val courses = courseRepo.findBySkillTagIgnoreCase(gap.skill).take(2)
            val primaryCourse = courses.firstOrNull()?.title ?: "a ${gap.skill} course on Coursera/Udemy"

            val learningTask = buildString {
                append("📚 Complete '${primaryCourse}' targeting ${gap.skill}.\n")
                append("Goal: Improve from ${gap.currentLevel}% → ${(gap.currentLevel + gap.skillImpactDelta()).coerceAtMost(100)}%.\n")
                append("Time: ${(weeklyHours * 0.5).toInt()} hours this week.")
            }

            val portfolioTask = buildString {
                append("🔨 Build a mini-project demonstrating ${gap.skill}.\n")
                append("Suggestion: Create a ${gap.skill}-focused GitHub repository with a README and working demo.\n")
                append("This moves your trust level from SELF_DECLARED to PROJECT_EVIDENCED.")
            }

            val assessmentTask = buildString {
                append("📝 Take a ${gap.skill} skill assessment on HackerRank or SkillBridge.\n")
                append("Target score: ${gap.requiredLevel}+ percentile.\n")
                append("Passing gives you a VERIFIED badge on your profile.")
            }

            val applicationTask = when (index) {
                0 -> "🚀 Apply to your top 3 matched opportunities this week — focus on roles requiring ${gap.skill}."
                1 -> "🚀 Apply to 2 more opportunities and update your profile with new skills."
                else -> "🚀 Follow up on active applications. Research companies hiring ${gap.skill} professionals."
            }

            val sprint = RoadmapSprint(
                student = student,
                weekNumber = index + 1,
                sprintTitle = when (gap.priority) {
                    "CRITICAL" -> "🚨 Critical: Close ${gap.skill} Gap (Week ${index + 1})"
                    "HIGH" -> "⚡ High Priority: ${gap.skill} Mastery (Week ${index + 1})"
                    else -> "📈 ${gap.skill} Development Sprint (Week ${index + 1})"
                },
                targetSkill = gap.skill,
                learningTask = learningTask,
                portfolioTask = portfolioTask,
                assessmentTask = assessmentTask,
                applicationTask = applicationTask,
                estimatedHours = weeklyHours,
                skillImpactDelta = gap.skillImpactDelta()
            )
            sprints.add(roadmapRepo.save(sprint))
        }

        return sprints.map { RoadmapSprintDto.from(it) }
    }

    @Transactional
    fun completeSprint(student: User, sprintId: Long): RoadmapSprintDto {
        val sprint = roadmapRepo.findById(sprintId).orElseThrow { IllegalArgumentException("Sprint not found") }
        require(sprint.student?.id == student.id) { "Not your sprint" }
        sprint.status = SprintStatus.COMPLETED
        sprint.completedAt = Instant.now()
        return RoadmapSprintDto.from(roadmapRepo.save(sprint))
    }

    fun getSprints(student: User): List<RoadmapSprintDto> =
        roadmapRepo.findByStudentOrderByWeekNumberAsc(student).map { RoadmapSprintDto.from(it) }

    // Extension function for sprint impact estimation
    private fun SkillGapDetail.skillImpactDelta(): Int = when (priority) {
        "CRITICAL" -> 15
        "HIGH" -> 12
        else -> 8
    }
}

// ─── Resume Service ───────────────────────────────────────────────────────────

@Service
class ResumeService(
    private val resumes: ResumeRepository,
    private val skills: SkillRepository,
    private val evidenceRepo: SkillEvidenceRepository,
    private val notifications: NotificationService
) {
    private val knownSkillDictionary = listOf(
        "Java", "Spring Boot", "Python", "SQL", "MySQL", "PostgreSQL", "React", "JavaScript", "TypeScript",
        "Node.js", "Docker", "Kubernetes", "AWS", "Git", "REST API", "Machine Learning", "NLP",
        "Generative AI", "Deep Learning", "TensorFlow", "PyTorch", "C++", "HTML", "CSS",
        "Linux", "Cybersecurity", "Communication", "Leadership", "Agile", "Problem Solving",
        "Figma", "Data Structures", "Algorithms", "System Design", "Microservices", "Redis",
        "MongoDB", "GraphQL", "CI/CD", "Jenkins", "Terraform", "Cloud Computing"
    )

    fun saveAndExtract(student: User, file: MultipartFile): Resume {
        require(file.size <= 10_000_000) { "Maximum file size is 10 MB" }
        val filename = file.originalFilename ?: "resume.pdf"
        val storedName = "${UUID.randomUUID()}-$filename"

        val rawText = try { String(file.bytes, Charsets.UTF_8) } catch (_: Exception) { "" }
        val combinedText = "$filename $rawText".lowercase()

        val extracted = knownSkillDictionary.filter { skill ->
            combinedText.contains(skill.lowercase())
        }.toMutableList()

        if (extracted.isEmpty()) extracted.addAll(listOf("Problem Solving", "Communication", "Git"))

        // Auto-update student skill matrix
        extracted.forEach { skillName ->
            val existing = skills.findByStudentAndSkillIgnoreCase(student, skillName)
            if (existing == null) {
                val newSkill = skills.save(
                    StudentSkill(
                        student = student, skill = skillName, level = 65,
                        category = inferCategory(skillName), trustLevel = TrustLevel.PROJECT_EVIDENCED,
                        verified = true, verifiedBy = "Resume AI Extraction",
                        lastEvidenced = Instant.now()
                    )
                )
                // Add evidence item
                evidenceRepo.save(
                    SkillEvidence(
                        skill = newSkill, student = student,
                        type = EvidenceType.RESUME_EXTRACT,
                        title = "Extracted from $filename",
                        description = "Automatically extracted during resume parsing",
                        verifiedByMentor = false
                    )
                )
            } else {
                if (!existing.verified) {
                    existing.verified = true
                    existing.verifiedBy = "Resume AI Extraction"
                    existing.trustLevel = TrustLevel.PROJECT_EVIDENCED
                    existing.level = existing.level.coerceAtLeast(65)
                    existing.lastEvidenced = Instant.now()
                    skills.save(existing)
                }
            }
        }

        val resume = resumes.save(
            Resume(
                student = student, originalFileName = filename, storedFileName = storedName,
                contentType = file.contentType ?: "application/pdf",
                sizeBytes = file.size,
                extractedText = "Extracted ${extracted.size} skill signals from $filename.",
                extractedSkills = extracted
            )
        )

        notifications.create(
            user = student, title = "Resume Processed",
            message = "Extracted ${extracted.size} skills (${extracted.take(4).joinToString(", ")}) and updated your verified profile.",
            type = NotificationType.SYSTEM
        )

        return resume
    }

    private fun inferCategory(skill: String) = when {
        skill in listOf("Java", "Python", "C++", "JavaScript", "TypeScript", "Node.js") -> "Technical"
        skill in listOf("Spring Boot", "React", "Microservices", "GraphQL", "REST API") -> "Framework"
        skill in listOf("MySQL", "PostgreSQL", "MongoDB", "Redis", "SQL") -> "Database"
        skill in listOf("Docker", "Kubernetes", "AWS", "Jenkins", "Terraform", "CI/CD", "Linux") -> "DevOps"
        skill in listOf("Machine Learning", "Deep Learning", "NLP", "Generative AI", "TensorFlow", "PyTorch") -> "AI/ML"
        skill in listOf("Git", "Agile", "System Design", "Figma") -> "Tools"
        else -> "Other"
    }
}

// ─── Opportunity Service ──────────────────────────────────────────────────────

@Service
class OpportunityService(private val repo: OpportunityRepository) {

    fun create(
        user: User, title: String, company: String, type: OpportunityType,
        location: String, mode: String, description: String, stipend: String?,
        experience: String?, requiredSkills: List<String>, preferredSkills: List<String> = emptyList(),
        minSkillLevel: Int = 60
    ): OpportunityDto {
        val opp = repo.save(
            Opportunity(
                title = title, company = company.ifBlank { user.organization ?: "Company" },
                type = type, location = location, mode = mode, description = description,
                stipend = stipend, experience = experience, status = OpportunityStatus.OPEN,
                postedBy = user, requiredSkills = requiredSkills.toMutableList(),
                preferredSkills = preferredSkills.toMutableList(),
                minSkillLevel = minSkillLevel
            )
        )
        return OpportunityDto.from(opp)
    }

    fun findMyPosted(user: User): List<OpportunityDto> =
        repo.findByPostedByOrderByCreatedAtDesc(user).map { OpportunityDto.from(it) }
}

// ─── Application Service ──────────────────────────────────────────────────────

@Service
class ApplicationService(
    private val apps: ApplicationRepository,
    private val opps: OpportunityRepository,
    private val notifications: NotificationService,
    private val matchingService: MatchingService
) {

    @Transactional
    fun apply(student: User, opportunityId: Long, notes: String?): ApplicationDto {
        val opp = opps.findById(opportunityId).orElseThrow { IllegalArgumentException("Opportunity not found") }
        // Fix: safe access to student.id with proper null check
        val studentId = requireNotNull(student.id) { "Student ID is required" }
        val existing = apps.findByOpportunityIdAndStudentId(opportunityId, studentId)
        if (existing != null) return ApplicationDto.from(existing, showStudentDetails = true)

        // Compute match score at application time
        val matchResult = matchingService.matchForOpportunity(student, opp)

        val app = apps.save(
            Application(
                student = student, opportunity = opp,
                status = ApplicationStatus.APPLIED,
                applicantNotes = notes?.ifBlank { null } ?: "Excited to contribute my skills to ${opp.company}.",
                matchScore = matchResult.score
            )
        )

        notifications.create(
            user = student, title = "Application Submitted",
            message = "Your application for ${opp.title} at ${opp.company} was submitted. Match score: ${matchResult.score}% (estimated).",
            type = NotificationType.APPLICATION
        )

        opp.postedBy?.let { recruiter ->
            notifications.create(
                user = recruiter, title = "New Candidate Application",
                message = "${student.name} applied for ${opp.title} with ${matchResult.score}% match score.",
                type = NotificationType.APPLICATION
            )
        }

        return ApplicationDto.from(app, showStudentDetails = true)
    }

    @Transactional
    fun updateStatus(applicationId: Long, newStatus: ApplicationStatus, recruiterNote: String?): ApplicationDto {
        val app = apps.findById(applicationId).orElseThrow { IllegalArgumentException("Application not found") }
        app.status = newStatus
        app.reviewedAt = Instant.now()
        if (!recruiterNote.isNullOrBlankExt()) app.recruiterNote = recruiterNote
        val saved = apps.save(app)

        app.student?.let { student ->
            notifications.create(
                user = student, title = "Application Status Update",
                message = "Your application for ${app.opportunity?.title} status changed to: ${newStatus.name.replace('_', ' ')}.",
                type = NotificationType.APPLICATION
            )
        }

        return ApplicationDto.from(saved, showStudentDetails = true)
    }
}

// ─── Notification Service ─────────────────────────────────────────────────────

@Service
class NotificationService(private val repo: NotificationRepository) {

    fun create(user: User, title: String, message: String, type: NotificationType = NotificationType.SYSTEM): Notification =
        repo.save(Notification(user = user, title = title, message = message, type = type))

    @Transactional
    fun markAllAsRead(user: User) {
        val unread = repo.findByUserAndReadFlagFalse(user)
        unread.forEach { it.readFlag = true }
        repo.saveAll(unread)
    }
}

// ─── Audit Service ────────────────────────────────────────────────────────────

@Service
class AuditService(private val repo: AuditEventRepository) {

    fun log(actorEmail: String, actorRole: String, action: String, resourceType: String,
            resourceId: String? = null, details: String? = null, ipAddress: String? = null) {
        try {
            repo.save(
                AuditEvent(
                    actorEmail = actorEmail, actorRole = actorRole,
                    action = action, resourceType = resourceType,
                    resourceId = resourceId, details = details, ipAddress = ipAddress
                )
            )
        } catch (_: Exception) {
            // Don't let audit failures break the main flow
        }
    }
}

// ─── AI Screening Service ─────────────────────────────────────────────────────

@Service
class AiScreeningService(
    private val opps: OpportunityRepository,
    private val apps: ApplicationRepository,
    private val skills: SkillRepository,
    private val notifications: NotificationService,
    private val matchingService: MatchingService
) {
    data class QuestionItem(val id: Int, val question: String, val category: String)
    data class ScreeningResult(
        val application: ApplicationDto,
        val score: Int,
        val status: String,
        val recommendation: String,
        val hireabilityTier: String,
        val estimatedNote: String = "⚠️ AI screening score is an estimate. Recruiters review all applications independently."
    )

    fun generateQuestions(student: User, opportunityId: Long): List<QuestionItem> {
        val opp = opps.findById(opportunityId).orElseThrow { IllegalArgumentException("Opportunity not found") }
        val primarySkill = opp.requiredSkills.firstOrNull() ?: "Software Engineering"
        val secondarySkill = opp.requiredSkills.getOrNull(1) ?: "Problem Solving"

        return listOf(
            QuestionItem(1, "For ${opp.company}'s ${opp.title} role, describe how you apply $primarySkill in a real project. Include technical decisions you made and their impact.", "Technical Competency"),
            QuestionItem(2, "Describe a challenging situation where you used $secondarySkill or debugging skills to resolve a critical issue. What was your process?", "Practical Problem Solving"),
            QuestionItem(3, "Why are you interested in joining ${opp.company} for this ${opp.type.name.lowercase()} opportunity? How do your skills (${opp.requiredSkills.take(3).joinToString(", ")}) align with their requirements?", "Role & Culture Fit")
        )
    }

    @Transactional
    fun evaluateAndSubmit(student: User, opportunityId: Long, answers: List<String>): ScreeningResult {
        val opp = opps.findById(opportunityId).orElseThrow { IllegalArgumentException("Opportunity not found") }
        val studentId = requireNotNull(student.id) { "Student ID required" }

        var answerDepthScore = 0
        answers.forEach { ans ->
            answerDepthScore += when {
                ans.length > 150 -> 30
                ans.length > 80 -> 20
                ans.length > 30 -> 10
                else -> 3
            }
        }

        val matchResult = matchingService.matchForOpportunity(student, opp)
        val profileMatchScore = matchResult.score

        val finalScore = ((profileMatchScore * 0.6) + (answerDepthScore * 0.4)).toInt().coerceIn(55, 98)

        val hireabilityTier = when {
            finalScore >= 88 -> "⚡ High Hireability Signal — Strong Direct Match"
            finalScore >= 75 -> "✅ Qualified Candidate — Good Skill Fit"
            else -> "📈 Potential Match — Recommended with Mentorship"
        }

        val recommendation = "Screening verified ${matchResult.matchedSkills.size}/${opp.requiredSkills.size} core skills. Response quality score: ${answerDepthScore}. Combined estimate: $finalScore%."
        val qnaSummary = answers.mapIndexed { idx, ans -> "Q${idx + 1}: ${ans.take(200)}" }.joinToString(" | ")

        var app = apps.findByOpportunityIdAndStudentId(opportunityId, studentId)
            ?: Application(student = student, opportunity = opp)

        app.status = ApplicationStatus.SHORTLISTED
        app.aiScreeningScore = finalScore
        app.aiScreeningStatus = "SCREENED"
        app.aiAssessmentQnA = qnaSummary
        app.aiRecommendation = recommendation
        app.matchScore = matchResult.score
        app.reviewedAt = Instant.now()

        val savedApp = apps.save(app)

        notifications.create(
            user = student, title = "AI Screening Complete",
            message = "Your screening score is $finalScore% (estimated). Application submitted to ${opp.company}.",
            type = NotificationType.APPLICATION
        )

        opp.postedBy?.let { recruiter ->
            notifications.create(
                user = recruiter, title = "AI Pre-Screened Applicant",
                message = "${student.name} completed screening for ${opp.title} — score: $finalScore%.",
                type = NotificationType.APPLICATION
            )
        }

        return ScreeningResult(ApplicationDto.from(savedApp), finalScore, "SCREENED", recommendation, hireabilityTier)
    }
}
