package com.skillbridge.model

import java.time.Instant

// ─── User DTOs ────────────────────────────────────────────────────────────────

data class UserDto(
    val id: Long?,
    val name: String,
    val email: String,
    val role: String,
    val headline: String?,
    val bio: String?,
    val location: String?,
    val organization: String?,
    val department: String?,
    val githubUrl: String?,
    val linkedinUrl: String?,
    val profileCompletion: Int,
    val profileVisibility: String,
    val aiConsentGiven: Boolean,
    val createdAt: Instant
) {
    companion object {
        fun from(u: User) = UserDto(
            id = u.id, name = u.name, email = u.email, role = u.role.name,
            headline = u.headline, bio = u.bio, location = u.location,
            organization = u.organization, department = u.department,
            githubUrl = u.githubUrl, linkedinUrl = u.linkedinUrl,
            profileCompletion = u.profileCompletion,
            profileVisibility = u.profileVisibility.name,
            aiConsentGiven = u.aiConsentGiven,
            createdAt = u.createdAt
        )
        // Anonymized view for recruiters (respects privacy)
        fun anonymized(u: User) = UserDto(
            id = null, name = u.name, email = if (u.profileVisibility != ProfileVisibility.PRIVATE) u.email else "hidden",
            role = u.role.name, headline = u.headline, bio = null,
            location = u.location, organization = u.organization,
            department = u.department, githubUrl = null, linkedinUrl = null,
            profileCompletion = u.profileCompletion,
            profileVisibility = u.profileVisibility.name,
            aiConsentGiven = u.aiConsentGiven, createdAt = u.createdAt
        )
    }
}

// ─── Skill DTOs ───────────────────────────────────────────────────────────────

data class SkillEvidenceDto(
    val id: Long?,
    val type: String,
    val title: String,
    val description: String?,
    val url: String?,
    val score: Int?,
    val verifiedByMentor: Boolean,
    val createdAt: Instant
) {
    companion object {
        fun from(e: SkillEvidence) = SkillEvidenceDto(
            id = e.id, type = e.type.name, title = e.title,
            description = e.description, url = e.url, score = e.score,
            verifiedByMentor = e.verifiedByMentor, createdAt = e.createdAt
        )
    }
}

data class SkillDto(
    val id: Long?,
    val skill: String,
    val level: Int,
    val category: String,
    val trustLevel: String,
    val verified: Boolean,
    val verifiedBy: String?,
    val confidenceScore: Int,
    val lastEvidenced: Instant?,
    val yearsExperience: Double,
    val evidence: List<SkillEvidenceDto> = emptyList(),
    val readinessLabel: String,
    val createdAt: Instant
) {
    companion object {
        fun from(s: StudentSkill, evidence: List<SkillEvidence> = emptyList()) = SkillDto(
            id = s.id, skill = s.skill, level = s.level, category = s.category,
            trustLevel = s.trustLevel.name, verified = s.verified, verifiedBy = s.verifiedBy,
            confidenceScore = s.confidenceScore, lastEvidenced = s.lastEvidenced,
            yearsExperience = s.yearsExperience,
            evidence = evidence.map { SkillEvidenceDto.from(it) },
            readinessLabel = when {
                s.level >= 80 -> "Expert"
                s.level >= 65 -> "Proficient"
                s.level >= 45 -> "Developing"
                else -> "Beginner"
            },
            createdAt = s.createdAt
        )
    }
}

// ─── Opportunity DTOs ─────────────────────────────────────────────────────────

data class OpportunityDto(
    val id: Long?,
    val title: String,
    val company: String,
    val type: String,
    val location: String,
    val mode: String,
    val description: String,
    val stipend: String?,
    val experience: String?,
    val status: String,
    val requiredSkills: List<String>,
    val preferredSkills: List<String>,
    val minSkillLevel: Int,
    val deadline: Instant?,
    val applicantCount: Long = 0,
    val postedByName: String?,
    val createdAt: Instant
) {
    companion object {
        fun from(o: Opportunity, applicantCount: Long = 0) = OpportunityDto(
            id = o.id, title = o.title, company = o.company, type = o.type.name,
            location = o.location, mode = o.mode, description = o.description,
            stipend = o.stipend, experience = o.experience, status = o.status.name,
            requiredSkills = o.requiredSkills, preferredSkills = o.preferredSkills,
            minSkillLevel = o.minSkillLevel, deadline = o.deadline,
            applicantCount = applicantCount,
            postedByName = o.postedBy?.name,
            createdAt = o.createdAt
        )
    }
}

// ─── Application DTOs ─────────────────────────────────────────────────────────

data class ApplicationDto(
    val id: Long?,
    val student: UserDto?,
    val opportunity: OpportunityDto?,
    val status: String,
    val applicantNotes: String?,
    val matchScore: Int?,
    val aiScreeningScore: Int?,
    val aiScreeningStatus: String?,
    val aiAssessmentQnA: String?,
    val aiRecommendation: String?,
    val recruiterNote: String?,
    val appliedAt: Instant,
    val reviewedAt: Instant?
) {
    companion object {
        fun from(a: Application, showStudentDetails: Boolean = true) = ApplicationDto(
            id = a.id,
            student = if (showStudentDetails) a.student?.let { UserDto.from(it) }
                      else a.student?.let { UserDto.anonymized(it) },
            opportunity = a.opportunity?.let { OpportunityDto.from(it) },
            status = a.status.name,
            applicantNotes = a.applicantNotes,
            matchScore = a.matchScore,
            aiScreeningScore = a.aiScreeningScore,
            aiScreeningStatus = a.aiScreeningStatus,
            aiAssessmentQnA = a.aiAssessmentQnA,
            aiRecommendation = a.aiRecommendation,
            recruiterNote = a.recruiterNote,
            appliedAt = a.appliedAt,
            reviewedAt = a.reviewedAt
        )
    }
}

// ─── Career Goal DTOs ─────────────────────────────────────────────────────────

data class CareerGoalDto(
    val id: Long?,
    val targetRole: String,
    val targetTimeline: String,
    val weeklyHoursAvailable: Int,
    val careerInterests: List<String>,
    val targetLocation: String?,
    val workPreference: String,
    val salaryExpectation: String?,
    val isActive: Boolean,
    val createdAt: Instant,
    val updatedAt: Instant
) {
    companion object {
        fun from(g: CareerGoal) = CareerGoalDto(
            id = g.id, targetRole = g.targetRole, targetTimeline = g.targetTimeline,
            weeklyHoursAvailable = g.weeklyHoursAvailable,
            careerInterests = g.careerInterests?.split(",")?.map { it.trim() } ?: emptyList(),
            targetLocation = g.targetLocation, workPreference = g.workPreference.name,
            salaryExpectation = g.salaryExpectation, isActive = g.isActive,
            createdAt = g.createdAt, updatedAt = g.updatedAt
        )
    }
}

// ─── Roadmap Sprint DTOs ──────────────────────────────────────────────────────

data class RoadmapSprintDto(
    val id: Long?,
    val weekNumber: Int,
    val sprintTitle: String,
    val targetSkill: String,
    val learningTask: String,
    val portfolioTask: String,
    val assessmentTask: String,
    val applicationTask: String,
    val estimatedHours: Int,
    val skillImpactDelta: Int,
    val status: String,
    val completedAt: Instant?,
    val createdAt: Instant
) {
    companion object {
        fun from(s: RoadmapSprint) = RoadmapSprintDto(
            id = s.id, weekNumber = s.weekNumber, sprintTitle = s.sprintTitle,
            targetSkill = s.targetSkill, learningTask = s.learningTask,
            portfolioTask = s.portfolioTask, assessmentTask = s.assessmentTask,
            applicationTask = s.applicationTask, estimatedHours = s.estimatedHours,
            skillImpactDelta = s.skillImpactDelta, status = s.status.name,
            completedAt = s.completedAt, createdAt = s.createdAt
        )
    }
}

// ─── Matching / AI DTOs ───────────────────────────────────────────────────────

data class SkillGapDetail(
    val skill: String,
    val currentLevel: Int,
    val requiredLevel: Int = 75,
    val gapSize: Int,
    val priority: String,
    val severity: String,
    val recommendedCourses: List<String>
)

data class MatchResultDto(
    val opportunityId: Long?,
    val title: String,
    val company: String,
    val type: String,
    val location: String,
    val mode: String,
    val stipend: String?,
    val experience: String?,
    val deadline: Instant?,
    val status: String,
    // Scoring (labeled as estimates per responsible AI)
    val score: Int,
    val scoreLabel: String, // "Estimated Match Score"
    val matchedSkills: List<String>,
    val preferredMatched: List<String>,
    val gaps: List<SkillGapDetail>,
    // Explainability
    val explanation: String,
    val whyMatch: List<String>,
    val whyNotReady: List<String>,
    val nextBestAction: String,
    val estimatedNote: String = "⚠️ Score is an estimate based on declared skills and profile signals. Not a guarantee of selection."
)

data class SimulationResultDto(
    val skill: String,
    val fromLevel: Int,
    val toLevel: Int,
    val beforeScore: Int,
    val afterScore: Int,
    val scoreDelta: Int,
    val affectedOpportunities: Int,
    val newMatchableRoles: List<String>,
    val recommendation: String,
    val estimatedNote: String = "⚠️ Simulation is based on deterministic scoring estimates."
)

// ─── Career Digital Twin ──────────────────────────────────────────────────────

data class CareerDigitalTwinDto(
    val user: UserDto,
    val skills: List<SkillDto>,
    val careerGoal: CareerGoalDto?,
    val readinessScore: Int,
    val readinessLabel: String,
    val readinessTrend: String, // "IMPROVING", "STABLE", "DECLINING"
    val profileStrengths: List<String>,
    val criticalGaps: List<String>,
    val nextSprint: RoadmapSprintDto?,
    val applicationCount: Int,
    val selectedCount: Int,
    val topMatchedRoles: List<String>,
    val estimatedNote: String = "⚠️ All scores are estimates based on self-declared and evidenced skills."
)

// ─── Dashboard DTOs ───────────────────────────────────────────────────────────

data class StudentDashboardDto(
    val name: String,
    val role: String,
    val skillScore: Int,
    val profileCompletion: Int,
    val applications: Int,
    val opportunities: Long,
    val skillCount: Int,
    val verifiedSkills: Int,
    val selected: Int,
    val shortlisted: Int,
    val recentMatches: List<MatchResultDto>,
    val competencyRadar: Map<String, Int> = emptyMap(),
    val activeGoal: Map<String, Any>? = null,
    val activeTrack: Map<String, Any>? = null,
    val nextActions: List<String> = emptyList()
)

data class RecruiterDashboardDto(
    val name: String,
    val company: String,
    val postedOpportunities: Int,
    val totalApplicants: Int,
    val activeRoles: Int,
    val shortlistedCount: Int,
    val selectedCount: Int
)

data class InstitutionDashboardDto(
    val totalStudents: Int,
    val totalOpportunities: Long,
    val readinessIndex: Int,
    val placementRate: String,
    val topStudentSkills: List<Map<String, Any>>,
    val industryDemand: List<Map<String, Any>>,
    val skillGapDomains: List<String>,
    val atRiskStudentCount: Int
)

// ─── Error Response ───────────────────────────────────────────────────────────

data class ErrorResponse(
    val status: Int,
    val error: String,
    val message: String,
    val timestamp: Instant = Instant.now()
)
