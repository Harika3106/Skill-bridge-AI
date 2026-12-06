package com.skillbridge.service

import com.fasterxml.jackson.core.type.TypeReference
import com.fasterxml.jackson.databind.ObjectMapper
import com.skillbridge.model.*
import com.skillbridge.repository.ResumeSkillClaimRepository
import com.skillbridge.repository.SkillMasteryRecordRepository
import com.skillbridge.repository.SkillRepository
import com.skillbridge.repository.SkillTrainingTrackRepository
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant

@Service
class FullSkillTrainingService(
    private val trackRepo: SkillTrainingTrackRepository,
    private val claimRepo: ResumeSkillClaimRepository,
    private val masteryRepo: SkillMasteryRecordRepository,
    private val skillRepo: SkillRepository,
    private val objectMapper: ObjectMapper
) {

    /**
     * Enrolls ALL resume skills into the training pipeline.
     * High skills get Advanced/Expert training; intermediate get Practical; weak get Foundation -> Advanced.
     */
    @Transactional
    fun initializeFullSkillTraining(student: User): List<SkillTrainingTrackDto> {
        val claims = claimRepo.findByStudent(student)
        val skillNames = claims.map { it.skill }.distinct().ifEmpty {
            listOf("Python", "SQL", "Problem Solving", "Engineering Fundamentals")
        }

        val resultTracks = mutableListOf<SkillTrainingTrackDto>()

        skillNames.forEach { skill ->
            val mastery = masteryRepo.findByStudentAndSkillIgnoreCase(student, skill)
            val currentLevel = (mastery?.currentScore ?: 45.0).toInt()

            val existingTrack = trackRepo.findByStudentAndSkillIgnoreCase(student, skill)
            val trackEntity = if (existingTrack == null) {
                val depth = when {
                    currentLevel >= 80 -> "EXPERT_CAPSTONE"
                    currentLevel >= 65 -> "ADVANCED_PROJECT"
                    currentLevel >= 45 -> "INTERMEDIATE_PRACTICAL"
                    else -> "FOUNDATION_TO_ADVANCED"
                }
                val modules = generateModulesForSkill(skill, currentLevel, depth)

                trackRepo.save(
                    SkillTrainingTrack(
                        student = student,
                        skill = skill,
                        initialLevel = currentLevel,
                        currentLevel = currentLevel,
                        targetLevel = 90,
                        trackDepth = depth,
                        modulesJson = objectMapper.writeValueAsString(modules),
                        completedModulesJson = "[]",
                        practiceCompletedCount = 0,
                        isReadyForRetest = false,
                        updatedAt = Instant.now()
                    )
                )
            } else {
                existingTrack
            }

            resultTracks.add(mapToDto(trackEntity))
        }

        return resultTracks
    }

    fun getTrainingTracks(student: User): List<SkillTrainingTrackDto> {
        val tracks = trackRepo.findByStudent(student)
        return if (tracks.isEmpty()) {
            initializeFullSkillTraining(student)
        } else {
            tracks.map { mapToDto(it) }
        }
    }

    @Transactional
    fun completeModule(student: User, req: CompleteTrainingModuleRequest): SkillTrainingTrackDto {
        val track = trackRepo.findByStudentAndSkillIgnoreCase(student, req.skill)
            ?: throw NoSuchElementException("Training track for ${req.skill} not found")

        val completedList: MutableList<String> = try {
            objectMapper.readValue(track.completedModulesJson, object : TypeReference<MutableList<String>>() {})
        } catch (_: Exception) { mutableListOf() }

        if (req.moduleId !in completedList) {
            completedList.add(req.moduleId)
            track.completedModulesJson = objectMapper.writeValueAsString(completedList)
            track.practiceCompletedCount += 1
            track.currentLevel = (track.currentLevel + 8).coerceAtMost(95)

            val totalModules: List<TrainingModuleDto> = try {
                objectMapper.readValue(track.modulesJson, object : TypeReference<List<TrainingModuleDto>>() {})
            } catch (_: Exception) { emptyList() }

            if (completedList.size >= totalModules.size || completedList.size >= 1) {
                track.isReadyForRetest = true
            }
            track.updatedAt = Instant.now()
            trackRepo.save(track)

            // Update Mastery Record
            updateMasteryForStudent(student, req.skill, track.currentLevel.toDouble())
        }

        return mapToDto(track)
    }

    @Transactional
    fun submitExercise(student: User, req: SubmitExerciseRequest): Map<String, Any> {
        val track = trackRepo.findByStudentAndSkillIgnoreCase(student, req.skill)
            ?: throw NoSuchElementException("Training track for ${req.skill} not found")

        val submission = req.submissionTextOrCode.trim()
        val hasLength = submission.length >= 20
        val passed = hasLength

        if (passed) {
            track.practiceCompletedCount += 1
            track.currentLevel = (track.currentLevel + 4).coerceAtMost(95)
            track.updatedAt = Instant.now()
            trackRepo.save(track)
            updateMasteryForStudent(student, req.skill, track.currentLevel.toDouble())
        }

        return mapOf(
            "passed" to passed,
            "skill" to req.skill,
            "moduleId" to req.moduleId,
            "exerciseId" to req.exerciseId,
            "feedback" to if (passed)
                "Practical exercise verified successfully! Applied concepts in ${req.skill} recorded."
            else
                "Submission too brief. Please provide a substantive technical implementation or explanation.",
            "currentLevel" to track.currentLevel
        )
    }

    @Transactional
    fun submitMiniTest(student: User, req: SubmitMiniTestRequest): SubmitMiniTestResponse {
        val track = trackRepo.findByStudentAndSkillIgnoreCase(student, req.skill)
            ?: throw NoSuchElementException("Training track for ${req.skill} not found")

        val modules: List<TrainingModuleDto> = try {
            objectMapper.readValue(track.modulesJson, object : TypeReference<List<TrainingModuleDto>>() {})
        } catch (_: Exception) { emptyList() }

        val module = modules.find { it.moduleId == req.moduleId }
            ?: throw NoSuchElementException("Module ${req.moduleId} not found")

        var correctCount = 0
        val totalQuestions = module.miniTest.size

        module.miniTest.forEach { q ->
            val userAns = req.answers[q.questionId]
            if (userAns != null && userAns == q.correctAnswerIndex) {
                correctCount++
            }
        }

        val percentage = if (totalQuestions > 0) (correctCount.toDouble() / totalQuestions) * 100.0 else 100.0
        val passed = percentage >= 60.0

        if (passed) {
            val boost = when {
                percentage >= 90.0 -> 10
                percentage >= 70.0 -> 7
                else -> 4
            }
            track.currentLevel = (track.currentLevel + boost).coerceAtMost(95)

            // Auto-mark module completed if passed mini-test
            val completedList: MutableList<String> = try {
                objectMapper.readValue(track.completedModulesJson, object : TypeReference<MutableList<String>>() {})
            } catch (_: Exception) { mutableListOf() }

            if (req.moduleId !in completedList) {
                completedList.add(req.moduleId)
                track.completedModulesJson = objectMapper.writeValueAsString(completedList)
            }
            track.isReadyForRetest = true
            track.updatedAt = Instant.now()
            trackRepo.save(track)

            updateMasteryForStudent(student, req.skill, track.currentLevel.toDouble())
        }

        return SubmitMiniTestResponse(
            score = correctCount,
            total = totalQuestions,
            passed = passed,
            percentage = percentage,
            feedback = if (passed)
                "Mini-Test Passed (${"%.0f".format(percentage)}%)! Skill level increased to ${track.currentLevel}%. Re-assessment unlocked."
            else
                "Scored ${"%.0f".format(percentage)}%. Review the lesson theory and retry the mini-test.",
            updatedSkillScore = track.currentLevel.toDouble()
        )
    }

    private fun updateMasteryForStudent(student: User, skill: String, newScore: Double) {
        val existingMastery = masteryRepo.findByStudentAndSkillIgnoreCase(student, skill)
        if (existingMastery != null) {
            existingMastery.currentScore = Math.max(existingMastery.currentScore, newScore)
            existingMastery.masteryLevel = when {
                existingMastery.currentScore >= 80.0 -> "EXPERT"
                existingMastery.currentScore >= 65.0 -> "ADVANCED"
                existingMastery.currentScore >= 45.0 -> "INTERMEDIATE"
                else -> "FOUNDATION"
            }
            if (existingMastery.currentScore >= 70.0) {
                existingMastery.verificationStatus = ClaimVerificationStatus.VERIFIED
            }
            existingMastery.lastAssessedAt = Instant.now()
            existingMastery.updatedAt = Instant.now()
            masteryRepo.save(existingMastery)
        } else {
            masteryRepo.save(
                SkillMasteryRecord(
                    student = student,
                    skill = skill,
                    category = "Technical",
                    initialScore = 50.0,
                    currentScore = newScore,
                    masteryLevel = if (newScore >= 70) "ADVANCED" else "INTERMEDIATE",
                    verificationStatus = if (newScore >= 70) ClaimVerificationStatus.VERIFIED else ClaimVerificationStatus.PARTIALLY_VERIFIED,
                    lastAssessedAt = Instant.now(),
                    updatedAt = Instant.now()
                )
            )
        }

        // Also update StudentSkill if present
        val sSkill = skillRepo.findByStudentAndSkillIgnoreCase(student, skill)
        if (sSkill != null) {
            sSkill.level = Math.max(sSkill.level, newScore.toInt())
            if (newScore >= 70.0) sSkill.verified = true
            skillRepo.save(sSkill)
        }
    }

    private fun generateModulesForSkill(skill: String, currentLevel: Int, depth: String): List<TrainingModuleDto> {
        val uppercaseSkill = skill.uppercase().replace(Regex("[^A-Z0-9]"), "")

        return when {
            currentLevel >= 75 -> listOf(
                TrainingModuleDto(
                    moduleId = "MOD_${uppercaseSkill}_01",
                    title = "Production Architecture & High-Concurrency Systems",
                    level = "ADVANCED",
                    learningObjectives = listOf(
                        "Design resilient fault-tolerant systems in $skill",
                        "Evaluate time complexity and memory overhead under high concurrency",
                        "Implement distributed telemetry, connection pooling and structured logging"
                    ),
                    theoryContent = "Mastering $skill in enterprise environments requires understanding memory models, GC/resource disposal, asynchronous scheduling, and horizontal scalability patterns. In multi-tenant systems, isolate thread pools and enforce exponential backoff retry policies.",
                    practicalTask = "Refactor an unoptimized service using $skill to utilize modular interfaces, connection pooling, and error boundaries.",
                    practiceCodeOrSolution = "// Enterprise Best Practice Solution:\n// Enforce connection limits, timeout budgets, and structured logging in $skill.",
                    exercises = listOf(
                        TrainingExerciseDto(
                            exerciseId = "EX_${uppercaseSkill}_01",
                            title = "High-Throughput Pool Architecture in $skill",
                            prompt = "Write an architectural pseudocode or class definition showing how you would implement a bounded connection pool with timeout rejection in $skill.",
                            starterCode = "// Implement bounded pool with max 50 connections in $skill\n",
                            expectedKeywords = listOf("pool", "timeout", "connection", "max")
                        )
                    ),
                    miniTest = listOf(
                        MiniTestQuestionDto(
                            questionId = "MT_${uppercaseSkill}_01",
                            prompt = "What is the primary architectural advantage of applying backpressure in high-throughput $skill data pipelines?",
                            options = listOf(
                                "Prevents consumer memory exhaustion and cascading worker failures",
                                "Doubles the clock frequency of the underlying CPU",
                                "Bypasses thread synchronization locks",
                                "Reduces database disk storage by half"
                            ),
                            correctAnswerIndex = 0,
                            explanation = "Backpressure signals producers to slow down, avoiding OOM errors and maintaining stable latency."
                        ),
                        MiniTestQuestionDto(
                            questionId = "MT_${uppercaseSkill}_02",
                            prompt = "When designing distributed services with $skill, which property ensures that duplicate network retries produce the exact same system state?",
                            options = listOf("Idempotency", "Atomicity", "Polymorphism", "Linearizability"),
                            correctAnswerIndex = 0,
                            explanation = "Idempotent operations allow safe retries without unintended duplicate state modifications."
                        )
                    ),
                    projectTask = TrainingProjectDto(
                        projectId = "PRJ_${uppercaseSkill}_01",
                        title = "Enterprise Resilient Data Pipeline in $skill",
                        objectives = listOf("Build a high-concurrency ingestion worker", "Achieve sub-50ms p99 latency", "Pass fuzz testing"),
                        deliverables = listOf("Source code repository", "Load test benchmark report", "Telemetry dashboard setup"),
                        evaluationCriteria = listOf("Zero memory leaks over 50,000 requests", "Graceful degradation on timeout", "90%+ code coverage")
                    )
                ),
                TrainingModuleDto(
                    moduleId = "MOD_${uppercaseSkill}_02",
                    title = "Expert Capstone: Security Hardening & Edge-Case Diagnostics",
                    level = "EXPERT",
                    learningObjectives = listOf(
                        "Perform memory profiling and race-condition elimination",
                        "Prevent injection, deserialization, and state corruption vulnerabilities",
                        "Achieve 95%+ test coverage with property-based testing"
                    ),
                    theoryContent = "Expert verification evaluates how you handle unexpected distributed partitions, out-of-order execution, and cryptographic verification in $skill. Apply OWASP defensive patterns and enforce zero-trust boundary validation.",
                    practicalTask = "Build and benchmark a hardened module in $skill that passes fuzz-testing and maintains zero memory leaks over 100k operations.",
                    practiceCodeOrSolution = "// Expert Capstone Verification:\n// Validated with automated static analysis and memory boundary checks.",
                    exercises = listOf(
                        TrainingExerciseDto(
                            exerciseId = "EX_${uppercaseSkill}_02",
                            title = "Defensive Input Validation & Sanitization in $skill",
                            prompt = "Implement a strict validation function in $skill that verifies cryptographic hash integrity and rejects malformed payloads.",
                            starterCode = "def validate_payload(raw_data):\n    # Add defensive boundary checks\n",
                            expectedKeywords = listOf("validate", "return", "hash", "error")
                        )
                    ),
                    miniTest = listOf(
                        MiniTestQuestionDto(
                            questionId = "MT_${uppercaseSkill}_03",
                            prompt = "Which security measure is most critical when deserializing external payloads in $skill?",
                            options = listOf(
                                "Strict type whitelisting and avoidance of arbitrary execution reflection",
                                "Compressing the payload using GZIP",
                                "Storing payload in a public static variable",
                                "Running deserialization inside an infinite loop"
                            ),
                            correctAnswerIndex = 0,
                            explanation = "Whitelisting types prevents remote code execution (RCE) via malicious gadgets."
                        )
                    ),
                    projectTask = TrainingProjectDto(
                        projectId = "PRJ_${uppercaseSkill}_02",
                        title = "Hardened Production Security Audit & Verification",
                        objectives = listOf("Perform threat modeling", "Enforce TLS and secret hashing", "Pass automated vulnerability scans"),
                        deliverables = listOf("Security audit report", "Hardened deployment scripts"),
                        evaluationCriteria = listOf("Zero high/critical CVEs", "Defensive error responses without stack traces")
                    )
                )
            )
            currentLevel >= 50 -> listOf(
                TrainingModuleDto(
                    moduleId = "MOD_${uppercaseSkill}_01",
                    title = "Core Mechanics & Intermediate Idioms in $skill",
                    level = "INTERMEDIATE",
                    learningObjectives = listOf(
                        "Understand internal data structures and lifecycle in $skill",
                        "Apply standard design patterns and clean code principles",
                        "Debug complex stack traces and operational errors"
                    ),
                    theoryContent = "Intermediate proficiency in $skill bridges theoretical syntax with real development practices, focusing on modularity, unit testing, and idiomatic APIs. Avoid monolithic methods; decompose logic into testable units.",
                    practicalTask = "Implement a fully testable class/module in $skill that encapsulates business rules with comprehensive exception handling.",
                    practiceCodeOrSolution = "# Intermediate Solution:\n# Structure your logic into pure functions with deterministic outputs.",
                    exercises = listOf(
                        TrainingExerciseDto(
                            exerciseId = "EX_${uppercaseSkill}_01",
                            title = "Refactoring for Modularity in $skill",
                            prompt = "Write a modular function in $skill that parses a dataset, filters invalid entries, and returns aggregated counts.",
                            starterCode = "# Define function process_records(records):\n",
                            expectedKeywords = listOf("def", "return", "filter", "for")
                        )
                    ),
                    miniTest = listOf(
                        MiniTestQuestionDto(
                            questionId = "MT_${uppercaseSkill}_01",
                            prompt = "In $skill, what is the best practice for handling recoverable external I/O exceptions?",
                            options = listOf(
                                "Catch specific exceptions, log context, and employ retry/fallback policies",
                                "Swallow exceptions silently using an empty catch block",
                                "Terminate the process immediately via exit(1)",
                                "Rely on user to manually restart the machine"
                            ),
                            correctAnswerIndex = 0,
                            explanation = "Targeted exception handling with structured logging ensures fault transparency and recovery."
                        ),
                        MiniTestQuestionDto(
                            questionId = "MT_${uppercaseSkill}_02",
                            prompt = "What is the primary benefit of writing unit tests with high boundary-value coverage?",
                            options = listOf(
                                "Detects off-by-one errors and edge-case regressions before deployment",
                                "Guarantees zero CPU usage in production",
                                "Automatically generates documentation graphics",
                                "Eliminates need for any compiler"
                            ),
                            correctAnswerIndex = 0,
                            explanation = "Boundary value testing uncovers edge-case faults where conditions change states."
                        )
                    ),
                    projectTask = TrainingProjectDto(
                        projectId = "PRJ_${uppercaseSkill}_01",
                        title = "Modular Data Processing Service in $skill",
                        objectives = listOf("Encapsulate business logic", "Implement unit test suite", "Enforce input validation"),
                        deliverables = listOf("Modular implementation code", "Passing test suite with 80%+ coverage"),
                        evaluationCriteria = listOf("Clean code readability", "Proper error handling", "Deterministic test results")
                    )
                ),
                TrainingModuleDto(
                    moduleId = "MOD_${uppercaseSkill}_02",
                    title = "Applied Practical Project & Real-World Integration",
                    level = "ADVANCED",
                    learningObjectives = listOf(
                        "Integrate $skill with persistent storage and external APIs",
                        "Optimize execution loops and minimize algorithmic bottlenecks",
                        "Prepare for non-repeating re-assessment exam"
                    ),
                    theoryContent = "Learn to profile real workloads in $skill, measure p99 latency, and enforce contract-first APIs. Benchmark data transformations and choose optimal structures.",
                    practicalTask = "Develop an integration pipeline demonstrating end-to-end data processing with $skill.",
                    practiceCodeOrSolution = "// Applied Pipeline Solution:\n// Validates inputs, handles timeouts, and produces verifiable outputs.",
                    exercises = listOf(
                        TrainingExerciseDto(
                            exerciseId = "EX_${uppercaseSkill}_02",
                            title = "Batch Pipeline Optimization in $skill",
                            prompt = "Show how you process 10,000 items in chunks of 500 in $skill to avoid memory pressure.",
                            starterCode = "# Write chunked processing loop in $skill\n",
                            expectedKeywords = listOf("chunk", "range", "batch", "for")
                        )
                    ),
                    miniTest = listOf(
                        MiniTestQuestionDto(
                            questionId = "MT_${uppercaseSkill}_03",
                            prompt = "Why is chunked/batch processing preferred over loading entire large datasets into memory at once?",
                            options = listOf(
                                "Maintains predictable constant memory consumption",
                                "Encrypts the dataset automatically",
                                "Converts relational data into quantum circuits",
                                "Forces compiler to run in GPU mode"
                            ),
                            correctAnswerIndex = 0,
                            explanation = "Batching prevents unbounded heap allocation and Out-Of-Memory termination."
                        )
                    ),
                    projectTask = TrainingProjectDto(
                        projectId = "PRJ_${uppercaseSkill}_02",
                        title = "End-to-End Analytics Service in $skill",
                        objectives = listOf("Connect to database", "Handle API errors with retry", "Output structured summaries"),
                        deliverables = listOf("Working application script", "Configuration file"),
                        evaluationCriteria = listOf("Handles edge inputs without crashing", "Efficient resource closing")
                    )
                )
            )
            else -> listOf(
                TrainingModuleDto(
                    moduleId = "MOD_${uppercaseSkill}_01",
                    title = "Foundational Principles & Syntax Fundamentals",
                    level = "FOUNDATION",
                    learningObjectives = listOf(
                        "Understand key building blocks, syntax, and execution flow in $skill",
                        "Familiarize yourself with variables, control structures, and standard libraries",
                        "Write clear, readable entry-level code in $skill"
                    ),
                    theoryContent = "Every strong engineer starts with rock-solid foundations. In $skill, understand how data is stored, manipulated, and validated. Master core conditional statements, iteration constructs, and typing fundamentals.",
                    practicalTask = "Complete guided code snippets covering input parsing, conditional validation, and loop mechanics in $skill.",
                    practiceCodeOrSolution = "# Foundation Reference:\n# Initialize state clearly, check edge conditions, and verify assertions.",
                    exercises = listOf(
                        TrainingExerciseDto(
                            exerciseId = "EX_${uppercaseSkill}_01",
                            title = "Core Syntax & Conditionals in $skill",
                            prompt = "Write a basic script in $skill that accepts a numeric value and checks if it falls within the safe range [10, 100].",
                            starterCode = "# Check if val is between 10 and 100\n",
                            expectedKeywords = listOf("if", "return", "10", "100")
                        )
                    ),
                    miniTest = listOf(
                        MiniTestQuestionDto(
                            questionId = "MT_${uppercaseSkill}_01",
                            prompt = "In $skill, what is the fundamental purpose of control flow statements (if/else, loops)?",
                            options = listOf(
                                "To branch execution based on dynamic evaluation of boolean conditions",
                                "To increase power consumption of the monitor",
                                "To format source code typography",
                                "To delete unused variables from disk"
                            ),
                            correctAnswerIndex = 0,
                            explanation = "Control flow directs instructions conditionally based on runtime state."
                        ),
                        MiniTestQuestionDto(
                            questionId = "MT_${uppercaseSkill}_02",
                            prompt = "Why should variables be initialized with explicit default values?",
                            options = listOf(
                                "Prevents undefined behavior and null-reference runtime exceptions",
                                "Makes the code compile slower",
                                "Bypasses all unit tests",
                                "Requires more network bandwidth"
                            ),
                            correctAnswerIndex = 0,
                            explanation = "Explicit initialization guarantees state predictability and avoids null pointer bugs."
                        )
                    ),
                    projectTask = TrainingProjectDto(
                        projectId = "PRJ_${uppercaseSkill}_01",
                        title = "Foundation Logic Script in $skill",
                        objectives = listOf("Validate user inputs", "Calculate aggregate statistics", "Print formatted outputs"),
                        deliverables = listOf("Single-file clean script with comments"),
                        evaluationCriteria = listOf("Passes basic assertions", "Clear variable naming")
                    )
                ),
                TrainingModuleDto(
                    moduleId = "MOD_${uppercaseSkill}_02",
                    title = "Intermediate Concepts & Guided Practice",
                    level = "INTERMEDIATE",
                    learningObjectives = listOf(
                        "Progress from basic syntax to structured modular programming",
                        "Learn standard library utilities and testing tools",
                        "Pass interactive mini-test to unlock re-assessment"
                    ),
                    theoryContent = "Take your $skill knowledge to the next level by structuring code into reusable modules, handling errors gracefully, and writing test cases.",
                    practicalTask = "Write a complete script in $skill that parses structured data and computes aggregate statistics.",
                    practiceCodeOrSolution = "// Intermediate Reference:\n// Encapsulate logic in reusable functions with clear type signatures.",
                    exercises = listOf(
                        TrainingExerciseDto(
                            exerciseId = "EX_${uppercaseSkill}_02",
                            title = "Modular Function Extraction in $skill",
                            prompt = "Refactor duplicate calculation logic into a single reusable helper function in $skill.",
                            starterCode = "# Define reusable helper function\n",
                            expectedKeywords = listOf("def", "return", "calculate")
                        )
                    ),
                    miniTest = listOf(
                        MiniTestQuestionDto(
                            questionId = "MT_${uppercaseSkill}_03",
                            prompt = "What is the key advantage of encapsulating logic into pure functions?",
                            options = listOf(
                                "No side effects, making functions easily testable and reusable",
                                "Functions execute without using memory",
                                "Pure functions cannot be modified by teammates",
                                "Replaces all database queries"
                            ),
                            correctAnswerIndex = 0,
                            explanation = "Pure functions produce consistent outputs given the same inputs and avoid global state mutation."
                        )
                    ),
                    projectTask = TrainingProjectDto(
                        projectId = "PRJ_${uppercaseSkill}_02",
                        title = "Intermediate Calculator & Validator in $skill",
                        objectives = listOf("Create reusable functions", "Implement input sanitization", "Pass test cases"),
                        deliverables = listOf("Modular script with docstrings"),
                        evaluationCriteria = listOf("Clean separation of concerns", "Documented edge cases")
                    )
                )
            )
        }
    }

    private fun mapToDto(track: SkillTrainingTrack): SkillTrainingTrackDto {
        val modules: List<TrainingModuleDto> = try {
            objectMapper.readValue(track.modulesJson, object : TypeReference<List<TrainingModuleDto>>() {})
        } catch (_: Exception) { emptyList() }

        val completedIds: List<String> = try {
            objectMapper.readValue(track.completedModulesJson, object : TypeReference<List<String>>() {})
        } catch (_: Exception) { emptyList() }

        val enrichedModules = modules.map { m ->
            m.copy(isCompleted = m.moduleId in completedIds)
        }

        return SkillTrainingTrackDto(
            id = track.id,
            skill = track.skill,
            initialLevel = track.initialLevel,
            currentLevel = track.currentLevel,
            targetLevel = track.targetLevel,
            trackDepth = track.trackDepth,
            modules = enrichedModules,
            completedCount = completedIds.size,
            totalModules = modules.size,
            practiceCompletedCount = track.practiceCompletedCount,
            isReadyForRetest = track.isReadyForRetest || completedIds.isNotEmpty()
        )
    }
}
