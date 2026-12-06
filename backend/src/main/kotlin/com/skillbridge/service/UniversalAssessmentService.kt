package com.skillbridge.service

import com.fasterxml.jackson.core.type.TypeReference
import com.fasterxml.jackson.databind.ObjectMapper
import com.skillbridge.model.*
import com.skillbridge.repository.*
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant
import java.util.UUID

@Service
class UniversalAssessmentService(
    private val sessionRepo: UniversalAssessmentSessionRepository,
    private val answerRepo: AssessmentAnswerRepository,
    private val qBankRepo: QuestionBankRepository,
    private val qBankService: QuestionBankService,
    private val claimRepo: ResumeSkillClaimRepository,
    private val masteryRepo: SkillMasteryRecordRepository,
    private val skillRepo: SkillRepository,
    private val objectMapper: ObjectMapper
) {

    @Transactional
    fun startAssessment(student: User, req: StartAssessmentRequest): AssessmentSessionDto {
        val branchCode = req.branchCode ?: student.department ?: "CSE"
        val requestedCount = req.examLength ?: when (req.assessmentType) {
            AssessmentType.UNIVERSAL_COMMON -> 10
            AssessmentType.BRANCH_TECHNICAL -> 15
            AssessmentType.RESUME_SPECIFIC -> (req.targetSkills?.size?.times(3) ?: 15).coerceIn(10, 30)
            AssessmentType.RETEST -> 10
            else -> 10
        }
        val count = requestedCount.coerceIn(5, 100)

        val questions = qBankService.selectNonRepeatingQuestions(
            student = student,
            branchCode = if (req.assessmentType == AssessmentType.UNIVERSAL_COMMON) null else branchCode,
            targetSkills = req.targetSkills,
            count = count,
            isRetest = req.assessmentType == AssessmentType.RETEST
        )

        val sessionCode = "SES-${UUID.randomUUID().toString().take(8).uppercase()}"
        val session = sessionRepo.save(
            UniversalAssessmentSession(
                sessionCode = sessionCode,
                student = student,
                assessmentType = req.assessmentType,
                branchCode = branchCode,
                targetSkillsJson = objectMapper.writeValueAsString(req.targetSkills ?: emptyList<String>()),
                totalQuestions = questions.size,
                completedQuestions = 0,
                overallScore = 0.0,
                status = SessionStatus.IN_PROGRESS,
                startedAt = Instant.now()
            )
        )

        val questionDtos = questions.map { q ->
            AssessmentQuestionDto(
                questionCode = q.questionCode,
                section = q.section,
                topic = q.topic,
                difficulty = q.difficulty.name,
                questionType = q.questionType.name,
                prompt = q.prompt,
                options = qBankService.parseOptions(q.optionsJson),
                timeLimitSeconds = q.timeLimitSeconds,
                scoreWeight = q.scoreWeight
            )
        }

        return AssessmentSessionDto(
            sessionCode = session.sessionCode,
            assessmentType = session.assessmentType.name,
            branchCode = session.branchCode,
            totalQuestions = questions.size,
            completedQuestions = 0,
            questions = questionDtos,
            status = session.status.name,
            startedAt = session.startedAt
        )
    }

    @Transactional
    fun submitAnswer(student: User, req: SubmitAnswerRequest): SubmitAnswerResponse {
        val session = sessionRepo.findBySessionCode(req.sessionCode)
            ?: throw NoSuchElementException("Assessment session ${req.sessionCode} not found")
        require(session.student?.id == student.id) { "Not authorized for this session" }

        val qItem = qBankRepo.findByQuestionCode(req.questionCode)
            ?: throw NoSuchElementException("Question ${req.questionCode} not found")

        val isCorrect = req.selectedAnswer.trim().equals(qItem.correctAnswer.trim(), ignoreCase = true)
        val scoreAwarded = if (isCorrect) qItem.scoreWeight.toDouble() else 0.0

        answerRepo.save(
            AssessmentAnswer(
                session = session,
                questionCode = req.questionCode,
                selectedAnswer = req.selectedAnswer,
                isCorrect = isCorrect,
                scoreAwarded = scoreAwarded,
                timeSpentSeconds = req.timeSpentSeconds
            )
        )

        // Record in Candidate Question History for non-repetition
        qBankService.recordQuestionAttempt(
            student = student,
            questionCode = req.questionCode,
            examType = session.assessmentType.name,
            wasCorrect = isCorrect,
            scoreAwarded = scoreAwarded.toInt()
        )

        session.completedQuestions += 1
        sessionRepo.save(session)

        return SubmitAnswerResponse(
            questionCode = req.questionCode,
            isCorrect = isCorrect,
            scoreAwarded = scoreAwarded,
            explanation = qItem.explanation,
            completedCount = session.completedQuestions,
            totalCount = session.totalQuestions
        )
    }

    @Transactional
    fun completeAssessment(student: User, sessionCode: String): AssessmentResultDto {
        val session = sessionRepo.findBySessionCode(sessionCode)
            ?: throw NoSuchElementException("Assessment session $sessionCode not found")
        require(session.student?.id == student.id) { "Not authorized for this session" }

        val answers = answerRepo.findBySession(session)
        val correctCount = answers.count { it.isCorrect }
        val total = answers.size.coerceAtLeast(1)
        val percentage = (correctCount.toDouble() / total) * 100.0

        // Calculate Section-wise Breakdown
        val sectionScores = mutableMapOf<String, Double>()
        val sectionCounts = mutableMapOf<String, Int>()
        val sectionCorrect = mutableMapOf<String, Int>()

        answers.forEach { ans ->
            val q = qBankRepo.findByQuestionCode(ans.questionCode)
            val sec = q?.section ?: "ENGINEERING_FUNDAMENTALS"
            sectionCounts[sec] = (sectionCounts[sec] ?: 0) + 1
            if (ans.isCorrect) {
                sectionCorrect[sec] = (sectionCorrect[sec] ?: 0) + 1
            }
        }

        sectionCounts.forEach { (sec, cnt) ->
            val c = sectionCorrect[sec] ?: 0
            sectionScores[sec] = ((c.toDouble() / cnt) * 100.0)
        }

        session.status = SessionStatus.COMPLETED
        session.overallScore = percentage
        session.sectionScoresJson = objectMapper.writeValueAsString(sectionScores)
        session.completedAt = Instant.now()
        sessionRepo.save(session)

        // Update Skill Mastery and Claims
        val targetSkills: List<String> = try {
            objectMapper.readValue(session.targetSkillsJson ?: "[]", object : TypeReference<List<String>>() {})
        } catch (_: Exception) { emptyList() }

        val skillImpacts = mutableListOf<Map<String, Any>>()

        val skillsToUpdate = if (targetSkills.isNotEmpty()) targetSkills
        else claimRepo.findByStudent(student).map { it.skill }.take(5).ifEmpty { listOf("Engineering Fundamentals", "Problem Solving") }

        skillsToUpdate.forEach { skillName ->
            updateSkillCompetency(student, skillName, percentage, session.assessmentType)
            skillImpacts.add(
                mapOf(
                    "skill" to skillName,
                    "demonstratedScore" to percentage,
                    "level" to when {
                        percentage >= 85 -> "Expert"
                        percentage >= 70 -> "Advanced"
                        percentage >= 50 -> "Intermediate"
                        else -> "Developing"
                    }
                )
            )
        }

        val performanceTier = when {
            percentage >= 85 -> "Expert-Level Demonstration"
            percentage >= 70 -> "Advanced Competency"
            percentage >= 50 -> "Intermediate Competency"
            else -> "Needs Additional Practice & Training"
        }

        val recommendations = when {
            percentage >= 85 -> listOf(
                "Demonstrated mastery. Recommended for advanced architecture capstone.",
                "Eligible for platform verification certificate.",
                "Ready for senior technical recruiter matching."
            )
            percentage >= 70 -> listOf(
                "Good technical competency demonstrated.",
                "Reinforce edge-case scenarios and code optimizations in learning tracks.",
                "Take practical mini-tasks to reach Expert level."
            )
            else -> listOf(
                "Fundamental concepts need reinforcement.",
                "Enrolled in customized foundation-to-intermediate learning modules.",
                "Review recommended engineering study roadmap before re-assessment."
            )
        }

        return AssessmentResultDto(
            sessionCode = sessionCode,
            assessmentType = session.assessmentType.name,
            totalQuestions = total,
            correctAnswers = correctCount,
            overallPercentage = percentage,
            sectionScores = sectionScores,
            skillImpacts = skillImpacts,
            performanceTier = performanceTier,
            recommendations = recommendations
        )
    }

    private fun updateSkillCompetency(
        student: User,
        skillName: String,
        assessedScore: Double,
        assessmentType: AssessmentType
    ) {
        val isRetest = assessmentType == AssessmentType.RETEST

        // 1. Update or Create SkillMasteryRecord
        var mastery = masteryRepo.findByStudentAndSkillIgnoreCase(student, skillName)
        if (mastery == null) {
            mastery = SkillMasteryRecord(
                student = student,
                skill = skillName,
                category = "Technical",
                knowledgeScore = assessedScore,
                practicalScore = assessedScore * 0.9,
                problemSolvingScore = assessedScore * 0.95,
                codingScore = assessedScore * 0.85,
                scenarioScore = assessedScore * 0.9,
                consistencyScore = 80.0,
                initialScore = assessedScore,
                currentScore = assessedScore,
                growthPercent = 0.0,
                masteryLevel = computeLevel(assessedScore),
                verificationStatus = if (assessedScore >= 70.0) ClaimVerificationStatus.VERIFIED else ClaimVerificationStatus.PARTIALLY_VERIFIED,
                evidenceCount = 1,
                lastAssessedAt = Instant.now()
            )
        } else {
            val prevScore = mastery.currentScore
            val newScore = if (isRetest) {
                // Re-test boosts score based on proven performance
                ((prevScore * 0.3) + (assessedScore * 0.7)).coerceAtLeast(assessedScore)
            } else {
                ((prevScore + assessedScore) / 2.0)
            }
            mastery.currentScore = newScore
            mastery.growthPercent = ((newScore - mastery.initialScore) / mastery.initialScore.coerceAtLeast(10.0)) * 100.0
            mastery.knowledgeScore = ((mastery.knowledgeScore + assessedScore) / 2.0)
            mastery.practicalScore = ((mastery.practicalScore + (assessedScore * 0.95)) / 2.0)
            mastery.problemSolvingScore = ((mastery.problemSolvingScore + (assessedScore * 0.9)) / 2.0)
            mastery.codingScore = ((mastery.codingScore + (assessedScore * 0.88)) / 2.0)
            mastery.consistencyScore = (mastery.consistencyScore + 5.0).coerceAtMost(98.0)
            mastery.masteryLevel = computeLevel(newScore)
            mastery.verificationStatus = when {
                newScore >= 75.0 -> ClaimVerificationStatus.VERIFIED
                newScore >= 50.0 -> ClaimVerificationStatus.PARTIALLY_VERIFIED
                else -> ClaimVerificationStatus.NEEDS_VERIFICATION
            }
            mastery.evidenceCount += 1
            mastery.lastAssessedAt = Instant.now()
        }
        masteryRepo.save(mastery)

        // 2. Update ResumeSkillClaim
        val claim = claimRepo.findByStudentAndSkillIgnoreCase(student, skillName)
        if (claim != null) {
            claim.initialScore = claim.initialScore ?: assessedScore
            claim.demonstratedScore = mastery.currentScore
            claim.demonstratedLevel = mastery.masteryLevel
            claim.verificationStatus = mastery.verificationStatus
            val expYears = claim.claimedExperienceYears
            claim.verificationNotes = when {
                mastery.currentScore >= 85.0 -> "Demonstrated at Expert level (${"%.1f".format(mastery.currentScore)}%). Verified against ${expYears} years claimed experience."
                mastery.currentScore >= 70.0 -> "Demonstrated at Advanced level (${"%.1f".format(mastery.currentScore)}%). Corroborates claimed technical background."
                mastery.currentScore >= 50.0 -> "Demonstrated at Intermediate level. Recommended for targeted full-skill learning tracks."
                else -> "Demonstrated at Developing level. Competency training enrolled."
            }
            claim.verifiedAt = Instant.now()
            claimRepo.save(claim)
        }

        // 3. Keep existing StudentSkill in sync
        var existingSkill = skillRepo.findByStudentAndSkillIgnoreCase(student, skillName)
        if (existingSkill != null) {
            existingSkill.level = mastery.currentScore.toInt()
            existingSkill.verified = mastery.currentScore >= 70
            existingSkill.confidenceScore = mastery.currentScore.toInt()
            existingSkill.trustLevel = if (mastery.currentScore >= 70) TrustLevel.ASSESSED else existingSkill.trustLevel
            skillRepo.save(existingSkill)
        }
    }

    private fun computeLevel(score: Double): String = when {
        score >= 85.0 -> "Expert"
        score >= 70.0 -> "Advanced"
        score >= 50.0 -> "Intermediate"
        score >= 30.0 -> "Developing"
        else -> "Beginner"
    }

    fun getStudentMasteryMatrix(student: User): SkillMasteryMatrixDto {
        val records = masteryRepo.findByStudentOrderByCurrentScoreDesc(student)
        val radarPoints = records.map {
            SkillRadarPointDto(
                skill = it.skill,
                beforeScore = it.initialScore,
                afterScore = it.currentScore,
                targetScore = 90.0
            )
        }

        val avgScore = if (records.isNotEmpty()) records.map { it.currentScore }.average() else 0.0
        val avgGrowth = if (records.isNotEmpty()) records.map { it.growthPercent }.average() else 0.0

        return SkillMasteryMatrixDto(
            candidateName = student.name,
            branch = student.department ?: "CSE",
            totalSkillsTracked = records.size,
            verifiedExpertCount = records.count { it.masteryLevel == "Expert" },
            verifiedAdvancedCount = records.count { it.masteryLevel == "Advanced" },
            overallCompetencyAverage = avgScore,
            averageGrowth = avgGrowth,
            skills = records.map { SkillMasteryItemDto.from(it) },
            radarPoints = radarPoints
        )
    }
}
