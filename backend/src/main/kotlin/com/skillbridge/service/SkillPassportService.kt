package com.skillbridge.service

import com.fasterxml.jackson.core.type.TypeReference
import com.fasterxml.jackson.databind.ObjectMapper
import com.skillbridge.model.*
import com.skillbridge.repository.*
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.security.MessageDigest
import java.time.Instant
import java.util.UUID

@Service
class SkillPassportService(
    private val passportRepo: DigitalSkillPassportRepository,
    private val masteryRepo: SkillMasteryRecordRepository,
    private val claimRepo: ResumeSkillClaimRepository,
    private val resumeRepo: ResumeRepository,
    private val branchRepo: EngineeringBranchRepository,
    private val assessmentSessionRepo: UniversalAssessmentSessionRepository,
    private val objectMapper: ObjectMapper
) {

    // ─── Career Profiles Across ALL Engineering Branches ─────────────────────

    private val crossBranchCareers = listOf(
        // Computing & AI
        UniversalCareerMatchDto(
            roleTitle = "Cloud Infrastructure & Distributed Systems Engineer",
            domain = "Cloud & Systems",
            recommendedBranch = "CSE",
            matchPercentage = 0.0,
            requiredSkills = listOf("Python", "Java", "Docker", "AWS", "SQL", "Linux"),
            verifiedMatchedSkills = emptyList(),
            developmentGaps = emptyList(),
            medianSalaryRange = "₹12 - 24 LPA",
            marketDemandIndex = "High (94%)"
        ),
        UniversalCareerMatchDto(
            roleTitle = "Machine Learning & AI Systems Engineer",
            domain = "Artificial Intelligence",
            recommendedBranch = "AIML",
            matchPercentage = 0.0,
            requiredSkills = listOf("Python", "Machine Learning", "Deep Learning", "TensorFlow", "SQL"),
            verifiedMatchedSkills = emptyList(),
            developmentGaps = emptyList(),
            medianSalaryRange = "₹14 - 28 LPA",
            marketDemandIndex = "Very High (98%)"
        ),
        UniversalCareerMatchDto(
            roleTitle = "Data Analytics & Intelligence Specialist",
            domain = "Data Science",
            recommendedBranch = "AIDS",
            matchPercentage = 0.0,
            requiredSkills = listOf("SQL", "Python", "Data Analytics", "Pandas", "Problem Solving"),
            verifiedMatchedSkills = emptyList(),
            developmentGaps = emptyList(),
            medianSalaryRange = "₹10 - 20 LPA",
            marketDemandIndex = "High (91%)"
        ),

        // Circuits & Electronics
        UniversalCareerMatchDto(
            roleTitle = "Embedded Firmware & IoT Systems Engineer",
            domain = "Embedded & IoT",
            recommendedBranch = "ECE",
            matchPercentage = 0.0,
            requiredSkills = listOf("C", "C++", "Embedded Systems", "Microcontrollers", "Digital Electronics"),
            verifiedMatchedSkills = emptyList(),
            developmentGaps = emptyList(),
            medianSalaryRange = "₹9 - 18 LPA",
            marketDemandIndex = "High (89%)"
        ),
        UniversalCareerMatchDto(
            roleTitle = "VLSI Physical Design & Verification Engineer",
            domain = "Semiconductor & VLSI",
            recommendedBranch = "ECE",
            matchPercentage = 0.0,
            requiredSkills = listOf("VLSI Design", "Digital Electronics", "Verilog", "C++", "Problem Solving"),
            verifiedMatchedSkills = emptyList(),
            developmentGaps = emptyList(),
            medianSalaryRange = "₹14 - 30 LPA",
            marketDemandIndex = "Very High (96%)"
        ),
        UniversalCareerMatchDto(
            roleTitle = "Power Electronics & EV Powertrain Specialist",
            domain = "Clean Energy & Mobility",
            recommendedBranch = "EEE",
            matchPercentage = 0.0,
            requiredSkills = listOf("Power Electronics", "Power Systems", "Control Systems", "MATLAB", "Electrical Machines"),
            verifiedMatchedSkills = emptyList(),
            developmentGaps = emptyList(),
            medianSalaryRange = "₹10 - 22 LPA",
            marketDemandIndex = "Very High (93%)"
        ),

        // Core Engineering
        UniversalCareerMatchDto(
            roleTitle = "Thermal Systems & CFD Simulation Specialist",
            domain = "Thermal & Fluids",
            recommendedBranch = "MECH",
            matchPercentage = 0.0,
            requiredSkills = listOf("Thermodynamics", "Fluid Mechanics", "ANSYS", "SolidWorks", "MATLAB"),
            verifiedMatchedSkills = emptyList(),
            developmentGaps = emptyList(),
            medianSalaryRange = "₹8 - 18 LPA",
            marketDemandIndex = "Steady (85%)"
        ),
        UniversalCareerMatchDto(
            roleTitle = "Robotics & Mechatronics Automation Engineer",
            domain = "Robotics & Automation",
            recommendedBranch = "MECHTRON",
            matchPercentage = 0.0,
            requiredSkills = listOf("Robotics", "PLC", "Python", "CAD/CAM", "Control Systems"),
            verifiedMatchedSkills = emptyList(),
            developmentGaps = emptyList(),
            medianSalaryRange = "₹10 - 22 LPA",
            marketDemandIndex = "High (92%)"
        ),
        UniversalCareerMatchDto(
            roleTitle = "Smart Infrastructure & Structural BIM Engineer",
            domain = "Infrastructure & BIM",
            recommendedBranch = "CIVIL",
            matchPercentage = 0.0,
            requiredSkills = listOf("Structural Engineering", "AutoCAD", "Revit", "Concrete Technology", "Problem Solving"),
            verifiedMatchedSkills = emptyList(),
            developmentGaps = emptyList(),
            medianSalaryRange = "₹8 - 16 LPA",
            marketDemandIndex = "Growing (84%)"
        ),

        // Process, Bio & Aero
        UniversalCareerMatchDto(
            roleTitle = "Process Modeling & Chemical Synthesis Engineer",
            domain = "Process Engineering",
            recommendedBranch = "CHEM",
            matchPercentage = 0.0,
            requiredSkills = listOf("Chemical Reaction Engineering", "Mass Transfer", "Thermodynamics", "MATLAB", "Safety Awareness"),
            verifiedMatchedSkills = emptyList(),
            developmentGaps = emptyList(),
            medianSalaryRange = "₹9 - 19 LPA",
            marketDemandIndex = "Steady (82%)"
        ),
        UniversalCareerMatchDto(
            roleTitle = "Bioprocess Development & Biopharma Specialist",
            domain = "Biotechnology",
            recommendedBranch = "BIOTECH",
            matchPercentage = 0.0,
            requiredSkills = listOf("Bioprocess Engineering", "Bioinformatics", "Python", "Data Analytics"),
            verifiedMatchedSkills = emptyList(),
            developmentGaps = emptyList(),
            medianSalaryRange = "₹8 - 17 LPA",
            marketDemandIndex = "Steady (83%)"
        ),
        UniversalCareerMatchDto(
            roleTitle = "Aerospace Flight Dynamics & Propulsion Engineer",
            domain = "Aerospace",
            recommendedBranch = "AERO",
            matchPercentage = 0.0,
            requiredSkills = listOf("Aerodynamics", "Propulsion Systems", "MATLAB", "Fluid Mechanics", "ANSYS"),
            verifiedMatchedSkills = emptyList(),
            developmentGaps = emptyList(),
            medianSalaryRange = "₹11 - 25 LPA",
            marketDemandIndex = "High (88%)"
        )
    )

    fun calculateCareerMatches(student: User): List<UniversalCareerMatchDto> {
        val masteryRecords = masteryRepo.findByStudent(student)
        val verifiedSkills = masteryRecords.filter { it.currentScore >= 60.0 }.map { it.skill.lowercase() }
        val allSkills = masteryRecords.map { it.skill.lowercase() }

        return crossBranchCareers.map { career ->
            val required = career.requiredSkills
            val matched = required.filter { req ->
                allSkills.any { s -> s.contains(req.lowercase()) || req.lowercase().contains(s) }
            }
            val gaps = required.filter { req ->
                !allSkills.any { s -> s.contains(req.lowercase()) || req.lowercase().contains(s) }
            }

            // Weighted match percentage based on demonstrated scores
            val coverage = if (required.isNotEmpty()) (matched.size.toDouble() / required.size) * 80.0 else 0.0
            val verifiedBonus = if (required.isNotEmpty()) {
                val verifiedCount = required.count { req ->
                    verifiedSkills.any { s -> s.contains(req.lowercase()) || req.lowercase().contains(s) }
                }
                (verifiedCount.toDouble() / required.size) * 20.0
            } else 0.0

            val totalMatch = (coverage + verifiedBonus).coerceIn(35.0, 98.0)

            career.copy(
                matchPercentage = Math.round(totalMatch * 10.0) / 10.0,
                verifiedMatchedSkills = matched,
                developmentGaps = gaps
            )
        }.sortedByDescending { it.matchPercentage }
    }

    @Transactional
    fun getOrCreateSkillPassport(student: User): DigitalSkillPassportDto {
        val existing = passportRepo.findByStudent(student)
        val branchCode = student.department ?: "CSE"
        val branchEntity = branchRepo.findByCodeIgnoreCase(branchCode)
        val branchName = branchEntity?.name ?: "Engineering"

        val claims = claimRepo.findByStudent(student)
        val masteryRecords = masteryRepo.findByStudentOrderByCurrentScoreDesc(student)
        val careerMatches = calculateCareerMatches(student)

        val avgScore = if (masteryRecords.isNotEmpty()) masteryRecords.map { it.currentScore }.average() else 65.0
        val tier = when {
            avgScore >= 85.0 -> "Expert Competency Tier"
            avgScore >= 70.0 -> "Advanced Competency Tier"
            avgScore >= 50.0 -> "Intermediate Competency Tier"
            else -> "Developing Foundation"
        }

        val radarPoints = masteryRecords.map {
            SkillRadarPointDto(
                skill = it.skill,
                beforeScore = it.initialScore,
                afterScore = it.currentScore,
                targetScore = 90.0
            )
        }

        val passport = if (existing == null) {
            val reportId = "SB-2026-ENG-${(10000 + (student.id ?: 1L) * 317) % 90000 + 10000}"
            val securityInput = "$reportId:${student.email}:$avgScore:${Instant.now()}"
            val secHash = MessageDigest.getInstance("SHA-256")
                .digest(securityInput.toByteArray())
                .take(16).joinToString("") { "%02x".format(it) }

            passportRepo.save(
                DigitalSkillPassport(
                    reportId = reportId,
                    student = student,
                    candidateName = student.name,
                    branchName = branchName,
                    college = student.organization ?: "Engineering Faculty",
                    overallReadinessScore = Math.round(avgScore * 10.0) / 10.0,
                    competencyTier = tier,
                    verifiedSkillsJson = objectMapper.writeValueAsString(masteryRecords.map { it.skill }),
                    masteryMatrixJson = objectMapper.writeValueAsString(masteryRecords.map { SkillMasteryItemDto.from(it) }),
                    careerMatchesJson = objectMapper.writeValueAsString(careerMatches.take(5)),
                    securityHash = secHash,
                    verificationDate = Instant.now(),
                    isPublic = true
                )
            )
        } else {
            existing.overallReadinessScore = Math.round(avgScore * 10.0) / 10.0
            existing.competencyTier = tier
            existing.verifiedSkillsJson = objectMapper.writeValueAsString(masteryRecords.map { it.skill })
            existing.masteryMatrixJson = objectMapper.writeValueAsString(masteryRecords.map { SkillMasteryItemDto.from(it) })
            existing.careerMatchesJson = objectMapper.writeValueAsString(careerMatches.take(5))
            passportRepo.save(existing)
        }

        return DigitalSkillPassportDto(
            reportId = passport.reportId,
            candidateName = student.name,
            candidateEmail = student.email,
            branchCode = branchCode,
            branchName = branchName,
            college = passport.college,
            overallReadinessScore = passport.overallReadinessScore,
            competencyTier = passport.competencyTier,
            verificationDate = passport.verificationDate,
            securityHash = passport.securityHash,
            verifiedClaims = claims.map { ResumeSkillClaimDto.from(it) },
            masteryMatrix = masteryRecords.map { SkillMasteryItemDto.from(it) },
            radarPoints = radarPoints,
            topCareerMatches = careerMatches.take(5)
        )
    }

    fun getPassportByReportId(reportId: String): DigitalSkillPassportDto? {
        val passport = passportRepo.findByReportId(reportId) ?: return null
        val student = passport.student ?: return null
        return getOrCreateSkillPassport(student)
    }
}
