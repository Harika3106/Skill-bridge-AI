-- ============================================================================
-- SkillBridge AI – Universal Engineering Competency Platform Database Schema
-- Target Database: MySQL 8.x / MariaDB 10.5+ / H2 (MySQL Mode)
-- Engine: InnoDB | Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `skillbridge` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `skillbridge`;

SET FOREIGN_KEY_CHECKS = 0;

-- 1. Users and RBAC
CREATE TABLE IF NOT EXISTS `users` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `email` VARCHAR(191) NOT NULL UNIQUE,
    `password` VARCHAR(255) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `role` VARCHAR(30) NOT NULL DEFAULT 'STUDENT',
    `department` VARCHAR(50) DEFAULT 'CSE',
    `organization` VARCHAR(150),
    `phone` VARCHAR(25),
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_users_email` (`email`),
    INDEX `idx_users_role` (`role`),
    INDEX `idx_users_department` (`department`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Engineering Branches (Universal Multi-Discipline Support)
CREATE TABLE IF NOT EXISTS `branches` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `code` VARCHAR(20) NOT NULL UNIQUE,
    `name` VARCHAR(120) NOT NULL,
    `category` VARCHAR(60) NOT NULL,
    `description` TEXT,
    `core_subjects` TEXT NOT NULL,
    `is_default` BOOLEAN DEFAULT TRUE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_branches_code` (`code`),
    INDEX `idx_branches_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Resumes Intelligence
CREATE TABLE IF NOT EXISTS `resumes` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `user_id` BIGINT NOT NULL,
    `file_name` VARCHAR(255) NOT NULL,
    `detected_branch` VARCHAR(50),
    `detected_degree` VARCHAR(100),
    `college` VARCHAR(150),
    `cgpa` VARCHAR(20),
    `graduation_year` VARCHAR(10),
    `experience_years` DOUBLE DEFAULT 0.0,
    `raw_extracted_text` LONGTEXT,
    `parsed_json` LONGTEXT,
    `uploaded_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    INDEX `idx_resumes_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Resume Skill Claims (Evidence Citation Grounded)
CREATE TABLE IF NOT EXISTS `resume_skill_claims` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `resume_id` BIGINT,
    `student_id` BIGINT NOT NULL,
    `skill` VARCHAR(100) NOT NULL,
    `category` VARCHAR(50) NOT NULL DEFAULT 'TECHNICAL_SKILL',
    `claimed_experience_years` DOUBLE DEFAULT 0.0,
    `source_context_snippet` TEXT,
    `verification_status` VARCHAR(40) NOT NULL DEFAULT 'NEEDS_VERIFICATION',
    `initial_score` DOUBLE DEFAULT NULL,
    `demonstrated_score` DOUBLE DEFAULT NULL,
    `demonstrated_level` VARCHAR(40) DEFAULT 'UNASSESSED',
    `verification_notes` TEXT,
    `verified_at` TIMESTAMP NULL DEFAULT NULL,
    FOREIGN KEY (`resume_id`) REFERENCES `resumes` (`id`) ON DELETE SET NULL,
    FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    INDEX `idx_claims_student` (`student_id`),
    INDEX `idx_claims_skill` (`skill`),
    INDEX `idx_claims_status` (`verification_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Universal Question Bank (Non-Repeating Architecture)
CREATE TABLE IF NOT EXISTS `question_bank` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `question_code` VARCHAR(50) NOT NULL UNIQUE,
    `section` VARCHAR(60) NOT NULL,
    `branch_code` VARCHAR(20) DEFAULT NULL,
    `target_skill` VARCHAR(100) DEFAULT NULL,
    `topic` VARCHAR(100) NOT NULL,
    `difficulty` VARCHAR(30) NOT NULL DEFAULT 'INTERMEDIATE',
    `question_type` VARCHAR(30) NOT NULL DEFAULT 'MCQ',
    `prompt` TEXT NOT NULL,
    `options_json` TEXT NOT NULL,
    `correct_answer` VARCHAR(255) NOT NULL,
    `explanation` TEXT,
    `time_limit_seconds` INT DEFAULT 90,
    `score_weight` INT DEFAULT 10,
    `semantic_hash` VARCHAR(64) NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_qbank_section` (`section`),
    INDEX `idx_qbank_branch` (`branch_code`),
    INDEX `idx_qbank_skill` (`target_skill`),
    INDEX `idx_qbank_hash` (`semantic_hash`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Candidate Question History (Strict Anti-Repetition Engine)
CREATE TABLE IF NOT EXISTS `candidate_question_history` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `student_id` BIGINT NOT NULL,
    `question_id` BIGINT NOT NULL,
    `question_code` VARCHAR(50) NOT NULL,
    `semantic_hash` VARCHAR(64) NOT NULL,
    `branch_code` VARCHAR(20),
    `skill` VARCHAR(100),
    `served_in_session_code` VARCHAR(50),
    `answered_correctly` BOOLEAN DEFAULT FALSE,
    `served_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    FOREIGN KEY (`question_id`) REFERENCES `question_bank` (`id`) ON DELETE CASCADE,
    INDEX `idx_cqh_student` (`student_id`),
    INDEX `idx_cqh_qcode` (`question_code`),
    INDEX `idx_cqh_hash` (`semantic_hash`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Assessment Sessions
CREATE TABLE IF NOT EXISTS `universal_assessment_sessions` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `session_code` VARCHAR(50) NOT NULL UNIQUE,
    `student_id` BIGINT NOT NULL,
    `assessment_type` VARCHAR(40) NOT NULL,
    `branch_code` VARCHAR(20) NOT NULL,
    `target_skills_json` TEXT,
    `total_questions` INT DEFAULT 0,
    `completed_questions` INT DEFAULT 0,
    `overall_score` DOUBLE DEFAULT 0.0,
    `status` VARCHAR(30) DEFAULT 'IN_PROGRESS',
    `started_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `completed_at` TIMESTAMP NULL DEFAULT NULL,
    FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    INDEX `idx_sessions_code` (`session_code`),
    INDEX `idx_sessions_student` (`student_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Assessment Answers
CREATE TABLE IF NOT EXISTS `assessment_answers` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `session_id` BIGINT NOT NULL,
    `question_code` VARCHAR(50) NOT NULL,
    `selected_answer` TEXT NOT NULL,
    `is_correct` BOOLEAN NOT NULL DEFAULT FALSE,
    `score_awarded` DOUBLE DEFAULT 0.0,
    `time_spent_seconds` INT DEFAULT 0,
    `answered_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`session_id`) REFERENCES `universal_assessment_sessions` (`id`) ON DELETE CASCADE,
    INDEX `idx_answers_session` (`session_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Coding Problems & Controlled Families
CREATE TABLE IF NOT EXISTS `coding_problems` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `problem_code` VARCHAR(50) NOT NULL UNIQUE,
    `title` VARCHAR(150) NOT NULL,
    `branch_category` VARCHAR(60) NOT NULL,
    `family_id` VARCHAR(50) NOT NULL,
    `variation_index` INT DEFAULT 1,
    `supported_languages` VARCHAR(255) NOT NULL,
    `difficulty` VARCHAR(30) NOT NULL DEFAULT 'MEDIUM',
    `description` TEXT NOT NULL,
    `input_format` TEXT,
    `output_format` TEXT,
    `constraints` TEXT,
    `sample_input` TEXT,
    `sample_output` TEXT,
    `starter_codes_json` TEXT,
    `test_cases_json` TEXT NOT NULL,
    `time_limit_ms` INT DEFAULT 2000,
    `memory_limit_mb` INT DEFAULT 256,
    INDEX `idx_coding_family` (`family_id`, `variation_index`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Coding Submissions & Multi-Factor Evaluations
CREATE TABLE IF NOT EXISTS `coding_submissions` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `student_id` BIGINT NOT NULL,
    `problem_id` BIGINT NOT NULL,
    `language` VARCHAR(30) NOT NULL,
    `source_code` LONGTEXT NOT NULL,
    `passed_test_cases` INT DEFAULT 0,
    `total_test_cases` INT DEFAULT 0,
    `correctness_percent` DOUBLE DEFAULT 0.0,
    `code_quality_percent` DOUBLE DEFAULT 0.0,
    `efficiency_percent` DOUBLE DEFAULT 0.0,
    `final_score` DOUBLE DEFAULT 0.0,
    `execution_verdict` VARCHAR(40) DEFAULT 'EVALUATED',
    `detailed_results_json` TEXT,
    `submitted_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    FOREIGN KEY (`problem_id`) REFERENCES `coding_problems` (`id`) ON DELETE CASCADE,
    INDEX `idx_cod_sub_student` (`student_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Skill Mastery Matrix (Multi-Factor Radar & Historical Evidence)
CREATE TABLE IF NOT EXISTS `skill_mastery_records` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `student_id` BIGINT NOT NULL,
    `skill` VARCHAR(100) NOT NULL,
    `category` VARCHAR(50) DEFAULT 'TECHNICAL',
    `knowledge_score` DOUBLE DEFAULT 0.0,
    `practical_score` DOUBLE DEFAULT 0.0,
    `problem_solving_score` DOUBLE DEFAULT 0.0,
    `coding_score` DOUBLE DEFAULT 0.0,
    `scenario_score` DOUBLE DEFAULT 0.0,
    `consistency_score` DOUBLE DEFAULT 0.0,
    `initial_score` DOUBLE DEFAULT 0.0,
    `current_score` DOUBLE DEFAULT 0.0,
    `growth_percent` DOUBLE DEFAULT 0.0,
    `mastery_level` VARCHAR(40) DEFAULT 'BEGINNER',
    `verification_status` VARCHAR(40) DEFAULT 'NEEDS_VERIFICATION',
    `evidence_count` INT DEFAULT 0,
    `last_assessed_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    INDEX `idx_mastery_student` (`student_id`),
    INDEX `idx_mastery_skill` (`skill`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Full Skill Adaptive Training Tracks
CREATE TABLE IF NOT EXISTS `skill_training_tracks` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `student_id` BIGINT NOT NULL,
    `skill` VARCHAR(100) NOT NULL,
    `initial_level` INT DEFAULT 30,
    `current_level` INT DEFAULT 30,
    `target_level` INT DEFAULT 85,
    `track_depth` VARCHAR(40) DEFAULT 'FOUNDATION_TO_ADVANCED',
    `modules_json` LONGTEXT,
    `completed_count` INT DEFAULT 0,
    `total_modules` INT DEFAULT 2,
    `practice_completed_count` INT DEFAULT 0,
    `is_ready_for_retest` BOOLEAN DEFAULT FALSE,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    INDEX `idx_train_student` (`student_id`),
    INDEX `idx_train_skill` (`skill`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. AI Technical Interviews
CREATE TABLE IF NOT EXISTS `ai_interview_sessions` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `student_id` BIGINT NOT NULL,
    `project_name` VARCHAR(150),
    `technologies_used` VARCHAR(255),
    `claimed_role` VARCHAR(100),
    `questions_json` LONGTEXT NOT NULL,
    `answers_json` LONGTEXT,
    `overall_score` DOUBLE DEFAULT 0.0,
    `performance_tier` VARCHAR(40) DEFAULT 'PENDING',
    `architecture_depth` DOUBLE DEFAULT 0.0,
    `trade_off_awareness` DOUBLE DEFAULT 0.0,
    `practical_contribution` DOUBLE DEFAULT 0.0,
    `strengths_json` TEXT,
    `improvement_areas_json` TEXT,
    `examiner_notes` TEXT,
    `conducted_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    INDEX `idx_interview_student` (`student_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Digital Skill Passports & Public Verification
CREATE TABLE IF NOT EXISTS `digital_skill_passports` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `report_id` VARCHAR(50) NOT NULL UNIQUE,
    `student_id` BIGINT NOT NULL,
    `branch_code` VARCHAR(20) NOT NULL,
    `overall_readiness_score` DOUBLE DEFAULT 0.0,
    `competency_tier` VARCHAR(40) DEFAULT 'DEVELOPING',
    `security_hash` VARCHAR(64) NOT NULL,
    `top_careers_json` TEXT,
    `issued_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    INDEX `idx_passport_report` (`report_id`),
    INDEX `idx_passport_student` (`student_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
