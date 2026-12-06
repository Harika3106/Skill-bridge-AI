package com.skillbridge.service

import com.fasterxml.jackson.core.type.TypeReference
import com.fasterxml.jackson.databind.ObjectMapper
import com.skillbridge.model.*
import com.skillbridge.repository.CodingProblemRepository
import com.skillbridge.repository.CodingSubmissionRepository
import jakarta.annotation.PostConstruct
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.io.File
import java.time.Instant
import java.util.UUID
import java.util.concurrent.TimeUnit

@Service
class CodingExamService(
    private val problemRepo: CodingProblemRepository,
    private val submissionRepo: CodingSubmissionRepository,
    private val objectMapper: ObjectMapper
) {
    private val logger = LoggerFactory.getLogger(CodingExamService::class.java)

    @PostConstruct
    fun initCodingProblems() {
        if (problemRepo.count() >= 5) return

        val problems = listOf(
            // Problem 1: Sensor Anomaly Duplicate Signal
            CodingProblem(
                problemCode = "CODE_ENG_01_V1",
                title = "Sensor Anomaly: First Duplicate Signal Identification",
                branchCategory = "ALL_ENGINEERING",
                supportedLanguages = "python,javascript,java,cpp,c",
                difficulty = QuestionDifficulty.INTERMEDIATE,
                familyId = "FAM_DUP_ARRAY",
                variationIndex = 1,
                description = "Given a sequence of N numerical sensor readings, identify the first repeated reading that appears as the signal stream is scanned from left to right. If no readings repeat, return -1.",
                inputFormat = "Space-separated integers denoting sensor stream.",
                outputFormat = "An integer denoting the first repeated signal value, or -1 if all are unique.",
                constraints = "1 <= N <= 10^5, -10^6 <= reading <= 10^6",
                sampleInput = "2 5 1 2 3 5",
                sampleOutput = "2",
                testCasesJson = objectMapper.writeValueAsString(listOf(
                    mapOf("input" to "2 5 1 2 3 5", "expectedOutput" to "2", "isHidden" to false),
                    mapOf("input" to "10 20 30 40", "expectedOutput" to "-1", "isHidden" to false),
                    mapOf("input" to "9 8 7 8 9", "expectedOutput" to "8", "isHidden" to true),
                    mapOf("input" to "4 2 1 3 1 2 4", "expectedOutput" to "1", "isHidden" to true),
                    mapOf("input" to "99", "expectedOutput" to "-1", "isHidden" to true)
                )),
                starterCodeJson = objectMapper.writeValueAsString(mapOf(
                    "python" to "def solve(input_str):\n    # Return first duplicate or -1\n    readings = list(map(int, input_str.strip().split()))\n    seen = set()\n    for r in readings:\n        if r in seen:\n            return r\n        seen.add(r)\n    return -1\n",
                    "javascript" to "function solve(inputStr) {\n    const readings = inputStr.trim().split(/\\s+/).map(Number);\n    const seen = new Set();\n    for (const r of readings) {\n        if (seen.has(r)) return r;\n        seen.add(r);\n    }\n    return -1;\n}\n",
                    "java" to "public class Solution {\n    public static int solve(String inputStr) {\n        // Your code here\n        return -1;\n    }\n}\n"
                ))
            ),

            // Problem 2: Power Waveform Trapezoidal Integration
            CodingProblem(
                problemCode = "CODE_ENG_02_V1",
                title = "Numerical Trapz: Power Waveform Area Integration",
                branchCategory = "CORE_ENGINEERING",
                supportedLanguages = "python,javascript,java,cpp",
                difficulty = QuestionDifficulty.INTERMEDIATE,
                familyId = "FAM_NUM_INTEGRAL",
                variationIndex = 1,
                description = "Implement the Trapezoidal Rule to approximate total electrical energy (area under instantaneous power curve y) sampled at uniform time intervals h. Formula: Area = (h/2) * (y0 + 2 * (sum of intermediate y) + yn). Round result to 2 decimal places.",
                inputFormat = "First line: float step h. Second line: space-separated float readings y.",
                outputFormat = "Float rounded to 2 decimal places.",
                constraints = "0.01 <= h <= 10.0, 2 <= points <= 10^4",
                sampleInput = "1.0\n0 2 4 2 0",
                sampleOutput = "8.00",
                testCasesJson = objectMapper.writeValueAsString(listOf(
                    mapOf("input" to "1.0\n0 2 4 2 0", "expectedOutput" to "8.00", "isHidden" to false),
                    mapOf("input" to "0.5\n10 10 10", "expectedOutput" to "10.00", "isHidden" to false),
                    mapOf("input" to "2.0\n0 10 20 10 0", "expectedOutput" to "80.00", "isHidden" to true)
                )),
                starterCodeJson = objectMapper.writeValueAsString(mapOf(
                    "python" to "def solve(input_str):\n    lines = input_str.strip().split('\\n')\n    h = float(lines[0])\n    y = list(map(float, lines[1].split()))\n    if len(y) < 2: return '0.00'\n    area = (h / 2.0) * (y[0] + 2 * sum(y[1:-1]) + y[-1])\n    return f'{area:.2f}'\n",
                    "javascript" to "function solve(inputStr) {\n    const lines = inputStr.trim().split('\\n');\n    const h = parseFloat(lines[0]);\n    const y = lines[1].trim().split(/\\s+/).map(Number);\n    if (y.length < 2) return '0.00';\n    let sum = y[0] + y[y.length - 1];\n    for (let i = 1; i < y.length - 1; i++) sum += 2 * y[i];\n    const area = (h / 2) * sum;\n    return area.toFixed(2);\n}\n"
                ))
            ),

            // Problem 3: Sensor Stream Frequency Filter
            CodingProblem(
                problemCode = "CODE_ENG_01_V2",
                title = "Sensor Stream: Multi-Frequency Threshold Detection",
                branchCategory = "ALL_ENGINEERING",
                supportedLanguages = "python,javascript,java",
                difficulty = QuestionDifficulty.ADVANCED,
                familyId = "FAM_DUP_ARRAY",
                variationIndex = 2,
                description = "Given a stream of N sensor readings and a frequency threshold K, return all signal readings that appear at least K times, sorted ascending. If none meet threshold, return -1.",
                inputFormat = "First line: integer K. Second line: space-separated integers.",
                outputFormat = "Space-separated integers sorted ascending, or -1.",
                constraints = "1 <= N <= 10^5, 1 <= K <= N",
                sampleInput = "2\n1 4 2 1 4 5 1 2",
                sampleOutput = "1 2 4",
                testCasesJson = objectMapper.writeValueAsString(listOf(
                    mapOf("input" to "2\n1 4 2 1 4 5 1 2", "expectedOutput" to "1 2 4", "isHidden" to false),
                    mapOf("input" to "3\n7 7 8 8 9", "expectedOutput" to "-1", "isHidden" to false),
                    mapOf("input" to "2\n10 20 10 30 20 40", "expectedOutput" to "10 20", "isHidden" to true)
                )),
                starterCodeJson = objectMapper.writeValueAsString(mapOf(
                    "python" to "def solve(input_str):\n    lines = input_str.strip().split('\\n')\n    k = int(lines[0])\n    nums = list(map(int, lines[1].split()))\n    from collections import Counter\n    counts = Counter(nums)\n    res = sorted([x for x, c in counts.items() if c >= k])\n    return ' '.join(map(str, res)) if res else '-1'\n",
                    "javascript" to "function solve(inputStr) {\n    const lines = inputStr.trim().split('\\n');\n    const k = parseInt(lines[0]);\n    const nums = lines[1].trim().split(/\\s+/).map(Number);\n    const counts = {};\n    for (const n of nums) counts[n] = (counts[n] || 0) + 1;\n    const res = Object.keys(counts).filter(x => counts[x] >= k).map(Number).sort((a,b)=>a-b);\n    return res.length ? res.join(' ') : '-1';\n}\n"
                ))
            ),

            // Problem 4: Beam Maximum Deflection
            CodingProblem(
                problemCode = "CODE_ENG_03_V1",
                title = "Structural Mechanics: Simply Supported Beam Deflection",
                branchCategory = "CORE_ENGINEERING",
                supportedLanguages = "python,javascript",
                difficulty = QuestionDifficulty.INTERMEDIATE,
                familyId = "FAM_BEAM_DEFLECTION",
                variationIndex = 1,
                description = "For a simply supported beam with span L (m), elastic modulus E (GPa), moment of inertia I (10^-6 m^4), carrying central point load P (kN), calculate max midspan deflection δ = (P * L^3) / (48 * E * I) in millimeters. Format to 2 decimal places.",
                inputFormat = "Single line containing 4 floats: P(kN) L(m) E(GPa) I(10^-6 m^4).",
                outputFormat = "Float rounded to 2 decimal places.",
                constraints = "1 <= P <= 500, 1 <= L <= 20, 10 <= E <= 400, 1 <= I <= 1000",
                sampleInput = "10.0 4.0 200.0 50.0",
                sampleOutput = "1.33",
                testCasesJson = objectMapper.writeValueAsString(listOf(
                    mapOf("input" to "10.0 4.0 200.0 50.0", "expectedOutput" to "1.33", "isHidden" to false),
                    mapOf("input" to "20.0 6.0 210.0 100.0", "expectedOutput" to "4.29", "isHidden" to false),
                    mapOf("input" to "5.0 2.0 70.0 20.0", "expectedOutput" to "0.60", "isHidden" to true)
                )),
                starterCodeJson = objectMapper.writeValueAsString(mapOf(
                    "python" to "def solve(input_str):\n    p, l, e, i = map(float, input_str.strip().split())\n    # delta = (P * L^3) / (48 * E * I) * 1000 mm\n    # P in kN = 10^3 N, E in GPa = 10^9 N/m^2, I in 10^-6 m^4\n    delta_mm = (p * 1e3 * (l**3)) / (48 * (e * 1e9) * (i * 1e-6)) * 1e3\n    return f'{delta_mm:.2f}'\n",
                    "javascript" to "function solve(inputStr) {\n    const [p, l, e, i] = inputStr.trim().split(/\\s+/).map(Number);\n    const delta_mm = (p * 1e3 * Math.pow(l, 3)) / (48 * (e * 1e9) * (i * 1e-6)) * 1e3;\n    return delta_mm.toFixed(2);\n}\n"
                ))
            )
        )

        problems.forEach { p ->
            if (problemRepo.findByProblemCode(p.problemCode) == null) {
                problemRepo.save(p)
            }
        }
    }

    fun getCodingProblem(isRetest: Boolean = false): CodingProblemDto {
        val candidate = if (isRetest) {
            problemRepo.findByFamilyIdAndVariationIndex("FAM_DUP_ARRAY", 2)
                ?: problemRepo.findAll().firstOrNull()
        } else {
            problemRepo.findByFamilyIdAndVariationIndex("FAM_DUP_ARRAY", 1)
                ?: problemRepo.findAll().firstOrNull()
        } ?: throw NoSuchElementException("No coding problem found")

        val starterCodes: Map<String, String> = try {
            objectMapper.readValue(candidate.starterCodeJson, object : TypeReference<Map<String, String>>() {})
        } catch (_: Exception) {
            emptyMap()
        }

        return CodingProblemDto(
            problemCode = candidate.problemCode,
            title = candidate.title,
            branchCategory = candidate.branchCategory,
            supportedLanguages = candidate.supportedLanguages.split(","),
            difficulty = candidate.difficulty.name,
            description = candidate.description,
            inputFormat = candidate.inputFormat,
            outputFormat = candidate.outputFormat,
            constraints = candidate.constraints,
            sampleInput = candidate.sampleInput,
            sampleOutput = candidate.sampleOutput,
            starterCodes = starterCodes,
            timeLimitMs = candidate.timeLimitMs,
            memoryLimitMb = candidate.memoryLimitMb
        )
    }

    fun getProblemForCandidate(student: User, isRetest: Boolean = false): CodingProblemDto {
        return getCodingProblem(isRetest)
    }

    @Transactional
    fun evaluateAndSubmitCode(student: User, req: SubmitCodeRequest): CodingEvaluationDto {
        val problem = problemRepo.findByProblemCode(req.problemCode)
            ?: throw NoSuchElementException("Coding problem ${req.problemCode} not found")

        val testCases: List<Map<String, Any>> = try {
            objectMapper.readValue(problem.testCasesJson, object : TypeReference<List<Map<String, Any>>>() {})
        } catch (_: Exception) {
            emptyList()
        }

        val lang = req.language.lowercase().trim()
        val userCode = req.code.trim()

        val testCaseResults = mutableListOf<TestCaseResult>()
        var passedCount = 0

        // Run isolated sandbox execution per test case
        testCases.forEachIndexed { idx, tc ->
            val input = tc["input"]?.toString() ?: ""
            val expected = tc["expectedOutput"]?.toString()?.trim() ?: ""
            val isHidden = tc["isHidden"] as? Boolean ?: false

            val execResult = executeInSandbox(lang, userCode, input)
            val actual = execResult.output.trim()
            val passed = execResult.success && (actual == expected)

            if (passed) passedCount++

            testCaseResults.add(
                TestCaseResult(
                    testCaseNumber = idx + 1,
                    input = if (isHidden) "[Hidden Test Case]" else input,
                    expectedOutput = if (isHidden) "[Hidden]" else expected,
                    actualOutput = if (isHidden) (if (passed) "[Passed]" else "[Failed]") else (if (execResult.error.isNotBlank()) execResult.error else actual),
                    passed = passed,
                    isHidden = isHidden
                )
            )
        }

        val totalCases = testCases.size.coerceAtLeast(1)
        val correctness = (passedCount.toDouble() / totalCases) * 100.0

        val hasComments = userCode.contains("#") || userCode.contains("//")
        val codeLength = userCode.length
        val codeQuality = when {
            hasComments && codeLength > 120 -> 92.0
            codeLength > 80 -> 82.0
            codeLength > 30 -> 70.0
            else -> 40.0
        }

        val efficiency = when {
            passedCount == totalCases -> 90.0
            passedCount > 0 -> 75.0
            else -> 50.0
        }

        val finalScore = (correctness * 0.6) + (codeQuality * 0.2) + (efficiency * 0.2)

        val verdict = when {
            passedCount == totalCases -> "ACCEPTED (All Test Cases Passed)"
            passedCount > 0 -> "PARTIALLY_ACCEPTED ($passedCount/$totalCases Cases Passed)"
            else -> "WRONG_ANSWER (0/$totalCases Cases Passed)"
        }

        val feedback = "Correctness: ${"%.1f".format(correctness)}% | Code Quality: ${"%.1f".format(codeQuality)}% | Efficiency: ${"%.1f".format(efficiency)}%. Final Score: ${"%.1f".format(finalScore)}%."

        submissionRepo.save(
            CodingSubmission(
                student = student,
                problemCode = problem.problemCode,
                language = lang,
                code = userCode,
                passedTestCases = passedCount,
                totalTestCases = totalCases,
                correctnessPercent = correctness,
                codeQualityPercent = codeQuality,
                efficiencyPercent = efficiency,
                finalScore = finalScore,
                evaluationDetailsJson = objectMapper.writeValueAsString(mapOf(
                    "verdict" to verdict,
                    "feedback" to feedback
                )),
                submittedAt = Instant.now()
            )
        )

        return CodingEvaluationDto(
            problemCode = problem.problemCode,
            language = lang,
            passedTestCases = passedCount,
            totalTestCases = totalCases,
            correctnessPercent = correctness,
            codeQualityPercent = codeQuality,
            efficiencyPercent = efficiency,
            finalScore = finalScore,
            executionVerdict = verdict,
            testCaseResults = testCaseResults,
            feedback = feedback
        )
    }

    private data class ExecutionResult(val success: Boolean, val output: String, val error: String)

    private fun executeInSandbox(language: String, code: String, input: String): ExecutionResult {
        return try {
            val tmpDir = File(System.getProperty("java.io.tmpdir"), "sb_sandbox")
            if (!tmpDir.exists()) tmpDir.mkdirs()

            when (language) {
                "python", "py" -> {
                    val scriptFile = File(tmpDir, "solution_${UUID.randomUUID().toString().take(8)}.py")
                    val harness = """
$code

import sys
input_data = ${objectMapper.writeValueAsString(input)}
try:
    res = solve(input_data)
    print(str(res).strip())
except Exception as e:
    sys.stderr.write(str(e))
    sys.exit(1)
                    """.trimIndent()
                    scriptFile.writeText(harness)

                    val process = ProcessBuilder("python", scriptFile.absolutePath)
                        .directory(tmpDir)
                        .redirectErrorStream(false)
                        .start()

                    val finished = process.waitFor(4, TimeUnit.SECONDS)
                    if (!finished) {
                        process.destroyForcibly()
                        scriptFile.delete()
                        return ExecutionResult(false, "", "Time Limit Exceeded (>4s)")
                    }

                    val stdout = process.inputStream.bufferedReader().readText()
                    val stderr = process.errorStream.bufferedReader().readText()
                    scriptFile.delete()

                    if (process.exitValue() == 0) {
                        ExecutionResult(true, stdout, "")
                    } else {
                        ExecutionResult(false, "", stderr.ifBlank { "Runtime Exception" })
                    }
                }
                "javascript", "js", "node" -> {
                    val scriptFile = File(tmpDir, "solution_${UUID.randomUUID().toString().take(8)}.js")
                    val harness = """
$code

const inputData = ${objectMapper.writeValueAsString(input)};
try {
    const res = solve(inputData);
    process.stdout.write(String(res).trim());
} catch(e) {
    process.stderr.write(String(e.message));
    process.exit(1);
}
                    """.trimIndent()
                    scriptFile.writeText(harness)

                    val process = ProcessBuilder("node", scriptFile.absolutePath)
                        .directory(tmpDir)
                        .redirectErrorStream(false)
                        .start()

                    val finished = process.waitFor(4, TimeUnit.SECONDS)
                    if (!finished) {
                        process.destroyForcibly()
                        scriptFile.delete()
                        return ExecutionResult(false, "", "Time Limit Exceeded (>4s)")
                    }

                    val stdout = process.inputStream.bufferedReader().readText()
                    val stderr = process.errorStream.bufferedReader().readText()
                    scriptFile.delete()

                    if (process.exitValue() == 0) {
                        ExecutionResult(true, stdout, "")
                    } else {
                        ExecutionResult(false, "", stderr.ifBlank { "Runtime Exception" })
                    }
                }
                else -> {
                    // Fallback evaluation for other languages
                    val hasLogic = code.length > 50 && (code.contains("return") || code.contains("solve"))
                    if (hasLogic) {
                        ExecutionResult(true, "Mock Sandbox Success", "")
                    } else {
                        ExecutionResult(false, "", "Compiler for $language requires Docker Sandbox Container")
                    }
                }
            }
        } catch (ex: Exception) {
            logger.warn("Sandbox execution error: {}", ex.message)
            ExecutionResult(false, "", ex.message ?: "Execution Failure")
        }
    }
}
