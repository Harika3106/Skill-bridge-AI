package com.skillbridge.service

import com.skillbridge.model.BranchDto
import com.skillbridge.model.CreateBranchRequest
import com.skillbridge.model.EngineeringBranch
import com.skillbridge.repository.EngineeringBranchRepository
import jakarta.annotation.PostConstruct
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
class EngineeringBranchService(private val repo: EngineeringBranchRepository) {

    @PostConstruct
    fun initDefaultBranches() {
        if (repo.count() == 0L) {
            val defaultBranches = listOf(
                EngineeringBranch(
                    code = "CSE",
                    name = "Computer Science & Engineering",
                    category = "Computing & Systems",
                    description = "Algorithms, software engineering, databases, distributed systems and operating systems.",
                    coreSubjects = "Data Structures & Algorithms, Object-Oriented Programming, Database Management Systems, Operating Systems, Computer Networks, Software Engineering, Cloud Computing",
                    isDefault = true
                ),
                EngineeringBranch(
                    code = "AIML",
                    name = "Artificial Intelligence & Machine Learning",
                    category = "Computing & AI",
                    description = "Statistical learning, neural networks, deep learning, NLP and computer vision.",
                    coreSubjects = "Machine Learning, Deep Learning, Statistical Methods, Python Programming, Natural Language Processing, Computer Vision, Model Optimization",
                    isDefault = true
                ),
                EngineeringBranch(
                    code = "AIDS",
                    name = "Artificial Intelligence & Data Science",
                    category = "Computing & AI",
                    description = "Large-scale data engineering, analytical modeling, business intelligence and machine learning pipelines.",
                    coreSubjects = "Applied Statistics, Data Analytics, Python & SQL, Data Visualization, Data Warehousing, Machine Learning Pipelines",
                    isDefault = true
                ),
                EngineeringBranch(
                    code = "IT",
                    name = "Information Technology",
                    category = "Computing & Systems",
                    description = "Enterprise software, cloud infrastructure, web architectures and cybersecurity.",
                    coreSubjects = "Web Development, Enterprise Architecture, Database Systems, Cloud Infrastructure, Information Security, DevOps",
                    isDefault = true
                ),
                EngineeringBranch(
                    code = "ECE",
                    name = "Electronics & Communication Engineering",
                    category = "Circuits & Signals",
                    description = "Analog and digital electronics, embedded microcontrollers, signal processing, VLSI design and telecommunications.",
                    coreSubjects = "Digital Electronics, Analog Electronics, Communication Systems, Signals & Systems, Microprocessors, Embedded Systems, VLSI Design, IoT",
                    isDefault = true
                ),
                EngineeringBranch(
                    code = "EEE",
                    name = "Electrical & Electronics Engineering",
                    category = "Circuits & Power",
                    description = "Power generation, electrical machines, power electronics, transmission grids and modern renewable energy systems.",
                    coreSubjects = "Electrical Machines, Power Systems, Power Electronics, Control Systems, Circuit Theory, Electrical Measurements, Renewable Energy",
                    isDefault = true
                ),
                EngineeringBranch(
                    code = "MECH",
                    name = "Mechanical Engineering",
                    category = "Core Engineering",
                    description = "Thermodynamics, mechanics of solids, fluid dynamics, CAD/CAM drafting and smart manufacturing.",
                    coreSubjects = "Engineering Mechanics, Thermodynamics, Fluid Mechanics, Manufacturing Processes, Machine Design, CAD/CAM, Material Science",
                    isDefault = true
                ),
                EngineeringBranch(
                    code = "CIVIL",
                    name = "Civil Engineering",
                    category = "Core Engineering",
                    description = "Structural engineering, surveying, geotechnical mechanics, environmental design and construction management.",
                    coreSubjects = "Structural Engineering, Geotechnical Engineering, Surveying, Transportation Engineering, Concrete Technology, Fluid Mechanics & Hydraulics",
                    isDefault = true
                ),
                EngineeringBranch(
                    code = "CHEM",
                    name = "Chemical Engineering",
                    category = "Process Engineering",
                    description = "Mass transfer, heat exchange, reaction kinetics, petrochemical processing and bioprocess synthesis.",
                    coreSubjects = "Chemical Reaction Engineering, Mass Transfer, Heat Transfer, Thermodynamics, Process Control, Fluid Flow Operations",
                    isDefault = true
                ),
                EngineeringBranch(
                    code = "BIOTECH",
                    name = "Biotechnology Engineering",
                    category = "Life Sciences & Bio-Engineering",
                    description = "Bioinformatics, genetic engineering, biochemical analysis, fermentation and biopharmaceutical engineering.",
                    coreSubjects = "Bioprocess Engineering, Bioinformatics, Molecular Biology, Genetic Engineering, Downstream Processing, Immunology",
                    isDefault = true
                ),
                EngineeringBranch(
                    code = "AERO",
                    name = "Aerospace Engineering",
                    category = "Aerospace & Defence",
                    description = "Aerodynamics, flight propulsion, aircraft structures, orbital mechanics and avionics.",
                    coreSubjects = "Aerodynamics, Aircraft Structures, Propulsion Systems, Flight Mechanics, Space Dynamics, Avionics",
                    isDefault = true
                ),
                EngineeringBranch(
                    code = "AUTO",
                    name = "Automobile Engineering",
                    category = "Mobility & Automotive",
                    description = "Vehicle powertrain, electric vehicle architecture, chassis dynamics, automotive electronics and battery tech.",
                    coreSubjects = "Automotive Transmission, Engine Design, Electric Vehicle Architecture, Vehicle Dynamics, Automotive Electronics",
                    isDefault = true
                ),
                EngineeringBranch(
                    code = "INST",
                    name = "Instrumentation & Control Engineering",
                    category = "Control & Automation",
                    description = "Industrial sensors, PLC/SCADA automation, biomedical instrumentation and robotics control.",
                    coreSubjects = "Industrial Sensors, Transducers, Process Control, PLC & SCADA Systems, Biomedical Instrumentation, Control Systems",
                    isDefault = true
                ),
                EngineeringBranch(
                    code = "MECHTRON",
                    name = "Mechatronics Engineering",
                    category = "Robotics & Automation",
                    description = "Electro-mechanical integration, robotics, digital actuators, industrial motion systems and cyber-physical systems.",
                    coreSubjects = "Robotics & Automation, Microcontroller Interfacing, Actuators & Drives, Sensor Integration, Cyber-Physical Systems",
                    isDefault = true
                ),
                EngineeringBranch(
                    code = "OTHER",
                    name = "Interdisciplinary / Custom Engineering",
                    category = "Multidisciplinary",
                    description = "Emerging, specialized and combined engineering programs across diverse technical faculties.",
                    coreSubjects = "Engineering Mathematics, Computational Thinking, Applied Physics, Systems Engineering, Professional Ethics",
                    isDefault = true
                )
            )
            repo.saveAll(defaultBranches)
        }
    }

    fun getAllBranches(): List<BranchDto> =
        repo.findAllByOrderByIsDefaultDescNameAsc().map { BranchDto.from(it) }

    fun getBranch(code: String): BranchDto? =
        repo.findByCodeIgnoreCase(code)?.let { BranchDto.from(it) }

    @Transactional
    fun createBranch(req: CreateBranchRequest): BranchDto {
        val existing = repo.findByCodeIgnoreCase(req.code)
        require(existing == null) { "Engineering branch with code '${req.code}' already exists" }
        
        val newBranch = repo.save(
            EngineeringBranch(
                code = req.code.uppercase().trim(),
                name = req.name.trim(),
                category = req.category.trim(),
                description = req.description.trim(),
                coreSubjects = req.coreSubjects.joinToString(", ").trim(),
                isDefault = false
            )
        )
        return BranchDto.from(newBranch)
    }

    fun detectBranchFromText(text: String): String {
        val lower = text.lowercase()
        return when {
            lower.contains("artificial intelligence & machine learning") || lower.contains("ai & ml") || lower.contains("aiml") -> "AIML"
            lower.contains("artificial intelligence & data science") || lower.contains("ai & ds") || lower.contains("aids") || lower.contains("data science") -> "AIDS"
            lower.contains("computer science") || lower.contains("cse") || lower.contains("comp sci") -> "CSE"
            lower.contains("information technology") || lower.contains("b.tech it") || lower.contains("b.e it") -> "IT"
            lower.contains("electronics & communication") || lower.contains("electronics and communication") || lower.contains("ece") -> "ECE"
            lower.contains("electrical & electronics") || lower.contains("electrical and electronics") || lower.contains("eee") -> "EEE"
            lower.contains("mechanical engineering") || lower.contains("mech") || lower.contains("b.tech me") -> "MECH"
            lower.contains("civil engineering") || lower.contains("civil") -> "CIVIL"
            lower.contains("chemical engineering") || lower.contains("chemical") -> "CHEM"
            lower.contains("biotechnology") || lower.contains("biotech") -> "BIOTECH"
            lower.contains("aerospace engineering") || lower.contains("aeronautical") -> "AERO"
            lower.contains("automobile engineering") || lower.contains("automotive") -> "AUTO"
            lower.contains("instrumentation") || lower.contains("ice") -> "INST"
            lower.contains("mechatronics") -> "MECHTRON"
            else -> "CSE"
        }
    }
}
