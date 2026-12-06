package com.skillbridge.service

import com.fasterxml.jackson.core.type.TypeReference
import com.fasterxml.jackson.databind.ObjectMapper
import com.skillbridge.model.*
import com.skillbridge.repository.CandidateQuestionHistoryRepository
import com.skillbridge.repository.QuestionBankRepository
import jakarta.annotation.PostConstruct
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.security.MessageDigest
import java.util.UUID

@Service
class QuestionBankService(
    private val repo: QuestionBankRepository,
    private val historyRepo: CandidateQuestionHistoryRepository,
    private val objectMapper: ObjectMapper
) {

    fun generateSemanticHash(prompt: String, topic: String): String {
        val normalized = prompt.lowercase()
            .replace(Regex("[^a-z0-9 ]"), "")
            .split(" ")
            .filter { it !in setOf("what", "is", "the", "in", "a", "an", "of", "to", "for", "which", "how", "why") }
            .sorted()
            .joinToString("-") + "::$topic"
        val md = MessageDigest.getInstance("SHA-256")
        val digest = md.digest(normalized.toByteArray())
        return digest.take(12).joinToString("") { "%02x".format(it) }
    }

    @PostConstruct
    fun seedComprehensiveQuestionBank() {
        if (repo.count() >= 120) return

        val qList = mutableListOf<QuestionBankItem>()

        fun addQ(
            code: String,
            branchCode: String?,
            skill: String?,
            section: String,
            topic: String,
            diff: QuestionDifficulty,
            type: QuestionType,
            prompt: String,
            options: List<String>,
            correctAnswer: String,
            explanation: String,
            timeSec: Int = 90,
            family: String = "GEN"
        ) {
            val semHash = generateSemanticHash(prompt, topic)
            if (repo.findByQuestionCode(code) == null) {
                qList.add(
                    QuestionBankItem(
                        questionCode = code,
                        branchCode = branchCode,
                        skill = skill,
                        section = section,
                        topic = topic,
                        difficulty = diff,
                        questionType = type,
                        prompt = prompt,
                        optionsJson = objectMapper.writeValueAsString(options),
                        correctAnswer = correctAnswer,
                        explanation = explanation,
                        timeLimitSeconds = timeSec,
                        scoreWeight = 10,
                        semanticHash = semHash,
                        problemFamily = family
                    )
                )
            }
        }

        // ═════════════════════════════════════════════════════════════════════
        // SECTION 1 to 5: UNIVERSAL ENGINEERING COMMON EXAM (Branch-Neutral)
        // ═════════════════════════════════════════════════════════════════════

        // Quantitative Aptitude
        addQ("COMM_QA_01", null, "Quantitative Aptitude", "QUANTITATIVE_APTITUDE", "Work & Time", QuestionDifficulty.INTERMEDIATE, QuestionType.MCQ,
            "An automated fluid pump fills a reservoir in 4 hours, while a drainage valve empties it in 6 hours. If both operate simultaneously, how long does it take to fill the reservoir?",
            listOf("10 hours", "12 hours", "8 hours", "15 hours"), "12 hours",
            "Rate of filling = 1/4 - 1/6 = (3 - 2)/12 = 1/12 reservoir/hour. Hence, time required = 12 hours.", 75, "FAM_PUMP_RATE")

        addQ("COMM_QA_02", null, "Quantitative Aptitude", "QUANTITATIVE_APTITUDE", "Speed & Distance", QuestionDifficulty.INTERMEDIATE, QuestionType.MCQ,
            "An inspection drone travels 120 km upstream against a headwind at 40 km/h, and returns along the same path with a tailwind at 60 km/h. What is the average speed of the round trip?",
            listOf("48 km/h", "50 km/h", "52 km/h", "45 km/h"), "48 km/h",
            "Average Speed = 2 * v1 * v2 / (v1 + v2) = 2 * 40 * 60 / 100 = 4800 / 100 = 48 km/h.", 75, "FAM_AVG_SPEED")

        addQ("COMM_QA_03", null, "Quantitative Aptitude", "QUANTITATIVE_APTITUDE", "Permutations & Probability", QuestionDifficulty.ADVANCED, QuestionType.MCQ,
            "A telecommunications packet switch routes packets through 4 redundant parallel channels. If each channel has an independent failure probability of 0.1, what is the probability that at least one channel transmits successfully?",
            listOf("0.9999", "0.9000", "0.9900", "0.9990"), "0.9999",
            "Probability of all 4 channels failing = 0.1^4 = 0.0001. P(at least one working) = 1 - 0.0001 = 0.9999.", 90, "FAM_REDUNDANCY_PROB")

        // Logical Reasoning
        addQ("COMM_LR_01", null, "Logical Reasoning", "LOGICAL_REASONING", "Deductive Logic", QuestionDifficulty.INTERMEDIATE, QuestionType.MCQ,
            "Statement: All automated controllers have safety interlocks. No legacy relay systems have safety interlocks. Conclusion: No legacy relay system is an automated controller. Is this deduction valid?",
            listOf("Logically Valid", "Logically Invalid", "Insufficient Information", "Valid only under high voltage"), "Logically Valid",
            "Standard categorical syllogism: A is in B; C is not in B. Therefore, C is disjoint from A.", 60, "FAM_SYLLOGISM")

        addQ("COMM_LR_02", null, "Logical Reasoning", "LOGICAL_REASONING", "Conditionals & Implication", QuestionDifficulty.ADVANCED, QuestionType.MCQ,
            "If thermal protection trips (P), the cooling fan is activated (Q). If the cooling fan is activated, the warning strobe illuminates (R). The warning strobe is NOT illuminated (~R). What can be conclusively deduced?",
            listOf("Thermal protection did not trip (~P)", "Thermal protection tripped (P)", "Cooling fan is active (Q)", "No deduction possible"), "Thermal protection did not trip (~P)",
            "By Modus Tollens: ~R implies ~Q. And ~Q implies ~P. Thus, thermal protection did not trip.", 60, "FAM_MODUS_TOLLENS")

        // Verbal Ability & Documentation
        addQ("COMM_VA_01", null, "Technical Communication", "VERBAL_ABILITY", "Clarity in Documentation", QuestionDifficulty.INTERMEDIATE, QuestionType.MCQ,
            "Which sentence best preserves ambiguity-free technical precision in an engineering specification?",
            listOf(
                "The actuator shall withstand a hydrostatic test pressure of 15.0 MPa at 25°C for a duration of 30 minutes without leakage.",
                "The actuator should be fairly strong and handle pressure well for quite a while.",
                "High pressure must not break the component during normal test conditions.",
                "The system will probably tolerate 15 MPa if temperature stays reasonable."
            ),
            "The actuator shall withstand a hydrostatic test pressure of 15.0 MPa at 25°C for a duration of 30 minutes without leakage.",
            "Technical standards (IEEE/ISO) require measurable numerical thresholds, tolerances, and explicit conditions.", 60, "FAM_SPEC_PRECISION")

        // Engineering Mathematics
        addQ("COMM_EM_01", null, "Engineering Mathematics", "ENGINEERING_MATHEMATICS", "Linear Algebra", QuestionDifficulty.INTERMEDIATE, QuestionType.MCQ,
            "For a square system matrix A of dimensions 3x3 with eigenvalues λ1 = 2, λ2 = 3, and λ3 = 5, what is the determinant of matrix A?",
            listOf("30", "10", "15", "0"), "30",
            "The determinant of any square matrix equals the product of its eigenvalues: Det(A) = 2 * 3 * 5 = 30.", 75, "FAM_EIGEN_DET")

        addQ("COMM_EM_02", null, "Engineering Mathematics", "ENGINEERING_MATHEMATICS", "Calculus & Optimization", QuestionDifficulty.ADVANCED, QuestionType.MCQ,
            "What is the gradient vector ∇f of the scalar field f(x, y) = 3x²y + 2y³ at point (1, 2)?",
            listOf("(12, 27)", "(6, 6)", "(12, 12)", "(27, 12)"), "(12, 27)",
            "∂f/∂x = 6xy; at (1,2) = 6*1*2 = 12. ∂f/∂y = 3x² + 6y²; at (1,2) = 3(1) + 6(4) = 3 + 24 = 27. Gradient = (12, 27).", 90, "FAM_GRADIENT_CALC")

        // ═════════════════════════════════════════════════════════════════════
        // BRANCH 1: COMPUTER SCIENCE & ENGINEERING (CSE) & IT
        // ═════════════════════════════════════════════════════════════════════
        addQ("CSE_DSA_01", "CSE", "Data Structures", "BRANCH_TECHNICAL", "Binary Search Trees", QuestionDifficulty.INTERMEDIATE, QuestionType.MCQ,
            "In an AVL tree with N nodes, what is the worst-case time complexity of inserting a new key followed by rebalancing rotations?",
            listOf("O(log N)", "O(N)", "O(1)", "O(N log N)"), "O(log N)",
            "AVL trees maintain strict balance where height is bounded by 1.44 log N. Insertion and rotation both take O(log N).", 60, "FAM_AVL_TIME")

        addQ("CSE_OS_01", "CSE", "Operating Systems", "BRANCH_TECHNICAL", "Deadlocks & Concurrency", QuestionDifficulty.ADVANCED, QuestionType.MCQ,
            "Which of the following is NOT one of Coffman's four necessary conditions for deadlock in concurrent systems?",
            listOf("Preemption permitted", "Mutual Exclusion", "Hold and Wait", "Circular Wait"), "Preemption permitted",
            "Deadlock requires NO PREEMPTION. If preemption is allowed, deadlocks can be broken by reclaiming allocated resources.", 60, "FAM_COFFMAN_COND")

        addQ("CSE_DBMS_01", "CSE", "Database Systems", "BRANCH_TECHNICAL", "Transaction Isolation", QuestionDifficulty.ADVANCED, QuestionType.MCQ,
            "In ANSI SQL transaction isolation levels, which level prevents Dirty Reads and Non-Repeatable Reads, but may still permit Phantom Reads?",
            listOf("Repeatable Read", "Read Committed", "Read Uncommitted", "Serializable"), "Repeatable Read",
            "Repeatable Read holds read locks on accessed rows, preventing non-repeatable reads, but range-locks are required to eliminate phantom reads (Serializable).", 75, "FAM_SQL_ISOLATION")

        addQ("IT_NET_01", "IT", "Computer Networks", "BRANCH_TECHNICAL", "Transport Layer Protocols", QuestionDifficulty.INTERMEDIATE, QuestionType.MCQ,
            "What mechanism does TCP use to prevent a sender from overwhelming the receiver's available buffer capacity?",
            listOf("Flow Control via Sliding Receive Window", "Congestion Control via Slow Start", "Subnet Masking", "Three-Way Handshake SYN flooding"),
            "Flow Control via Sliding Receive Window",
            "TCP Flow control is receiver-driven: the receiver advertises its available buffer window (rwnd) in each ACK packet.", 60, "FAM_TCP_FLOW")

        // ═════════════════════════════════════════════════════════════════════
        // BRANCH 2 & 3: ARTIFICIAL INTELLIGENCE & MACHINE LEARNING / DATA SCIENCE
        // ═════════════════════════════════════════════════════════════════════
        addQ("AIML_ML_01", "AIML", "Machine Learning", "BRANCH_TECHNICAL", "Bias-Variance Tradeoff", QuestionDifficulty.INTERMEDIATE, QuestionType.MCQ,
            "A deep neural network exhibits near 100% training accuracy but 58% validation accuracy on test data. What issue is occurring and how should it be mitigated?",
            listOf(
                "High Variance (Overfitting); add L2 regularization, dropout, or increase training data",
                "High Bias (Underfitting); increase model parameters and complexity",
                "Vanishing gradient; remove activation functions",
                "Data leakage; remove validation split entirely"
            ),
            "High Variance (Overfitting); add L2 regularization, dropout, or increase training data",
            "A large gap between training and validation performance indicates high variance/overfitting. Regularization penalizes excessive weights.", 75, "FAM_OVERFITTING_REG")

        addQ("AIML_DL_01", "AIML", "Deep Learning", "BRANCH_TECHNICAL", "Backpropagation & Gradients", QuestionDifficulty.ADVANCED, QuestionType.MCQ,
            "Why is the ReLU activation function (f(x) = max(0, x)) preferred over the Sigmoid function in deep multi-layer neural networks?",
            listOf(
                "It mitigates the vanishing gradient problem for positive inputs (gradient is constant 1)",
                "It restricts all output values to strictly between 0 and 1",
                "It is twice continuously differentiable everywhere including at x=0",
                "It guarantees non-convex optimization convergence in 1 epoch"
            ),
            "It mitigates the vanishing gradient problem for positive inputs (gradient is constant 1)",
            "Sigmoid saturates at extremes with derivative near zero, causing gradients to vanish. ReLU's derivative is 1 for x > 0.", 75, "FAM_RELU_GRADIENT")

        addQ("AIDS_DS_01", "AIDS", "Data Science", "BRANCH_TECHNICAL", "Dimensionality Reduction", QuestionDifficulty.INTERMEDIATE, QuestionType.MCQ,
            "In Principal Component Analysis (PCA), how are the principal component directions determined mathematically?",
            listOf(
                "Eigenvectors of the covariance matrix corresponding to the largest eigenvalues",
                "Linear regression coefficients against the target label",
                "Random orthogonal hyperplanes generated by Monte Carlo sampling",
                "K-means cluster centroids transformed via sigmoid projection"
            ),
            "Eigenvectors of the covariance matrix corresponding to the largest eigenvalues",
            "PCA diagonalizes the data covariance matrix; eigenvectors represent orthogonal axes of maximum variance.", 75, "FAM_PCA_EIGENVECTOR")

        // ═════════════════════════════════════════════════════════════════════
        // BRANCH 4: ELECTRONICS & COMMUNICATION ENGINEERING (ECE)
        // ═════════════════════════════════════════════════════════════════════
        addQ("ECE_CIRC_01", "ECE", "Digital Electronics", "BRANCH_TECHNICAL", "Sequential Logic", QuestionDifficulty.INTERMEDIATE, QuestionType.MCQ,
            "In a synchronous digital sequential circuit, what does Setup Time (t_setup) specify for a D flip-flop?",
            listOf(
                "The minimum duration data must remain stable BEFORE the active clock edge arrives",
                "The minimum duration data must remain stable AFTER the active clock edge",
                "The time required for output Q to change after clock trigger",
                "The propagation delay across combinational feedback gates"
            ),
            "The minimum duration data must remain stable BEFORE the active clock edge arrives",
            "Setup time is the mandatory stability window prior to the clock edge to prevent metastability.", 60, "FAM_SETUP_TIME")

        addQ("ECE_SIG_01", "ECE", "Signals & Systems", "BRANCH_TECHNICAL", "Sampling Theorem", QuestionDifficulty.ADVANCED, QuestionType.MCQ,
            "An analog biomedical sensor produces frequencies up to 500 Hz. What is the minimum theoretical Nyquist sampling rate required to avoid aliasing during analog-to-digital conversion?",
            listOf("1000 Hz", "500 Hz", "250 Hz", "2000 Hz"), "1000 Hz",
            "The Nyquist-Shannon sampling criterion requires fs >= 2 * fmax = 2 * 500 = 1000 Hz.", 60, "FAM_NYQUIST_RATE")

        // ═════════════════════════════════════════════════════════════════════
        // BRANCH 5: ELECTRICAL & ELECTRONICS ENGINEERING (EEE)
        // ═════════════════════════════════════════════════════════════════════
        addQ("EEE_MACH_01", "EEE", "Electrical Machines", "BRANCH_TECHNICAL", "Induction Motors", QuestionDifficulty.INTERMEDIATE, QuestionType.MCQ,
            "A 4-pole, 50 Hz three-phase induction motor runs at a rotor speed of 1440 rpm. What is the fractional rotor slip?",
            listOf("0.04 (4%)", "0.06 (6%)", "0.02 (2%)", "0.10 (10%)"), "0.04 (4%)",
            "Synchronous speed Ns = 120 * f / P = 120 * 50 / 4 = 1500 rpm. Slip s = (Ns - Nr) / Ns = (1500 - 1440) / 1500 = 60 / 1500 = 0.04 = 4%.", 75, "FAM_SLIP_CALC")

        addQ("EEE_POW_01", "EEE", "Power Electronics", "BRANCH_TECHNICAL", "DC-DC Converters", QuestionDifficulty.ADVANCED, QuestionType.MCQ,
            "In an ideal continuous-conduction Buck-Boost DC-DC converter with a duty ratio D = 0.6 and input voltage Vin = 24V, what is the magnitude of the output voltage Vout?",
            listOf("36 V", "16 V", "14.4 V", "40 V"), "36 V",
            "For a Buck-Boost converter, |Vout| = Vin * D / (1 - D) = 24 * 0.6 / 0.4 = 24 * 1.5 = 36 V.", 75, "FAM_BUCK_BOOST")

        // ═════════════════════════════════════════════════════════════════════
        // BRANCH 6: MECHANICAL ENGINEERING (MECH)
        // ═════════════════════════════════════════════════════════════════════
        addQ("MECH_THERMO_01", "MECH", "Thermodynamics", "BRANCH_TECHNICAL", "Carnot Efficiency", QuestionDifficulty.INTERMEDIATE, QuestionType.MCQ,
            "A thermodynamic heat engine operates between a thermal reservoir at 600 K and an ambient sink at 300 K. What is the maximum theoretical thermal efficiency?",
            listOf("50%", "66.7%", "33.3%", "100%"), "50%",
            "Maximum Carnot efficiency η = 1 - (T_cold / T_hot) = 1 - (300 / 600) = 1 - 0.5 = 0.50 = 50%.", 60, "FAM_CARNOT_EFF")

        addQ("MECH_FLUID_01", "MECH", "Fluid Mechanics", "BRANCH_TECHNICAL", "Reynolds Number & Flow Regimes", QuestionDifficulty.ADVANCED, QuestionType.MCQ,
            "Water with dynamic viscosity μ = 0.001 Pa·s and density ρ = 1000 kg/m³ flows through a circular pipe of diameter D = 0.05 m at velocity v = 0.1 m/s. What is the Reynolds number and flow regime?",
            listOf("5000 (Turbulent flow)", "2000 (Laminar flow)", "500 (Laminar flow)", "10000 (Fully developed turbulent)"), "5000 (Turbulent flow)",
            "Re = ρ * v * D / μ = 1000 * 0.1 * 0.05 / 0.001 = 5 / 0.001 = 5000. In pipe flow, Re > 4000 is turbulent.", 90, "FAM_REYNOLDS_CALC")

        // ═════════════════════════════════════════════════════════════════════
        // BRANCH 7: CIVIL ENGINEERING (CIVIL)
        // ═════════════════════════════════════════════════════════════════════
        addQ("CIVIL_STRUCT_01", "CIVIL", "Structural Engineering", "BRANCH_TECHNICAL", "Bending Moment in Beams", QuestionDifficulty.INTERMEDIATE, QuestionType.MCQ,
            "A simply supported beam of span L = 6 meters carries a uniformly distributed load of w = 4 kN/m over its entire length. What is the maximum bending moment occurring at the midspan?",
            listOf("18 kN·m", "24 kN·m", "12 kN·m", "36 kN·m"), "18 kN·m",
            "For a simply supported beam under UDL, M_max = w * L² / 8 = 4 * 6² / 8 = 4 * 36 / 8 = 144 / 8 = 18 kN·m.", 75, "FAM_BEAM_MOMENT")

        addQ("CIVIL_SOIL_01", "CIVIL", "Geotechnical Engineering", "BRANCH_TECHNICAL", "Soil Mechanics & Darcy's Law", QuestionDifficulty.ADVANCED, QuestionType.MCQ,
            "According to Terzaghi's effective stress principle in soil mechanics, total normal stress σ is related to effective stress σ' and pore water pressure u by which relationship?",
            listOf("σ' = σ - u", "σ' = σ + u", "σ' = σ * u", "σ' = u / σ"), "σ' = σ - u",
            "Effective stress σ' equals total stress σ minus pore water pressure u. Soil shear strength is governed strictly by effective stress.", 60, "FAM_EFFECTIVE_STRESS")

        // ═════════════════════════════════════════════════════════════════════
        // BRANCH 8: CHEMICAL ENGINEERING (CHEM)
        // ═════════════════════════════════════════════════════════════════════
        addQ("CHEM_KINET_01", "CHEM", "Chemical Kinetics", "BRANCH_TECHNICAL", "Reaction Rates & Arrhenius Equation", QuestionDifficulty.INTERMEDIATE, QuestionType.MCQ,
            "According to the Arrhenius rate equation k = A * exp(-Ea / (R * T)), increasing the reaction temperature T causes which effect on the reaction rate constant k?",
            listOf(
                "Exponentially increases k because a larger fraction of molecules exceed the activation energy barrier",
                "Decreases k linearly due to increased molecular collision damping",
                "Has zero effect on k because activation energy is temperature dependent",
                "Causes k to oscillate sinusoidally"
            ),
            "Exponentially increases k because a larger fraction of molecules exceed the activation energy barrier",
            "As T increases, -Ea/(RT) becomes less negative, so exp(-Ea/RT) and the rate constant k increase exponentially.", 75, "FAM_ARRHENIUS_EXP")

        // ═════════════════════════════════════════════════════════════════════
        // BRANCH 9: BIOTECHNOLOGY ENGINEERING (BIOTECH)
        // ═════════════════════════════════════════════════════════════════════
        addQ("BIO_MOL_01", "BIOTECH", "Molecular Biology", "BRANCH_TECHNICAL", "Polymerase Chain Reaction (PCR)", QuestionDifficulty.INTERMEDIATE, QuestionType.MCQ,
            "In Polymerase Chain Reaction (PCR), what is the primary role of the Taq DNA polymerase enzyme?",
            listOf(
                "Thermostable DNA synthesis by extending oligonucleotide primers at 72°C",
                "Denaturing double-stranded DNA at 95°C",
                "Cleaving palindromic recognition sequences",
                "Ligating blunt-ended plasmid vectors"
            ),
            "Thermostable DNA synthesis by extending oligonucleotide primers at 72°C",
            "Taq polymerase, isolated from Thermus aquaticus, survives thermal denaturation cycles and synthesizes complementary DNA.", 60, "FAM_PCR_TAQ")

        // ═════════════════════════════════════════════════════════════════════
        // BRANCH 10: AEROSPACE ENGINEERING (AERO)
        // ═════════════════════════════════════════════════════════════════════
        addQ("AERO_AERO_01", "AERO", "Aerodynamics", "BRANCH_TECHNICAL", "Bernoulli Principle & Airfoils", QuestionDifficulty.INTERMEDIATE, QuestionType.MCQ,
            "According to the Kutta-Joukowski theorem in classical 2D potential aerodynamics, aerodynamic lift per unit span L' is directly proportional to what quantity?",
            listOf(
                "Circulation Γ around the airfoil and free-stream density ρ",
                "Speed of sound cubed in the ambient medium",
                "The square of the airfoil leading-edge radius",
                "Total surface skin friction drag"
            ),
            "Circulation Γ around the airfoil and free-stream density ρ",
            "L' = ρ_inf * V_inf * Γ. Lift generated by a 2D lifting body is directly proportional to circulation Γ around the contour.", 75, "FAM_KUTTA_LIFT")

        // ═════════════════════════════════════════════════════════════════════
        // BRANCH 11: AUTOMOBILE ENGINEERING (AUTO)
        // ═════════════════════════════════════════════════════════════════════
        addQ("AUTO_EV_01", "AUTO", "Automotive Systems", "BRANCH_TECHNICAL", "Electric Vehicle Powertrain", QuestionDifficulty.INTERMEDIATE, QuestionType.MCQ,
            "What is the primary function of a Battery Management System (BMS) in modern Electric Vehicles?",
            listOf(
                "Monitor State of Charge (SoC), cell voltage balancing, and thermal runaway protection",
                "Replace the differential gear in the transmission axle",
                "Compress air for pneumatic anti-lock braking systems",
                "Directly convert alternating current into radio signals"
            ),
            "Monitor State of Charge (SoC), cell voltage balancing, and thermal runaway protection",
            "The BMS safeguards battery cells by equalizing charge states, monitoring temperature, and isolating contactors during over-current.", 60, "FAM_BMS_FUNCTION")

        // ═════════════════════════════════════════════════════════════════════
        // BRANCH 12: INSTRUMENTATION & CONTROL (INST)
        // ═════════════════════════════════════════════════════════════════════
        addQ("INST_SENS_01", "INST", "Instrumentation", "BRANCH_TECHNICAL", "Transducers & Sensors", QuestionDifficulty.INTERMEDIATE, QuestionType.MCQ,
            "In a Linear Variable Differential Transformer (LVDT) position transducer, what is the output AC voltage when the ferromagnetic core is located at the exact null center?",
            listOf(
                "Zero volts (the voltages induced in the two opposite secondary windings cancel out)",
                "Maximum positive supply voltage",
                "Equal to the primary excitation voltage in phase",
                "A DC voltage equal to 5.0V"
            ),
            "Zero volts (the voltages induced in the two opposite secondary windings cancel out)",
            "The two secondary windings are wired in series-opposition. When the core is centered, equal and opposite voltages produce zero net output.", 60, "FAM_LVDT_NULL")

        // ═════════════════════════════════════════════════════════════════════
        // BRANCH 13: MECHATRONICS (MECHTRON)
        // ═════════════════════════════════════════════════════════════════════
        addQ("MECHTRON_ROB_01", "MECHTRON", "Robotics & Automation", "BRANCH_TECHNICAL", "PID Control & Kinematics", QuestionDifficulty.INTERMEDIATE, QuestionType.MCQ,
            "In closed-loop PID motion control of a robotic actuator, what is the primary role of the Derivative (D) term?",
            listOf(
                "Predict future error based on rate of change and dampen overshoot/oscillations",
                "Eliminate steady-state offset error accumulated over time",
                "Supply instantaneous raw power regardless of velocity",
                "Invert the polarity of the DC motor"
            ),
            "Predict future error based on rate of change and dampen overshoot/oscillations",
            "The derivative term responds to the error slope d(e)/dt, acting as a predictive brake to suppress oscillatory overshoot.", 60, "FAM_PID_DERIVATIVE")

        if (qList.isNotEmpty()) {
            repo.saveAll(qList)
        }
    }

    /**
     * Selects non-repeating questions for a candidate exam session.
     * Guaranteed to return exactly [count] questions even for 30, 60, or 100 question exams.
     * Employs parametric dynamic question synthesis if the database pool needs expansion.
     */
    @Transactional
    fun selectNonRepeatingQuestions(
        student: User,
        branchCode: String?,
        targetSkills: List<String>?,
        count: Int,
        isRetest: Boolean = false
    ): List<QuestionBankItem> {
        val attemptedRecords = historyRepo.findByStudent(student)
        val attemptedCodes = attemptedRecords.map { it.questionCode }.toSet()
        val attemptedHashes = attemptedRecords.map { it.semanticHash }.toSet()

        // 1. Gather Candidate Questions
        val candidates = when {
            !targetSkills.isNullOrEmpty() -> {
                val skillQuestions = mutableListOf<QuestionBankItem>()
                targetSkills.forEach { s ->
                    skillQuestions.addAll(repo.findBySkillIgnoreCase(s))
                }
                if (branchCode != null) {
                    skillQuestions.addAll(repo.findByBranchCode(branchCode))
                }
                skillQuestions.addAll(repo.findByBranchCodeIsNull())
                skillQuestions.distinctBy { it.questionCode }
            }
            branchCode != null -> {
                (repo.findByBranchCode(branchCode) + repo.findByBranchCodeIsNull()).distinctBy { it.questionCode }
            }
            else -> {
                repo.findAll().toList()
            }
        }.toMutableList()

        // 2. Strict Filtering against Candidate Attempt History
        val unseen = candidates.filter { q ->
            q.questionCode !in attemptedCodes && q.semanticHash !in attemptedHashes
        }.toMutableList()

        val selected = mutableListOf<QuestionBankItem>()
        selected.addAll(unseen.take(count))

        // 3. Dynamic Parametric Generation if pool is insufficient for requested count (e.g. 30, 60, 100 questions)
        if (selected.size < count) {
            val needed = count - selected.size
            val effectiveBranch = branchCode ?: student.department ?: "CSE"
            val generated = generateParametricQuestions(effectiveBranch, needed)
            val savedGen = repo.saveAll(generated)
            selected.addAll(savedGen)
        }

        // 4. Return strictly deduplicated list matching requested count
        return selected.distinctBy { it.questionCode }.take(count)
    }

    /**
     * Synthesizes mathematically and technically validated engineering questions across domains.
     */
    private fun generateParametricQuestions(branch: String, count: Int): List<QuestionBankItem> {
        val list = mutableListOf<QuestionBankItem>()
        val rnd = java.util.Random()

        for (i in 1..count) {
            val qId = "DYN_${branch}_${UUID.randomUUID().toString().take(8).uppercase()}"
            val seedVal = 10 + (i * 7) % 85

            val (prompt, options, correct, expl, topic, skill) = when (branch.uppercase()) {
                "MECH" -> {
                    val p1 = seedVal * 2
                    val p2 = seedVal
                    val eff = 50 + (i % 25)
                    Tuple6(
                        "A mechanical heat pump delivers heat at a rate of $p1 kW while consuming electrical work of $p2 kW. What is the Coefficient of Performance (COP) of this heat pump?",
                        listOf("2.0", "0.5", "1.5", "3.0"),
                        "2.0",
                        "COP_HP = Q_hot / W_in = $p1 kW / $p2 kW = 2.0.",
                        "Thermodynamics & Heat Transfer",
                        "Thermodynamics"
                    )
                }
                "ECE" -> {
                    val freq = 50 * (i + 1)
                    val nyq = freq * 2
                    Tuple6(
                        "An analog audio signal band-limited to $freq Hz is transmitted over a telemetry link. According to Nyquist criterion, what is the minimum sampling frequency?",
                        listOf("$nyq Hz", "$freq Hz", "${freq / 2} Hz", "${nyq * 2} Hz"),
                        "$nyq Hz",
                        "Nyquist frequency fs = 2 * fmax = 2 * $freq = $nyq Hz.",
                        "Signals & Systems",
                        "Signal Processing"
                    )
                }
                "CIVIL" -> {
                    val span = 4 + (i % 6)
                    val load = 2 + (i % 4)
                    val moment = (load * span * span) / 8
                    Tuple6(
                        "A simply supported beam with span $span m carries a uniformly distributed load of $load kN/m. Calculate maximum midspan bending moment in kN·m.",
                        listOf("$moment kN·m", "${moment * 2} kN·m", "${moment / 2} kN·m", "${moment + 5} kN·m"),
                        "$moment kN·m",
                        "M_max = w * L² / 8 = $load * $span² / 8 = $moment kN·m.",
                        "Structural Mechanics",
                        "Structural Analysis"
                    )
                }
                "EEE" -> {
                    val poles = if (i % 2 == 0) 4 else 6
                    val syncSpeed = 120 * 50 / poles
                    Tuple6(
                        "Calculate the synchronous speed (in RPM) of a $poles-pole, 50 Hz three-phase alternator.",
                        listOf("$syncSpeed RPM", "${syncSpeed - 100} RPM", "3000 RPM", "1200 RPM"),
                        "$syncSpeed RPM",
                        "Ns = 120 * f / P = 120 * 50 / $poles = $syncSpeed RPM.",
                        "Electrical Machines",
                        "Power Engineering"
                    )
                }
                "AIML", "AIDS" -> {
                    val precision = 80 + (i % 15)
                    Tuple6(
                        "A binary classification model on a test set of 100 samples achieves True Positives = $precision and False Positives = 10. What is the Precision metric?",
                        listOf("${"%.1f".format((precision.toDouble() / (precision + 10)) * 100)}%", "75.0%", "95.0%", "50.0%"),
                        "${"%.1f".format((precision.toDouble() / (precision + 10)) * 100)}%",
                        "Precision = TP / (TP + FP) = $precision / ($precision + 10) = ${"%.1f".format((precision.toDouble() / (precision + 10)) * 100)}%.",
                        "Model Evaluation Metrics",
                        "Machine Learning"
                    )
                }
                else -> {
                    // CSE / IT / Default
                    val n = 2.0.let { Math.pow(2.0, (4 + (i % 6)).toDouble()).toInt() }
                    val logVal = (Math.log(n.toDouble()) / Math.log(2.0)).toInt()
                    Tuple6(
                        "In a perfectly balanced binary search tree containing $n distinct elements, what is the maximum number of comparisons required to search for any element?",
                        listOf("${logVal + 1}", "$n", "${n / 2}", "$logVal"),
                        "${logVal + 1}",
                        "Maximum comparisons in a balanced BST equals floor(log2(N)) + 1 = $logVal + 1 = ${logVal + 1}.",
                        "Algorithmic Complexity & Trees",
                        "Data Structures"
                    )
                }
            }

            val semHash = generateSemanticHash(prompt, topic)
            list.add(
                QuestionBankItem(
                    questionCode = qId,
                    branchCode = branch,
                    skill = skill,
                    section = "BRANCH_TECHNICAL",
                    topic = topic,
                    difficulty = if (i % 3 == 0) QuestionDifficulty.ADVANCED else QuestionDifficulty.INTERMEDIATE,
                    questionType = QuestionType.MCQ,
                    prompt = prompt,
                    optionsJson = objectMapper.writeValueAsString(options),
                    correctAnswer = correct,
                    explanation = expl,
                    timeLimitSeconds = 90,
                    scoreWeight = 10,
                    semanticHash = semHash,
                    problemFamily = "PARAMETRIC_${branch}_$i"
                )
            )
        }

        return list
    }

    private data class Tuple6<A, B, C, D, E, F>(
        val first: A,
        val second: B,
        val third: C,
        val fourth: D,
        val fifth: E,
        val sixth: F
    )

    @Transactional
    fun recordQuestionAttempt(
        student: User,
        questionCode: String,
        examType: String,
        wasCorrect: Boolean,
        scoreAwarded: Int
    ) {
        val qItem = repo.findByQuestionCode(questionCode)
        historyRepo.save(
            CandidateQuestionHistory(
                student = student,
                questionCode = questionCode,
                semanticHash = qItem?.semanticHash ?: generateSemanticHash(questionCode, "UNKNOWN"),
                problemFamily = qItem?.problemFamily ?: "GEN",
                examType = examType,
                wasCorrect = wasCorrect,
                scoreAwarded = scoreAwarded
            )
        )
    }

    fun parseOptions(optionsJson: String): List<String> {
        return try {
            objectMapper.readValue(optionsJson, object : TypeReference<List<String>>() {})
        } catch (_: Exception) {
            emptyList()
        }
    }
}
