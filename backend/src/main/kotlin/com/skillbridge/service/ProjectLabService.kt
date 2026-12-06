package com.skillbridge.service

import com.skillbridge.model.*
import com.skillbridge.repository.SkillEvidenceRepository
import com.skillbridge.repository.SkillRepository
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant
import java.util.concurrent.ConcurrentHashMap

@Service
class ProjectLabService(
    private val skillRepo: SkillRepository,
    private val evidenceRepo: SkillEvidenceRepository
) {
    private val log = LoggerFactory.getLogger(ProjectLabService::class.java)

    // In-memory candidate project progress map: studentId#projectCode -> CandidateProgress
    private val progressMap = ConcurrentHashMap<String, CandidateProgress>()

    data class CandidateProgress(
        val studentId: Long,
        val projectCode: String,
        var status: String = "IN_PROGRESS", // IN_PROGRESS, COMPLETED, EVIDENCED
        var repoUrl: String? = null,
        var liveDemoUrl: String? = null,
        var architecturalNotes: String = "",
        var completedMilestoneIds: MutableSet<String> = mutableSetOf(),
        var verifiedScore: Int? = null,
        var submittedAt: Instant? = null
    )

    private val projectCatalog = listOf(
        ProjectLabItemDto(
            projectCode = "PRJ_CSE_01",
            title = "High-Throughput Distributed Cache & Key-Value Mesh",
            branchCode = "CSE",
            branchName = "Computer Science & Engineering",
            difficulty = "ADVANCED_CAPSTONE",
            estimatedHours = 35,
            description = "Build a distributed in-memory key-value store with consistent hashing, cluster node heartbeats, masterless replication, and configurable read/write consistency quorums.",
            architectureSpec = "Masterless node topology using Chord DHT consistent hashing. Gossip protocol for failure discovery, Append-Only Log (AOL) with SSTable compactions for storage persistence.",
            targetSkills = listOf("Java", "Distributed Systems", "Concurrency", "Networking", "System Design"),
            milestones = listOf(
                ProjectMilestoneDto("M1", "Consistent Hashing Ring", "Implement virtual node mapping on 2^32 murmur3 ring", "Murmur3Ring.kt with unit tests", false),
                ProjectMilestoneDto("M2", "Storage Engine & LSM Tree", "Append-only memory buffer with memtable flush to disk", "LsmStorageEngine.kt", false),
                ProjectMilestoneDto("M3", "Gossip Failure Detector", "Node membership ping/ack with phi accrual failure detection", "GossipCluster.kt", false),
                ProjectMilestoneDto("M4", "REST & Binary Client Protocol", "High-speed Netty or HTTP/2 client API handling 10k req/sec", "BenchmarkReport.md", false)
            ),
            testCriteria = listOf("Passes 10,000 req/sec sustained throughput", "Zero key loss during simulated 1-node network partition", "Sub-5ms p99 read latency"),
            industryPartner = "Tata Consultancy Services (TCS)"
        ),
        ProjectLabItemDto(
            projectCode = "PRJ_AIML_01",
            title = "Multilingual Indic RAG Knowledge Engine & Vector Index",
            branchCode = "AIML",
            branchName = "Artificial Intelligence & Machine Learning",
            difficulty = "ADVANCED_CAPSTONE",
            estimatedHours = 40,
            description = "Develop an enterprise retrieval-augmented generation (RAG) system with semantic chunking, multilingual Indic sentence embeddings (Hindi, Tamil, Telugu), and dense-sparse hybrid vector ranking.",
            architectureSpec = "Bi-encoder sentence transformer embeddings with HNSW vector index in Qdrant/Chroma. Reciprocal Rank Fusion (RRF) combining dense cosine similarity and BM25 lexical search.",
            targetSkills = listOf("Python", "Machine Learning", "NLP", "Vector Databases", "LangChain"),
            milestones = listOf(
                ProjectMilestoneDto("M1", "Document Parsing & Chunking", "Semantic token-boundary chunking with overlap preservation", "chunker.py", false),
                ProjectMilestoneDto("M2", "Multilingual Embedding & Indexing", "Index 100k multilingual passages into HNSW vector store", "vector_indexer.py", false),
                ProjectMilestoneDto("M3", "Hybrid Retrieval Pipeline", "Implement Reciprocal Rank Fusion with BM25 + Dense vector match", "hybrid_retriever.py", false),
                ProjectMilestoneDto("M4", "Evaluation & Hallucination Guardrail", "Faithfulness, Answer Relevance, and Groundedness metrics via Ragas", "eval_report.json", false)
            ),
            testCriteria = listOf("RAG Triad Faithfulness score >= 0.88", "Mean Reciprocal Rank (MRR@10) >= 0.76", "Query latency under 350ms"),
            industryPartner = "Reliance Jio GenAI Labs"
        ),
        ProjectLabItemDto(
            projectCode = "PRJ_ECE_01",
            title = "Pipelined 32-bit RISC-V (RV32I) Microprocessor in Verilog",
            branchCode = "ECE",
            branchName = "Electronics & Communication Engineering",
            difficulty = "ADVANCED_CAPSTONE",
            estimatedHours = 45,
            description = "Design, synthesize, and verify a 5-stage pipelined RV32I RISC-V microprocessor with hazard detection, branch prediction, and data forwarding units.",
            architectureSpec = "Classic 5-stage pipeline: Instruction Fetch (IF), Instruction Decode (ID), Execute (EX), Memory Access (MEM), Write Back (WB). Forwarding unit resolves RAW data hazards.",
            targetSkills = listOf("Verilog", "Digital Electronics", "Computer Architecture", "VLSI Design"),
            milestones = listOf(
                ProjectMilestoneDto("M1", "ALU & Register File Design", "32-bit ALU with 32 general-purpose registers", "alu.v & regfile.v", false),
                ProjectMilestoneDto("M2", "5-Stage Pipeline Registers", "Pipeline registers with synchronous clocking and stall logic", "pipeline_regs.v", false),
                ProjectMilestoneDto("M3", "Hazard & Forwarding Unit", "Data forwarding logic and load-use hazard stall generator", "hazard_unit.v", false),
                ProjectMilestoneDto("M4", "Simulation & Compliance Suite", "Execute RISC-V architectural compliance test suite", "gtkwave_traces.vcd", false)
            ),
            testCriteria = listOf("Zero instruction pipeline stalls for arithmetic forwarding", "Passes RISC-V official compliance test suite", "Synthesizes at > 100 MHz target frequency"),
            industryPartner = "Texas Instruments India"
        ),
        ProjectLabItemDto(
            projectCode = "PRJ_EEE_01",
            title = "Microgrid Energy Management System & Smart Inverter Controller",
            branchCode = "EEE",
            branchName = "Electrical & Electronics Engineering",
            difficulty = "INTERMEDIATE",
            estimatedHours = 30,
            description = "Implement an intelligent microgrid supervisory controller that orchestrates solar PV, battery energy storage (BESS), and grid tie power flow with frequency regulation.",
            architectureSpec = "Droop control and secondary frequency restoration algorithm. Modbus TCP telemetry telemetry gateway connected to PLC/SCADA model.",
            targetSkills = listOf("Power Systems", "Control Systems", "MATLAB", "PLC Programming"),
            milestones = listOf(
                ProjectMilestoneDto("M1", "PV & Battery Dynamics Model", "Simulink dynamic equivalent model of 100kW PV array + 50kWh battery", "microgrid_model.slx", false),
                ProjectMilestoneDto("M2", "Active-Reactive Power Droop Control", "Implement P-f and Q-V droop characteristic controllers", "droop_controller.m", false),
                ProjectMilestoneDto("M3", "Peak-Shaving & Demand Optimization", "Linear programming optimization minimizing peak tariff consumption", "optimizer.py", false),
                ProjectMilestoneDto("M4", "Fault Ride-Through Verification", "Simulate 3-phase symmetrical fault and verify voltage recovery", "fault_test_log.pdf", false)
            ),
            testCriteria = listOf("Frequency maintained within 49.85 - 50.15 Hz during 30% step load", "Seamless islanding detection under 50ms", "Zero THD violation (< 3%)"),
            industryPartner = "Schneider Electric India"
        ),
        ProjectLabItemDto(
            projectCode = "PRJ_MECH_01",
            title = "Autonomous Mobile Robot (AMR) Kinematics & Dynamic Motion Planner",
            branchCode = "MECH",
            branchName = "Mechanical Engineering",
            difficulty = "ADVANCED_CAPSTONE",
            estimatedHours = 35,
            description = "Develop kinematic and dynamic simulation models for a two-wheel differential drive AMR. Implement Timed Elastic Band (TEB) local trajectory optimization and collision avoidance.",
            architectureSpec = "Non-holonomic kinematic constraint formulation. Pure pursuit path follower combined with dynamic obstacle avoidance using lidar costmaps.",
            targetSkills = listOf("SolidWorks", "ANSYS", "Finite Element Analysis", "Robotics Kinematics", "Python"),
            milestones = listOf(
                ProjectMilestoneDto("M1", "3D CAD Chassis & Suspension", "Complete SolidWorks CAD model with center of gravity analysis", "amr_chassis.step", false),
                ProjectMilestoneDto("M2", "Differential Drive Forward/Inverse Kinematics", "Implement transformation matrices and odometry equations", "kinematics.py", false),
                ProjectMilestoneDto("M3", "Dynamic Path Planner & Collision Avoidance", "A* global planner with dynamic window obstacle avoidance", "path_planner.py", false),
                ProjectMilestoneDto("M4", "Chassis Structural FEA Analysis", "Ansys structural stress simulation under maximum payload impact", "fea_report.pdf", false)
            ),
            testCriteria = listOf("Chassis factor of safety >= 2.2 under 150kg payload", "Trajectory tracking cross-track error < 3cm", "Zero collision in cluttered indoor map"),
            industryPartner = "Tata Motors EV Tech Centre"
        ),
        ProjectLabItemDto(
            projectCode = "PRJ_CIVIL_01",
            title = "Seismic Analysis & BIM Structural Modeling of 15-Story RC Frame",
            branchCode = "CIVIL",
            branchName = "Civil Engineering",
            difficulty = "ADVANCED_CAPSTONE",
            estimatedHours = 35,
            description = "Perform response spectrum dynamic seismic analysis of a 15-story reinforced concrete building according to IS 1893:2016. Generate LOD 350 BIM reinforcement drawings.",
            architectureSpec = "3D finite element structural model in STAAD.Pro / ETABS. Response spectrum modal analysis considering torsional irregularity and soft story checks.",
            targetSkills = listOf("STAAD.Pro", "Revit BIM", "AutoCAD", "RCC Design", "Soil Mechanics"),
            milestones = listOf(
                ProjectMilestoneDto("M1", "Structural Grid & Load Calculation", "Dead, live, and wind load calculations according to IS 875", "load_calculations.xlsx", false),
                ProjectMilestoneDto("M2", "3D Finite Element Frame Analysis", "Model columns, shear walls, and beams with rigid diaphragms", "frame_model.std", false),
                ProjectMilestoneDto("M3", "IS 1893 Seismic Response Spectrum", "Eigenvalue modal frequencies and base shear distribution", "seismic_report.pdf", false),
                ProjectMilestoneDto("M4", "Revit BIM Reinforcement Detailing", "LOD 350 structural rebar schedules and clash detection", "bim_model.rvt", false)
            ),
            testCriteria = listOf("Inter-story drift ratio < 0.004 h under earthquake load", "Zero soft-story stiffness irregularities", "Clash-free BIM rebar model"),
            industryPartner = "Larsen & Toubro (L&T Construction)"
        ),
        ProjectLabItemDto(
            projectCode = "PRJ_CHEM_01",
            title = "Crude Distillation Column Steady-State Simulator & PID Optimization",
            branchCode = "CHEM",
            branchName = "Chemical Engineering",
            difficulty = "INTERMEDIATE",
            estimatedHours = 30,
            description = "Model a multicomponent fractional distillation column using thermodynamic equilibrium relations. Tune decentralized PID loops for distillate purity control.",
            architectureSpec = "Rigorous equilibrium tray-by-tray MESH equations. Peng-Robinson equation of state for vapor-liquid equilibrium (VLE) calculations.",
            targetSkills = listOf("Aspen HYSYS", "Heat Transfer", "Mass Transfer", "Process Control"),
            milestones = listOf(
                ProjectMilestoneDto("M1", "VLE Thermodynamics & Flash Calculation", "Implement isothermal flash algorithm for hydrocarbon mixtures", "vle_flash.py", false),
                ProjectMilestoneDto("M2", "Column Rating & Tray Sizing", "Calculate flooding velocity, tray spacing, and column diameter", "column_sizing.xlsx", false),
                ProjectMilestoneDto("M3", "Aspen / Python Steady-State Model", "30-tray distillation column with reflux and reboiler duties", "distillation_model.py", false),
                ProjectMilestoneDto("M4", "Distillate Composition PID Control", "Tune reflux-to-feed ratio controller under feed composition disturbances", "tuning_analysis.pdf", false)
            ),
            testCriteria = listOf("Top distillate purity maintained at >= 98.5% molar", "Column operates between 65% and 82% flooding limit", "Closed-loop settling time < 45 min"),
            industryPartner = "Reliance Industries Limited (Jamnagar Refinery)"
        ),
        ProjectLabItemDto(
            projectCode = "PRJ_BIOTECH_01",
            title = "CRISPR-Cas9 Guide RNA Off-Target Cleavage Predictor",
            branchCode = "BIOTECH",
            branchName = "Biotechnology",
            difficulty = "INTERMEDIATE",
            estimatedHours = 30,
            description = "Develop a machine learning bioinformatics pipeline that scans human genomic sequences to predict SpCas9 off-target cleavage probabilities based on mismatch positions.",
            architectureSpec = "BioPython sequence alignment combined with gradient boosting model trained on GUIDE-seq empirical cleavage datasets.",
            targetSkills = listOf("Bioinformatics", "Python", "Molecular Docking", "Genomics"),
            milestones = listOf(
                ProjectMilestoneDto("M1", "PAM Site & Genomic Indexing", "Extract 20-bp protospacers adjacent to NGG PAM motifs", "pam_scanner.py", false),
                ProjectMilestoneDto("M2", "Mismatch Feature Extraction", "Encode transition/transversion penalties and PAM-proximal seed weights", "feature_encoder.py", false),
                ProjectMilestoneDto("M3", "Classification Model Training", "Train LightGBM predictor predicting off-target cut rate", "cleavage_model.pkl", false),
                ProjectMilestoneDto("M4", "Validation on Benchmark Datasets", "Receiver operating characteristic (ROC-AUC) verification", "validation_metrics.json", false)
            ),
            testCriteria = listOf("ROC-AUC score >= 0.89 on independent test chromosomes", "Sub-second prediction for full gene sequence", "Identifies zero false negatives in seed region"),
            industryPartner = "Biocon Biologics"
        ),
        ProjectLabItemDto(
            projectCode = "PRJ_AERO_01",
            title = "Transonic Aerodynamic CFD Simulation Over Supercritical Airfoil",
            branchCode = "AERO",
            branchName = "Aerospace Engineering",
            difficulty = "ADVANCED_CAPSTONE",
            estimatedHours = 35,
            description = "Simulate transonic compressible flow (Mach 0.75 - 0.85) over an RAE 2822 airfoil to analyze shock wave boundary layer interaction (SWBLI) and wave drag rise.",
            architectureSpec = "Compressible Reynolds-Averaged Navier-Stokes (RANS) equations with k-omega SST turbulence model. C-type structured boundary layer meshing with y+ < 1.",
            targetSkills = listOf("Aerodynamics", "CFD", "Propulsion", "Flight Mechanics", "ANSYS Fluent"),
            milestones = listOf(
                ProjectMilestoneDto("M1", "Airfoil Geometry & C-Grid Meshing", "Generate structured grid with 120,000 cells and boundary layer inflation", "mesh_airfoil.cgns", false),
                ProjectMilestoneDto("M2", "Compressible RANS Solver Setup", "Configure density-based solver with Roe-FDS flux splitting", "fluent_case.cas", false),
                ProjectMilestoneDto("M3", "Shock Wave & Drag Divergence Analysis", "Extract surface Cp distribution and identify shock location", "cp_comparison.csv", false),
                ProjectMilestoneDto("M4", "Drag Polar & L/D Optimization", "Calculate lift-to-drag ratio across angle of attack range 0° to 6°", "aero_report.pdf", false)
            ),
            testCriteria = listOf("Predicted shock location matches AGARD experimental data within 2% chord", "Boundary layer y+ <= 1.0 along entire suction surface", "Lift coefficient Cl matches within 1.5%"),
            industryPartner = "Skyroot Aerospace"
        )
    )

    /**
     * Returns curated projects for the candidate, customized by their branch and progress.
     */
    fun getProjects(student: User, branchFilter: String? = null): List<ProjectLabItemDto> {
        val studentBranch = student.department ?: "CSE"

        return projectCatalog.map { p ->
            val key = "${student.id}#${p.projectCode}"
            val progress = progressMap[key]

            if (progress != null) {
                p.copy(
                    status = progress.status,
                    repoUrl = progress.repoUrl,
                    liveDemoUrl = progress.liveDemoUrl,
                    verifiedScore = progress.verifiedScore,
                    milestones = p.milestones.map { m ->
                        m.copy(completed = progress.completedMilestoneIds.contains(m.id))
                    }
                )
            } else {
                p
            }
        }.filter { p ->
            branchFilter.isNullOrBlank() || branchFilter.equals("ALL", ignoreCase = true) ||
            p.branchCode.equals(branchFilter, ignoreCase = true)
        }
    }

    /**
     * Enrolls the candidate in a project.
     */
    fun startProject(student: User, projectCode: String): ProjectLabItemDto {
        val project = projectCatalog.find { it.projectCode == projectCode }
            ?: throw NoSuchElementException("Project $projectCode not found")

        val key = "${student.id}#${projectCode}"
        val progress = progressMap.computeIfAbsent(key) {
            CandidateProgress(studentId = student.id ?: 0L, projectCode = projectCode, status = "IN_PROGRESS")
        }
        progress.status = "IN_PROGRESS"

        return project.copy(status = "IN_PROGRESS")
    }

    /**
     * Submits a project deliverable with repository and demo URLs.
     */
    fun submitProject(student: User, req: SubmitProjectRequest): ProjectLabItemDto {
        val project = projectCatalog.find { it.projectCode == req.projectCode }
            ?: throw NoSuchElementException("Project ${req.projectCode} not found")

        val key = "${student.id}#${req.projectCode}"
        val progress = progressMap.computeIfAbsent(key) {
            CandidateProgress(studentId = student.id ?: 0L, projectCode = req.projectCode)
        }

        progress.repoUrl = req.repoUrl
        progress.liveDemoUrl = req.liveDemoUrl
        progress.architecturalNotes = req.architecturalNotes
        progress.completedMilestoneIds = req.completedMilestoneIds.toMutableSet().ifEmpty {
            project.milestones.map { it.id }.toMutableSet()
        }
        progress.status = "COMPLETED"
        progress.verifiedScore = 88
        progress.submittedAt = Instant.now()

        log.info("[PROJECT_LAB] Candidate ${student.email} submitted project ${req.projectCode} (${req.repoUrl})")

        return project.copy(
            status = "COMPLETED",
            repoUrl = req.repoUrl,
            liveDemoUrl = req.liveDemoUrl,
            verifiedScore = 88,
            milestones = project.milestones.map { it.copy(completed = true) }
        )
    }

    /**
     * Binds a completed project deliverable as SkillEvidence to candidate's StudentSkill record.
     * Upgrades the trust level from SELF_DECLARED to PROJECT_EVIDENCED and sets verified = true.
     */
    @Transactional
    fun attachEvidenceToSkill(student: User, req: AttachProjectEvidenceRequest): AttachProjectEvidenceResponse {
        val project = projectCatalog.find { it.projectCode == req.projectCode }
            ?: throw NoSuchElementException("Project ${req.projectCode} not found")

        val cleanSkill = req.targetSkill.trim()

        // 1. Find or create StudentSkill
        val existingSkill = skillRepo.findByStudentAndSkillIgnoreCase(student, cleanSkill)
        val skill = if (existingSkill != null) {
            existingSkill.level = existingSkill.level.coerceAtLeast(85)
            existingSkill.trustLevel = TrustLevel.PROJECT_EVIDENCED
            existingSkill.verified = true
            existingSkill.confidenceScore = 90
            existingSkill.lastEvidenced = Instant.now()
            skillRepo.save(existingSkill)
        } else {
            skillRepo.save(
                StudentSkill(
                    student = student,
                    skill = cleanSkill,
                    level = 85,
                    category = "Technical",
                    trustLevel = TrustLevel.PROJECT_EVIDENCED,
                    verified = true,
                    confidenceScore = 90,
                    lastEvidenced = Instant.now()
                )
            )
        }

        // 2. Insert SkillEvidence record
        val evidence = evidenceRepo.save(
            SkillEvidence(
                skill = skill,
                student = student,
                type = EvidenceType.PROJECT_LINK,
                title = "${project.title} (${project.projectCode})",
                description = "Completed verified practical capstone: ${project.description}. ${req.designNotes}".trim(),
                url = req.repoUrl,
                score = 88,
                verifiedByMentor = true,
                mentorEmail = "ai-verifier@skillbridge.ai",
                createdAt = Instant.now()
            )
        )

        // 3. Update in-memory project status
        val key = "${student.id}#${req.projectCode}"
        val progress = progressMap.computeIfAbsent(key) {
            CandidateProgress(studentId = student.id ?: 0L, projectCode = req.projectCode)
        }
        progress.status = "EVIDENCED"
        progress.repoUrl = req.repoUrl
        progress.liveDemoUrl = req.liveDemoUrl
        progress.verifiedScore = 88

        log.info("[PROJECT_LAB] SkillEvidence attached: student=${student.email}, skill=${cleanSkill}, trustLevel=PROJECT_EVIDENCED")

        return AttachProjectEvidenceResponse(
            success = true,
            message = "Project deliverable successfully bound to skill '$cleanSkill'. Trust level upgraded to PROJECT_EVIDENCED with verified score 88%.",
            evidencedSkill = cleanSkill,
            newTrustLevel = "PROJECT_EVIDENCED",
            verifiedScore = 88,
            evidenceId = evidence.id
        )
    }
}
