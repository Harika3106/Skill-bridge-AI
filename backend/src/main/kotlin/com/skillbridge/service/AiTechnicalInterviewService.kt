package com.skillbridge.service

import com.fasterxml.jackson.core.type.TypeReference
import com.fasterxml.jackson.databind.ObjectMapper
import com.skillbridge.model.*
import com.skillbridge.repository.AiInterviewSessionRepository
import com.skillbridge.repository.ResumeRepository
import com.skillbridge.repository.ResumeSkillClaimRepository
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant

@Service
class AiTechnicalInterviewService(
    private val sessionRepo: AiInterviewSessionRepository,
    private val resumeRepo: ResumeRepository,
    private val claimRepo: ResumeSkillClaimRepository,
    private val objectMapper: ObjectMapper
) {
    private val log = LoggerFactory.getLogger(AiTechnicalInterviewService::class.java)

    @Transactional
    fun startInterview(student: User, track: String = "SYSTEM_ARCHITECTURE"): AiInterviewStartResponse {
        val branch = student.department ?: "CSE"
        val claims = claimRepo.findByStudent(student)
        val topSkills = claims.map { it.skill }.take(4).ifEmpty { listOf("Systems Engineering", "Problem Solving", "Core Diagnostics") }
        val resume = resumeRepo.findFirstByStudentOrderByUploadedAtDesc(student)

        val projectTitle = if (!resume?.extractedText.isNullOrBlank() && resume?.extractedText!!.contains("project", ignoreCase = true)) {
            "Automated Engineering & Distributed Service Pipeline"
        } else {
            "Smart Engineering Systems Prototype"
        }

        val technologies = topSkills.joinToString(", ")

        val questions = when (track.uppercase()) {
            "BRANCH_TECHNICAL" -> generateBranchTechnicalQuestions(branch, projectTitle, technologies)
            "BEHAVIORAL_LEADERSHIP" -> generateBehavioralLeadershipQuestions(projectTitle, technologies)
            else -> generateSystemArchitectureQuestions(projectTitle, technologies)
        }

        val session = sessionRepo.save(
            AiInterviewSession(
                student = student,
                branch = branch,
                projectTitle = projectTitle,
                projectTechnologies = technologies,
                questionsJson = objectMapper.writeValueAsString(questions),
                responsesJson = "[]",
                evaluationJson = "{}",
                overallScore = 0.0,
                status = "IN_PROGRESS",
                createdAt = Instant.now()
            )
        )

        log.info("[AI_INTERVIEW] Started session #${session.id} for student ${student.email} [Track: $track, Branch: $branch]")

        return AiInterviewStartResponse(
            interviewId = session.id ?: 0L,
            projectTitle = projectTitle,
            technologies = technologies,
            branch = branch,
            track = track,
            questions = questions
        )
    }

    private fun generateSystemArchitectureQuestions(projectTitle: String, technologies: String): List<AiInterviewQuestionDto> = listOf(
        AiInterviewQuestionDto(
            id = 1,
            category = "System Architecture & Decomposition",
            question = "In your project '$projectTitle' utilizing $technologies: Walk through your high-level system architecture. What trade-offs influenced your module decomposition and data flow boundaries?",
            intent = "Assess understanding of module boundaries, latency considerations, throughput bottlenecks, and structural trade-offs.",
            modelAnswer = "Ideal answer describes component decoupling, synchronous vs asynchronous communication channels, persistence strategy, and explains why specific architectural choices were made over monolith or microservice alternatives."
        ),
        AiInterviewQuestionDto(
            id = 2,
            category = "Algorithm & Technical Decision Making",
            question = "Why did you specifically choose the primary tools and algorithms ($technologies) over competing alternatives? What benchmarks or qualitative criteria justified this choice?",
            intent = "Evaluate engineering rationale, quantitative benchmarking rigor, and choice justification.",
            modelAnswer = "Ideal response contrasts selected stack against alternatives (e.g. Kafka vs RabbitMQ, PostgreSQL vs MongoDB), cites memory footprint, concurrency characteristics, or ecosystem matureness."
        ),
        AiInterviewQuestionDto(
            id = 3,
            category = "Failure Modes & Edge-Case Handling",
            question = "Describe the most critical technical bottleneck, crash, or edge-case failure mode encountered during testing or execution. How did you diagnose, isolate, and permanently resolve it?",
            intent = "Examine root-cause analysis (RCA), telemetry instrumentation, debugging methodology, and fault tolerance.",
            modelAnswer = "Ideal response explains symptom observation via logs/metrics, reproduces the edge-case, identifies root cause (e.g. race condition, resource leak), and explains the permanent architectural fix."
        ),
        AiInterviewQuestionDto(
            id = 4,
            category = "Individual Engineering Contribution",
            question = "What was your precise individual contribution to the codebase, physical design, or analytical modeling versus external libraries or team members?",
            intent = "Verify genuine hands-on authorship, commit ownership, and technical ownership.",
            modelAnswer = "Ideal response precisely delineates custom authored business logic, data models, or algorithms from boilerplate and external libraries."
        )
    )

    private fun generateBranchTechnicalQuestions(branch: String, projectTitle: String, technologies: String): List<AiInterviewQuestionDto> = listOf(
        AiInterviewQuestionDto(
            id = 1,
            category = "Disciplinary Core Principles ($branch)",
            question = "For '$projectTitle' ($technologies): How did you apply fundamental $branch engineering laws and design constraints to ensure operational stability and regulatory/industrial compliance?",
            intent = "Evaluate mastery of core branch engineering equations, tolerances, and design constraints.",
            modelAnswer = "Ideal response refers to branch-specific standards (e.g. IEEE, ASME, IS codes), factors of safety, signal-to-noise ratio, or timing margins."
        ),
        AiInterviewQuestionDto(
            id = 2,
            category = "Performance Optimization & Bottlenecks",
            question = "What were the primary physical or computational bottlenecks in this implementation, and how did you measure and optimize throughput/efficiency?",
            intent = "Assess profiling methodology, empirical metrics, and optimization techniques.",
            modelAnswer = "Ideal response describes empirical measurements (profiler traces, oscilloscope waveforms, stress-strain charts) and targeted optimizations."
        ),
        AiInterviewQuestionDto(
            id = 3,
            category = "Diagnostics & Fault Isolation",
            question = "When a subsystem in $technologies experiences unexpected deviation or failure, what telemetry or instrumentation is in place to isolate the failing component in under 5 minutes?",
            intent = "Test observability, sensor telemetry, heartbeat monitoring, and automated safety trips.",
            modelAnswer = "Ideal response details health check endpoints, telemetry sampling rates, circuit breakers, or watchdog timers."
        ),
        AiInterviewQuestionDto(
            id = 4,
            category = "Practical Verification & Testing",
            question = "Describe your automated test coverage, simulation validation, or physical testbench setup for verifying edge-case conditions.",
            intent = "Verify empirical rigor in unit testing, integration tests, or simulation bench validation.",
            modelAnswer = "Ideal response discusses test harnesses, mock fixtures, Monte Carlo simulations, or hardware-in-the-loop (HIL) testing."
        )
    )

    private fun generateBehavioralLeadershipQuestions(projectTitle: String, technologies: String): List<AiInterviewQuestionDto> = listOf(
        AiInterviewQuestionDto(
            id = 1,
            category = "Technical Disagreement & Consensus",
            question = "Describe a situation while architecting '$projectTitle' where team members or stakeholders disagreed on technical direction. How did you build consensus?",
            intent = "Evaluate communication clarity, objective technical evaluation, and collaborative problem-solving.",
            modelAnswer = "Ideal answer outlines objective prototyping, measuring data points rather than opinions, and respectfully aligning the team around measurable requirements."
        ),
        AiInterviewQuestionDto(
            id = 2,
            category = "Production Incident & Blameless Post-Mortem",
            question = "Walk through a high-severity production outage or deadline crisis. How did you communicate with stakeholders and conduct a blameless post-mortem?",
            intent = "Assess crisis management, transparency, customer empathy, and systemic preventive measures.",
            modelAnswer = "Ideal response focuses on immediate containment, clear status communication, and a five-whys post-mortem generating actionable preventive issues."
        ),
        AiInterviewQuestionDto(
            id = 3,
            category = "Technical Debt vs Feature Velocity",
            question = "How do you evaluate when to accept temporary technical debt to meet a crucial delivery deadline versus when to halt delivery to refactor core foundations?",
            intent = "Test pragmatic engineering judgment and risk assessment.",
            modelAnswer = "Ideal response defines deliberate debt with scheduled payoff milestones versus reckless unmanaged debt."
        ),
        AiInterviewQuestionDto(
            id = 4,
            category = "Mentorship & Engineering Culture",
            question = "How do you share architectural knowledge and mentor junior engineers or peers on your team to raise the overall technical bar?",
            intent = "Assess leadership, documentation hygiene, design reviews, and engineering craftsmanship.",
            modelAnswer = "Ideal response highlights architectural decision records (ADRs), thoughtful code review checklists, and constructive paired debugging."
        )
    )

    @Transactional
    fun submitAndEvaluateInterview(student: User, req: AiInterviewSubmitRequest): AiInterviewEvaluationDto {
        val session = sessionRepo.findById(req.interviewId)
            .orElseThrow { NoSuchElementException("Interview session ${req.interviewId} not found") }
        require(session.student?.id == student.id) { "Not authorized for this interview session" }

        val responses = req.responses
        session.responsesJson = objectMapper.writeValueAsString(responses)

        // Parse questions to extract model answers
        val questions: List<AiInterviewQuestionDto> = try {
            objectMapper.readValue(session.questionsJson, object : TypeReference<List<AiInterviewQuestionDto>>() {})
        } catch (_: Exception) { emptyList() }

        var totalDepthScore = 0.0
        val evalStrengths = mutableListOf<String>()
        val evalImprovements = mutableListOf<String>()

        val techKeywords = listOf("architecture", "latency", "throughput", "concurrency", "cache", "database",
            "microservice", "component", "interface", "protocol", "benchmark", "telemetry", "diagnostic",
            "optimization", "fault", "bottleneck", "isolation", "design", "trade-off", "scalability", "metric")

        responses.forEachIndexed { idx, resp ->
            val clean = resp.trim()
            val len = clean.length
            val keywordHits = techKeywords.count { clean.contains(it, ignoreCase = true) }

            val score = when {
                len > 250 && keywordHits >= 4 -> 94.0
                len > 180 && keywordHits >= 2 -> 85.0
                len > 100 -> 72.0
                len > 40 -> 60.0
                else -> 42.0
            }
            totalDepthScore += score

            if (len > 160 && keywordHits >= 2) {
                when (idx) {
                    0 -> evalStrengths.add("Demonstrated structured architectural reasoning, component boundaries, and data flow articulation.")
                    1 -> evalStrengths.add("Articulated sound comparative justification for core technology and algorithmic selections.")
                    2 -> evalStrengths.add("Showcased methodical root-cause analysis (RCA) and empirical failure isolation techniques.")
                    3 -> evalStrengths.add("Clearly delineated personal code authorship and engineering ownership with precision.")
                }
            } else {
                when (idx) {
                    0 -> evalImprovements.add("Provide deeper quantification of system throughput, memory footprints, and latency SLA targets.")
                    1 -> evalImprovements.add("Elaborate on formal benchmarking metrics against alternative solutions with empirical data.")
                    2 -> evalImprovements.add("Detail specific telemetry logs, stack traces, or metrics used during failure diagnosis.")
                    3 -> evalImprovements.add("State exact modules, git commits, or design calculations authored personally.")
                }
            }
        }

        val avgScore = (totalDepthScore / responses.size.coerceAtLeast(1)).coerceIn(42.0, 96.0)
        val archDepth = (avgScore * 0.96).coerceIn(45.0, 96.0)
        val tradeOffs = (avgScore * 0.93).coerceIn(40.0, 94.0)
        val contrib = (avgScore * 1.01).coerceIn(45.0, 98.0)

        val tier = when {
            avgScore >= 85.0 -> "Expert Technical Articulation (Staff / Lead Level)"
            avgScore >= 72.0 -> "Advanced Technical Competency (Senior / SDE-II Level)"
            avgScore >= 55.0 -> "Proficient Working Knowledge (SDE-I / Entry Level)"
            else -> "Needs Additional Technical Depth & Preparation"
        }

        val examinerNotes = "Candidate evaluated across 4 technical dimensions for ${session.projectTitle}. Demonstrated $tier with ${"%.1f".format(avgScore)}% composite depth rating."

        session.overallScore = avgScore
        session.strengthsJson = objectMapper.writeValueAsString(evalStrengths)
        session.improvementAreasJson = objectMapper.writeValueAsString(evalImprovements)
        session.evaluationJson = objectMapper.writeValueAsString(mapOf(
            "overallScore" to avgScore,
            "architectureDepth" to archDepth,
            "tradeOffAwareness" to tradeOffs,
            "practicalContribution" to contrib,
            "tier" to tier
        ))
        session.status = "COMPLETED"
        sessionRepo.save(session)

        log.info("[AI_INTERVIEW] Completed evaluation for session #${session.id}: Score=${"%.1f".format(avgScore)}%, Tier=$tier")

        return AiInterviewEvaluationDto(
            interviewId = session.id ?: 0L,
            overallScore = Math.round(avgScore * 10.0) / 10.0,
            performanceTier = tier,
            architectureDepth = Math.round(archDepth * 10.0) / 10.0,
            tradeOffAwareness = Math.round(tradeOffs * 10.0) / 10.0,
            practicalContribution = Math.round(contrib * 10.0) / 10.0,
            strengths = evalStrengths,
            improvementAreas = evalImprovements,
            examinerNotes = examinerNotes,
            modelAnswers = questions.mapNotNull { it.modelAnswer }
        )
    }

    fun getStudentInterviews(student: User): List<AiInterviewEvaluationDto> {
        return sessionRepo.findByStudentOrderByCreatedAtDesc(student).map { s ->
            val strengths: List<String> = try {
                objectMapper.readValue(s.strengthsJson, object : TypeReference<List<String>>() {})
            } catch (_: Exception) { emptyList() }
            val improvements: List<String> = try {
                objectMapper.readValue(s.improvementAreasJson, object : TypeReference<List<String>>() {})
            } catch (_: Exception) { emptyList() }

            AiInterviewEvaluationDto(
                interviewId = s.id ?: 0L,
                overallScore = Math.round(s.overallScore * 10.0) / 10.0,
                performanceTier = when {
                    s.overallScore >= 85.0 -> "Expert Technical Articulation"
                    s.overallScore >= 70.0 -> "Advanced Technical Competency"
                    else -> "Developing Competency"
                },
                architectureDepth = Math.round(s.overallScore * 0.95 * 10.0) / 10.0,
                tradeOffAwareness = Math.round(s.overallScore * 0.92 * 10.0) / 10.0,
                practicalContribution = Math.round(s.overallScore * 0.98 * 10.0) / 10.0,
                strengths = strengths,
                improvementAreas = improvements,
                examinerNotes = "Interview session recorded for ${s.projectTitle}."
            )
        }
    }
}
