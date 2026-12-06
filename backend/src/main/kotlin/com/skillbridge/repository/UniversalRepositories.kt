package com.skillbridge.repository

import com.skillbridge.model.*
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.stereotype.Repository

@Repository
interface EngineeringBranchRepository : JpaRepository<EngineeringBranch, Long> {
    fun findByCodeIgnoreCase(code: String): EngineeringBranch?
    fun findAllByOrderByIsDefaultDescNameAsc(): List<EngineeringBranch>
}

@Repository
interface ResumeSkillClaimRepository : JpaRepository<ResumeSkillClaim, Long> {
    fun findByStudent(student: User): List<ResumeSkillClaim>
    fun findByStudentAndSkillIgnoreCase(student: User, skill: String): ResumeSkillClaim?
    fun findByResume(resume: Resume): List<ResumeSkillClaim>
    fun countByVerificationStatus(status: ClaimVerificationStatus): Long
}

@Repository
interface QuestionBankRepository : JpaRepository<QuestionBankItem, Long> {
    fun findByQuestionCode(questionCode: String): QuestionBankItem?
    
    // Find questions by branch code or universal (null branchCode)
    fun findByBranchCodeOrBranchCodeIsNull(branchCode: String): List<QuestionBankItem>
    
    fun findByBranchCode(branchCode: String): List<QuestionBankItem>
    
    fun findByBranchCodeIsNull(): List<QuestionBankItem>

    fun findBySkillIgnoreCase(skill: String): List<QuestionBankItem>
    
    fun findBySection(section: String): List<QuestionBankItem>
}

@Repository
interface CandidateQuestionHistoryRepository : JpaRepository<CandidateQuestionHistory, Long> {
    fun findByStudent(student: User): List<CandidateQuestionHistory>
    
    @Query("SELECT h.questionCode FROM CandidateQuestionHistory h WHERE h.student.id = :studentId")
    fun findAttemptedQuestionCodes(studentId: Long): List<String>
    
    @Query("SELECT h.semanticHash FROM CandidateQuestionHistory h WHERE h.student.id = :studentId")
    fun findAttemptedSemanticHashes(studentId: Long): List<String>
    
    @Query("SELECT h.problemFamily FROM CandidateQuestionHistory h WHERE h.student.id = :studentId")
    fun findAttemptedProblemFamilies(studentId: Long): List<String>
}

@Repository
interface CodingProblemRepository : JpaRepository<CodingProblem, Long> {
    fun findByProblemCode(problemCode: String): CodingProblem?
    fun findByBranchCategoryOrBranchCategory(category1: String, category2: String): List<CodingProblem>
    fun findByFamilyId(familyId: String): List<CodingProblem>
    fun findByFamilyIdAndVariationIndex(familyId: String, variationIndex: Int): CodingProblem?
}

@Repository
interface CodingSubmissionRepository : JpaRepository<CodingSubmission, Long> {
    fun findByStudentOrderBySubmittedAtDesc(student: User): List<CodingSubmission>
    fun findByStudentAndProblemCodeOrderBySubmittedAtDesc(student: User, problemCode: String): List<CodingSubmission>
}

@Repository
interface UniversalAssessmentSessionRepository : JpaRepository<UniversalAssessmentSession, Long> {
    fun findBySessionCode(sessionCode: String): UniversalAssessmentSession?
    fun findByStudentOrderByStartedAtDesc(student: User): List<UniversalAssessmentSession>
    fun countByStatus(status: SessionStatus): Long
    fun countByAssessmentType(type: AssessmentType): Long
}

@Repository
interface AssessmentAnswerRepository : JpaRepository<AssessmentAnswer, Long> {
    fun findBySession(session: UniversalAssessmentSession): List<AssessmentAnswer>
}

@Repository
interface SkillMasteryRecordRepository : JpaRepository<SkillMasteryRecord, Long> {
    fun findByStudent(student: User): List<SkillMasteryRecord>
    fun findByStudentAndSkillIgnoreCase(student: User, skill: String): SkillMasteryRecord?
    fun findByStudentOrderByCurrentScoreDesc(student: User): List<SkillMasteryRecord>
    fun findByMasteryLevel(masteryLevel: String): List<SkillMasteryRecord>
}

@Repository
interface SkillTrainingTrackRepository : JpaRepository<SkillTrainingTrack, Long> {
    fun findByStudent(student: User): List<SkillTrainingTrack>
    fun findByStudentAndSkillIgnoreCase(student: User, skill: String): SkillTrainingTrack?
}

@Repository
interface AiInterviewSessionRepository : JpaRepository<AiInterviewSession, Long> {
    fun findByStudentOrderByCreatedAtDesc(student: User): List<AiInterviewSession>
}

@Repository
interface DigitalSkillPassportRepository : JpaRepository<DigitalSkillPassport, Long> {
    fun findByReportId(reportId: String): DigitalSkillPassport?
    fun findByStudent(student: User): DigitalSkillPassport?
}
