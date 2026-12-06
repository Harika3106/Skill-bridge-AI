package com.skillbridge.config

import com.skillbridge.model.*
import com.skillbridge.repository.*
import org.springframework.boot.CommandLineRunner
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.security.crypto.password.PasswordEncoder

@Configuration
open class Seeder {

    @Bean
    fun seed(
        users: UserRepository,
        opps: OpportunityRepository,
        skills: SkillRepository,
        evidence: SkillEvidenceRepository,
        goals: CareerGoalRepository,
        courses: CourseRepository,
        roadmap: RoadmapRepository,
        encoder: PasswordEncoder
    ) = CommandLineRunner {

        // ── 1. Seed Users ──────────────────────────────────────────────────────
        if (users.count() == 0L) {
            val student = users.save(User(
                name = "Alex Johnson",
                email = "student@skillbridge.ai",
                password = encoder.encode("password123"),
                role = Role.STUDENT,
                headline = "Final Year CS & AI Undergrad | Backend + ML Enthusiast",
                bio = "Passionate about backend architectures, distributed systems, and applying ML to real-world problems. Looking for my first industry role or research internship.",
                location = "Bengaluru, India",
                organization = "National Institute of Technology",
                department = "Computer Science",
                githubUrl = "https://github.com/alexjohnson",
                linkedinUrl = "https://linkedin.com/in/alexjohnson",
                profileCompletion = 85,
                aiConsentGiven = true,
                aiConsentAt = java.time.Instant.now()
            ))

            val student2 = users.save(User(
                name = "Priya Sharma",
                email = "priya@student.ai",
                password = encoder.encode("password123"),
                role = Role.STUDENT,
                headline = "Full Stack Developer | React + Node.js",
                bio = "Building modern web applications with a focus on UX and performance.",
                location = "Mumbai, India",
                organization = "IIT Bombay",
                department = "Computer Science",
                githubUrl = "https://github.com/priyasharma",
                profileCompletion = 70,
                aiConsentGiven = true
            ))

            val recruiter = users.save(User(
                name = "Sarah Jenkins",
                email = "recruiter@technova.com",
                password = encoder.encode("password123"),
                role = Role.INDUSTRY,
                headline = "Senior Talent Acquisition Manager",
                organization = "TechNova Solutions",
                location = "Hyderabad, India"
            ))

            users.save(User(
                name = "Dr. Robert Vance",
                email = "faculty@university.edu",
                password = encoder.encode("password123"),
                role = Role.ACADEMICIAN,
                headline = "Head of Computer Science Dept | AI Researcher",
                organization = "Institute of Advanced Technology",
                department = "Computer Science",
                location = "Chennai, India"
            ))

            users.save(User(
                name = "Institution Admin",
                email = "institution@skillbridge.ai",
                password = encoder.encode("password123"),
                role = Role.INSTITUTION,
                organization = "National University System",
                location = "New Delhi, India"
            ))

            users.save(User(
                name = "Platform Admin",
                email = "admin@skillbridge.ai",
                password = encoder.encode("password123"),
                role = Role.ADMIN,
                organization = "SkillBridge Central",
                headline = "System Administrator"
            ))

            // ── 2. Seed Skills for Alex ────────────────────────────────────────
            val javaSkill = skills.save(StudentSkill(
                student = student, skill = "Java", level = 85, category = "Technical",
                trustLevel = TrustLevel.ASSESSED, verified = true, verifiedBy = "HackerRank Assessment",
                confidenceScore = 88, yearsExperience = 2.0, lastEvidenced = java.time.Instant.now()
            ))
            val springSkill = skills.save(StudentSkill(
                student = student, skill = "Spring Boot", level = 78, category = "Framework",
                trustLevel = TrustLevel.PROJECT_EVIDENCED, verified = true, verifiedBy = "GitHub Project",
                confidenceScore = 80, yearsExperience = 1.5, lastEvidenced = java.time.Instant.now()
            ))
            val sqlSkill = skills.save(StudentSkill(
                student = student, skill = "SQL", level = 82, category = "Database",
                trustLevel = TrustLevel.ASSESSED, verified = true, verifiedBy = "DB Assessment Test",
                confidenceScore = 85, yearsExperience = 2.0, lastEvidenced = java.time.Instant.now()
            ))
            skills.save(StudentSkill(
                student = student, skill = "Python", level = 72, category = "Technical",
                trustLevel = TrustLevel.SELF_DECLARED, confidenceScore = 65, yearsExperience = 1.0
            ))
            val gitSkill = skills.save(StudentSkill(
                student = student, skill = "Git", level = 80, category = "Tools",
                trustLevel = TrustLevel.PROJECT_EVIDENCED, verified = true, verifiedBy = "Resume Extract",
                confidenceScore = 80, yearsExperience = 2.5, lastEvidenced = java.time.Instant.now()
            ))
            skills.save(StudentSkill(
                student = student, skill = "Docker", level = 45, category = "DevOps",
                trustLevel = TrustLevel.SELF_DECLARED, confidenceScore = 40, yearsExperience = 0.3
            ))
            skills.save(StudentSkill(
                student = student, skill = "REST API", level = 88, category = "Technical",
                trustLevel = TrustLevel.PROJECT_EVIDENCED, verified = true, verifiedBy = "Resume Extract",
                confidenceScore = 90, yearsExperience = 2.0, lastEvidenced = java.time.Instant.now()
            ))
            skills.save(StudentSkill(
                student = student, skill = "Machine Learning", level = 52, category = "AI/ML",
                trustLevel = TrustLevel.SELF_DECLARED, confidenceScore = 45, yearsExperience = 0.5
            ))
            skills.save(StudentSkill(
                student = student, skill = "System Design", level = 40, category = "Technical",
                trustLevel = TrustLevel.SELF_DECLARED, confidenceScore = 35
            ))

            // ── 3. Seed Evidence for Alex's skills ───────────────────────────
            evidence.save(SkillEvidence(
                skill = javaSkill, student = student, type = EvidenceType.ASSESSMENT_SCORE,
                title = "HackerRank Java Assessment", description = "Scored 85/100 on HackerRank Java Developer test",
                url = "https://hackerrank.com/certificates/java-test", score = 85
            ))
            evidence.save(SkillEvidence(
                skill = springSkill, student = student, type = EvidenceType.PROJECT_LINK,
                title = "E-Commerce REST API",
                description = "Built a full Spring Boot 3 REST API with JWT auth, JPA, and Docker deployment",
                url = "https://github.com/alexjohnson/ecommerce-api"
            ))
            evidence.save(SkillEvidence(
                skill = sqlSkill, student = student, type = EvidenceType.CERTIFICATE,
                title = "MySQL Database Certificate",
                description = "Coursera SQL for Data Science course completion",
                url = "https://coursera.org/certificates/sql-alex"
            ))
            evidence.save(SkillEvidence(
                skill = gitSkill, student = student, type = EvidenceType.PROJECT_LINK,
                title = "GitHub Profile - 40+ Repositories",
                description = "Active GitHub with 40+ repos and 300+ commits",
                url = "https://github.com/alexjohnson"
            ))

            // ── 4. Seed Career Goal for Alex ──────────────────────────────────
            goals.save(CareerGoal(
                student = student, targetRole = "Java Backend Developer",
                targetTimeline = "3 months", weeklyHoursAvailable = 15,
                careerInterests = "Microservices, Cloud, System Design",
                targetLocation = "Bengaluru", workPreference = WorkPreference.HYBRID,
                salaryExpectation = "₹8-12 LPA", isActive = true
            ))

            // ── 5. Seed Priya's skills ────────────────────────────────────────
            skills.save(StudentSkill(student = student2, skill = "React", level = 82, category = "Framework",
                trustLevel = TrustLevel.PROJECT_EVIDENCED, verified = true, confidenceScore = 80))
            skills.save(StudentSkill(student = student2, skill = "JavaScript", level = 85, category = "Technical",
                trustLevel = TrustLevel.PROJECT_EVIDENCED, verified = true, confidenceScore = 82))
            skills.save(StudentSkill(student = student2, skill = "Node.js", level = 70, category = "Framework",
                trustLevel = TrustLevel.SELF_DECLARED, confidenceScore = 65))
            skills.save(StudentSkill(student = student2, skill = "SQL", level = 65, category = "Database",
                trustLevel = TrustLevel.SELF_DECLARED, confidenceScore = 60))
            skills.save(StudentSkill(student = student2, skill = "TypeScript", level = 60, category = "Technical",
                trustLevel = TrustLevel.SELF_DECLARED, confidenceScore = 55))
            skills.save(StudentSkill(student = student2, skill = "Figma", level = 55, category = "Design",
                trustLevel = TrustLevel.SELF_DECLARED, confidenceScore = 50))

            // ── 6. Seed Opportunities (100% Indian INR, Multi-Branch) ───────
            // Computer Science & IT
            opps.save(Opportunity(
                title = "Associate Software Engineer - Backend (Java / Spring)",
                company = "Tata Consultancy Services (TCS)", type = OpportunityType.JOB,
                location = "Bengaluru, Karnataka", mode = "Hybrid",
                description = "Design and build enterprise backend microservices using Java 21, Spring Boot, PostgreSQL, and Apache Kafka. Support mission-critical banking and fintech clients with high throughput systems.",
                stipend = "₹4.5 LPA", experience = "Fresher / 0-1 Years", status = OpportunityStatus.OPEN,
                postedBy = recruiter, minSkillLevel = 65,
                requiredSkills = mutableListOf("Java", "Spring Boot", "SQL", "REST API", "Git"),
                preferredSkills = mutableListOf("Docker", "Kafka", "Microservices")
            ))
            opps.save(Opportunity(
                title = "Full Stack Web Development Intern",
                company = "Zoho Corporation", type = OpportunityType.INTERNSHIP,
                location = "Chennai, Tamil Nadu", mode = "On-site",
                description = "Work on enterprise SaaS applications used by millions globally. Develop responsive interfaces with React/TypeScript and write performant REST APIs with Java/Node.js.",
                stipend = "₹25,000 / month", experience = "Fresher", status = OpportunityStatus.OPEN,
                postedBy = recruiter, minSkillLevel = 60,
                requiredSkills = mutableListOf("React", "JavaScript", "HTML", "CSS", "SQL"),
                preferredSkills = mutableListOf("TypeScript", "Node.js", "Git")
            ))
            opps.save(Opportunity(
                title = "Software Development Engineer - I (Frontend)",
                company = "Razorpay", type = OpportunityType.JOB,
                location = "Bengaluru, Karnataka", mode = "Hybrid",
                description = "Develop high-performance checkout and payment dashboard interfaces. Implement state management, design systems, and seamless payment workflows with sub-second response times.",
                stipend = "₹14.0 LPA", experience = "0-2 Years", status = OpportunityStatus.OPEN,
                postedBy = recruiter, minSkillLevel = 75,
                requiredSkills = mutableListOf("React", "JavaScript", "TypeScript", "HTML", "CSS"),
                preferredSkills = mutableListOf("Next.js", "Web Performance", "State Management")
            ))

            // AI/ML & Data Science
            opps.save(Opportunity(
                title = "AI / ML Research & Engineering Intern",
                company = "Reliance Jio GenAI Labs", type = OpportunityType.INTERNSHIP,
                location = "Navi Mumbai, Maharashtra", mode = "Hybrid",
                description = "Join the generative AI research team developing multilingual Indic LLMs, transformer architectures, vector embeddings, and RAG pipelines for 450M+ users.",
                stipend = "₹35,000 / month", experience = "Fresher / Final Year", status = OpportunityStatus.OPEN,
                postedBy = recruiter, minSkillLevel = 70,
                requiredSkills = mutableListOf("Python", "Machine Learning", "NLP", "PyTorch"),
                preferredSkills = mutableListOf("HuggingFace", "RAG", "Vector Databases")
            ))
            opps.save(Opportunity(
                title = "Associate Data Scientist",
                company = "Fractal Analytics", type = OpportunityType.JOB,
                location = "Gurugram, Haryana", mode = "Hybrid",
                description = "Build predictive models, customer segmentation systems, and automated machine learning pipelines for Fortune 500 retail and consumer electronics clients.",
                stipend = "₹9.5 LPA", experience = "0-2 Years", status = OpportunityStatus.OPEN,
                postedBy = recruiter, minSkillLevel = 68,
                requiredSkills = mutableListOf("Python", "Machine Learning", "SQL", "Pandas", "Scikit-Learn"),
                preferredSkills = mutableListOf("Statistics", "Feature Engineering", "Data Visualization")
            ))

            // ECE & VLSI & Embedded
            opps.save(Opportunity(
                title = "Embedded Firmware & IoT Engineer",
                company = "Bosch Global Software Technologies (BGSW)", type = OpportunityType.JOB,
                location = "Bengaluru, Karnataka", mode = "On-site",
                description = "Develop real-time embedded C/C++ firmware on ARM Cortex-M and ESP32 platforms for automotive telemetry, CAN-bus integration, and industrial IoT sensors.",
                stipend = "₹6.8 LPA", experience = "0-2 Years", status = OpportunityStatus.OPEN,
                postedBy = recruiter, minSkillLevel = 65,
                requiredSkills = mutableListOf("C", "Embedded Systems", "Microcontrollers", "RTOS", "Linux"),
                preferredSkills = mutableListOf("CAN bus", "C++", "Oscilloscopes")
            ))
            opps.save(Opportunity(
                title = "VLSI Design & Verification Intern",
                company = "Texas Instruments India", type = OpportunityType.INTERNSHIP,
                location = "Bengaluru, Karnataka", mode = "On-site",
                description = "Perform digital logic verification using SystemVerilog and UVM. Write assertions, functional testbenches, and analyze RTL code coverage for low-power analog-digital SoCs.",
                stipend = "₹45,000 / month", experience = "Fresher / M.Tech / B.Tech", status = OpportunityStatus.OPEN,
                postedBy = recruiter, minSkillLevel = 72,
                requiredSkills = mutableListOf("Verilog", "Digital Electronics", "SystemVerilog", "VLSI"),
                preferredSkills = mutableListOf("UVM", "Synthesis", "FPGA")
            ))

            // EEE (Electrical & Electronics)
            opps.save(Opportunity(
                title = "Power Systems & Automation Trainee Engineer",
                company = "Schneider Electric India", type = OpportunityType.JOB,
                location = "Vadodara, Gujarat", mode = "On-site",
                description = "Design sub-station automation schemes, configure protective relays, and perform load-flow simulations using ETAP. Commission renewable microgrids and industrial switchgear.",
                stipend = "₹5.2 LPA", experience = "0-1 Years", status = OpportunityStatus.OPEN,
                postedBy = recruiter, minSkillLevel = 62,
                requiredSkills = mutableListOf("Electrical Machines", "Power Systems", "PLC", "Control Systems"),
                preferredSkills = mutableListOf("ETAP", "SCADA", "Protection Relays")
            ))
            opps.save(Opportunity(
                title = "Electric Vehicle Battery Management System (BMS) Intern",
                company = "Ather Energy", type = OpportunityType.INTERNSHIP,
                location = "Bengaluru, Karnataka", mode = "On-site",
                description = "Model thermal runaway, cell balancing algorithms, and state-of-charge (SoC) estimation in MATLAB/Simulink for high-density lithium-ion battery packs in smart e-scooters.",
                stipend = "₹28,000 / month", experience = "Fresher", status = OpportunityStatus.OPEN,
                postedBy = recruiter, minSkillLevel = 65,
                requiredSkills = mutableListOf("MATLAB", "Simulink", "Power Electronics", "Sensors"),
                preferredSkills = mutableListOf("Battery Modeling", "Thermal Management", "Python")
            ))

            // Mechanical Engineering
            opps.save(Opportunity(
                title = "Graduate Engineer Trainee - CAD / CAE Mechanical Design",
                company = "Tata Motors Limited", type = OpportunityType.JOB,
                location = "Pune, Maharashtra", mode = "On-site",
                description = "Perform 3D parametric chassis modeling, crashworthiness simulations, and finite element stress analysis (FEA) on commercial and passenger EV platforms using CATIA and ANSYS.",
                stipend = "₹6.0 LPA", experience = "Fresher / 0-1 Years", status = OpportunityStatus.OPEN,
                postedBy = recruiter, minSkillLevel = 65,
                requiredSkills = mutableListOf("CATIA", "SolidWorks", "FEA", "Thermodynamics", "Materials Science"),
                preferredSkills = mutableListOf("ANSYS", "GD&T", "Automotive Design")
            ))
            opps.save(Opportunity(
                title = "Robotics & Manufacturing Automation Intern",
                company = "Titan Engineering and Automation (TEAL)", type = OpportunityType.INTERNSHIP,
                location = "Hosur, Tamil Nadu", mode = "On-site",
                description = "Assist in tooling design, CNC programming, robotic arm trajectory planning, and assembly fixture automation for precision aerospace and medical assembly lines.",
                stipend = "₹20,000 / month", experience = "Fresher", status = OpportunityStatus.OPEN,
                postedBy = recruiter, minSkillLevel = 60,
                requiredSkills = mutableListOf("Manufacturing", "Robotics", "CAD/CAM", "Sensors"),
                preferredSkills = mutableListOf("PLC", "Pneumatics", "Mechatronics")
            ))

            // Civil Engineering
            opps.save(Opportunity(
                title = "Junior Structural Design Engineer",
                company = "Larsen & Toubro (L&T) Construction", type = OpportunityType.JOB,
                location = "Chennai, Tamil Nadu", mode = "On-site",
                description = "Carry out structural analysis and detailing for elevated metro corridors and precast concrete bridge structures using STAAD.Pro and ETABS as per Indian Standard Codes (IS 456, IS 1893).",
                stipend = "₹5.8 LPA", experience = "0-2 Years", status = OpportunityStatus.OPEN,
                postedBy = recruiter, minSkillLevel = 64,
                requiredSkills = mutableListOf("Structural Analysis", "AutoCAD", "STAAD.Pro", "Concrete Technology"),
                preferredSkills = mutableListOf("ETABS", "Revit", "BIM")
            ))
            opps.save(Opportunity(
                title = "Site Engineering & Surveying Intern",
                company = "Afcons Infrastructure Limited", type = OpportunityType.INTERNSHIP,
                location = "Kochi, Kerala", mode = "On-site",
                description = "Learn modern digital total station surveying, GPS leveling, quality testing of concrete slump and aggregates, and contractor site execution oversight for port expansion works.",
                stipend = "₹18,000 / month", experience = "Fresher", status = OpportunityStatus.OPEN,
                postedBy = recruiter, minSkillLevel = 58,
                requiredSkills = mutableListOf("Surveying", "AutoCAD", "Concrete Technology", "Geotechnical"),
                preferredSkills = mutableListOf("Total Station", "Quality Control")
            ))

            // Chemical Engineering
            opps.save(Opportunity(
                title = "Process Engineering Trainee",
                company = "Reliance Industries (Jamnagar Refinery)", type = OpportunityType.JOB,
                location = "Jamnagar, Gujarat", mode = "On-site",
                description = "Monitor distillation column hydraulics, heat exchanger networks, and mass balance data. Simulate continuous catalytic cracking units with Aspen Plus / HYSYS.",
                stipend = "₹7.5 LPA", experience = "0-1 Years", status = OpportunityStatus.OPEN,
                postedBy = recruiter, minSkillLevel = 65,
                requiredSkills = mutableListOf("Chemical Process", "Heat Transfer", "Mass Transfer", "Fluid Mechanics"),
                preferredSkills = mutableListOf("Aspen Plus", "Process Safety", "HYSYS")
            ))

            // Biotechnology
            opps.save(Opportunity(
                title = "Bioprocess Development & Upstream Intern",
                company = "Biocon Biologics", type = OpportunityType.INTERNSHIP,
                location = "Bengaluru, Karnataka", mode = "On-site",
                description = "Support mammalian cell culture operations, bioreactor parameter monitoring, media optimization, and downstream chromatography protein purification in a cGMP pilot plant.",
                stipend = "₹22,000 / month", experience = "Fresher / M.Sc / B.Tech", status = OpportunityStatus.OPEN,
                postedBy = recruiter, minSkillLevel = 62,
                requiredSkills = mutableListOf("Biotechnology", "Bioprocess", "Cell Culture", "Bioinformatics"),
                preferredSkills = mutableListOf("Chromatography", "Fermentation", "cGMP")
            ))

            // Aerospace Engineering
            opps.save(Opportunity(
                title = "Aerodynamics & Propulsion Trainee",
                company = "Skyroot Aerospace", type = OpportunityType.JOB,
                location = "Hyderabad, Telangana", mode = "On-site",
                description = "Perform computational fluid dynamics (CFD) aerodynamic simulations and stage separation analyses for small satellite launch vehicles using ANSYS Fluent and OpenFOAM.",
                stipend = "₹8.0 LPA", experience = "0-2 Years", status = OpportunityStatus.OPEN,
                postedBy = recruiter, minSkillLevel = 70,
                requiredSkills = mutableListOf("Aerodynamics", "CFD", "Propulsion", "Flight Mechanics"),
                preferredSkills = mutableListOf("OpenFOAM", "ANSYS Fluent", "MATLAB")
            ))

            // Mechatronics & Instrumentation
            opps.save(Opportunity(
                title = "Industrial Automation & Robotics Engineer",
                company = "Honeywell Automation India", type = OpportunityType.JOB,
                location = "Pune, Maharashtra", mode = "Hybrid",
                description = "Configure Distributed Control Systems (DCS), safety instrumented systems (SIS), and HART/Fieldbus transmitters for manufacturing plants and continuous process facilities.",
                stipend = "₹7.0 LPA", experience = "0-2 Years", status = OpportunityStatus.OPEN,
                postedBy = recruiter, minSkillLevel = 65,
                requiredSkills = mutableListOf("Instrumentation", "DCS", "PLC", "Control Systems", "Sensors"),
                preferredSkills = mutableListOf("SCADA", "Safety Systems", "Modbus")
            ))
        }

        // ── 7. Seed Courses (independent of users) ────────────────────────────
        if (courses.count() == 0L) {
            listOf(
                Course(title = "Production Spring Boot 3 & Microservices", category = "Backend",
                    provider = "SkillBridge Academy", duration = "4 weeks", difficulty = "Intermediate",
                    skillTag = "Spring Boot", rating = 4.9, enrolledCount = 2340,
                    description = "Master Spring Boot 3, Spring Security JWT, JPA Hibernate, and RESTful API architecture with Docker.",
                    url = "https://skillbridge.ai/courses/spring-boot-3"),
                Course(title = "Docker Containerization & Kubernetes", category = "DevOps",
                    provider = "Cloud Training Institute", duration = "3 weeks", difficulty = "Intermediate",
                    skillTag = "Docker", rating = 4.8, enrolledCount = 1820,
                    description = "Build Docker containers, configure Docker Compose, and deploy microservices on Kubernetes.",
                    url = "https://skillbridge.ai/courses/docker-k8s"),
                Course(title = "Applied Machine Learning & Vector AI", category = "AI/ML",
                    provider = "AI Research Hub", duration = "5 weeks", difficulty = "Advanced",
                    skillTag = "Machine Learning", rating = 4.9, enrolledCount = 3120,
                    description = "Hands-on ML with Scikit-learn, vector embeddings, RAG architectures, and model deployment.",
                    url = "https://skillbridge.ai/courses/applied-ml"),
                Course(title = "Advanced SQL & Database Performance Tuning", category = "Database",
                    provider = "Data Engineering Lab", duration = "2 weeks", difficulty = "Intermediate",
                    skillTag = "SQL", rating = 4.7, enrolledCount = 1650,
                    description = "Optimize complex JOINs, indexes, query plans, and transactional consistency.",
                    url = "https://skillbridge.ai/courses/sql-advanced"),
                Course(title = "React 19 & Modern Web Architecture", category = "Frontend",
                    provider = "Web Dev Academy", duration = "3 weeks", difficulty = "Intermediate",
                    skillTag = "React", rating = 4.8, enrolledCount = 2100,
                    description = "Build interactive SPAs with React 19, custom hooks, React Query, and modern state management.",
                    url = "https://skillbridge.ai/courses/react-19"),
                Course(title = "Python for Data Science & Engineering", category = "Technical",
                    provider = "Data Science Hub", duration = "4 weeks", difficulty = "Beginner",
                    skillTag = "Python", rating = 4.8, enrolledCount = 4500,
                    description = "Master Python, Pandas, NumPy, and visualization libraries for data analysis and ML.",
                    url = "https://skillbridge.ai/courses/python-ds"),
                Course(title = "System Design for Senior Engineers", category = "Technical",
                    provider = "Arch Academy", duration = "3 weeks", difficulty = "Advanced",
                    skillTag = "System Design", rating = 4.9, enrolledCount = 1890,
                    description = "Scalability, load balancing, databases, caching, CAP theorem — everything for senior roles.",
                    url = "https://skillbridge.ai/courses/system-design"),
                Course(title = "AWS Cloud Practitioner to Solutions Architect", category = "DevOps",
                    provider = "Cloud Mastery", duration = "5 weeks", difficulty = "Intermediate",
                    skillTag = "AWS", rating = 4.7, enrolledCount = 2780,
                    description = "EC2, S3, RDS, Lambda, VPC, and IAM — from practitioner to associate level.",
                    url = "https://skillbridge.ai/courses/aws"),
                Course(title = "Generative AI & LLM Applications", category = "AI/ML",
                    provider = "AI Innovation Lab", duration = "4 weeks", difficulty = "Advanced",
                    skillTag = "Generative AI", rating = 5.0, enrolledCount = 5600,
                    description = "Build RAG applications, fine-tune LLMs, and deploy AI-powered APIs in production.",
                    url = "https://skillbridge.ai/courses/genai"),
                Course(title = "Git & GitHub for Professional Developers", category = "Tools",
                    provider = "DevTools Academy", duration = "1 week", difficulty = "Beginner",
                    skillTag = "Git", rating = 4.6, enrolledCount = 3200,
                    description = "Master branching strategies, PR workflows, GitHub Actions, and code review best practices.",
                    url = "https://skillbridge.ai/courses/git-pro"),
                Course(title = "Linux Administration & Shell Scripting", category = "DevOps",
                    provider = "SysAdmin Pro", duration = "2 weeks", difficulty = "Beginner",
                    skillTag = "Linux", rating = 4.7, enrolledCount = 1100,
                    description = "File system, process management, shell scripting, networking, and server administration.",
                    url = "https://skillbridge.ai/courses/linux"),
                Course(title = "NLP & Text Processing with Python", category = "AI/ML",
                    provider = "NLP Research Hub", duration = "3 weeks", difficulty = "Advanced",
                    skillTag = "NLP", rating = 4.8, enrolledCount = 980,
                    description = "Tokenization, embeddings, transformers, sentiment analysis, and text generation.",
                    url = "https://skillbridge.ai/courses/nlp")
            ).forEach { courses.save(it) }
        }
    }
}
