package com.skillbridge.repository

import com.skillbridge.model.*
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Modifying
import org.springframework.data.jpa.repository.Query
import org.springframework.stereotype.Repository
import org.springframework.transaction.annotation.Transactional

@Repository
interface UserRepository : JpaRepository<User, Long> {
    fun findByEmail(email: String): User?
    fun findByPhone(phone: String): User?
    fun findByRole(role: Role): List<User>
    fun countByRole(role: Role): Long
}

@Repository
interface PhoneOtpRepository : JpaRepository<PhoneOtp, Long> {
    fun findByPhoneNumber(phoneNumber: String): PhoneOtp?
}

@Repository
interface SkillRepository : JpaRepository<StudentSkill, Long> {
    fun findByStudent(student: User): List<StudentSkill>
    fun findByStudentAndSkillIgnoreCase(student: User, skill: String): StudentSkill?
    fun findByStudentOrderByLevelDesc(student: User): List<StudentSkill>

    @Transactional
    @Modifying
    fun deleteByStudentAndId(student: User, id: Long)
}

@Repository
interface SkillEvidenceRepository : JpaRepository<SkillEvidence, Long> {
    fun findBySkill(skill: StudentSkill): List<SkillEvidence>
    fun findByStudent(student: User): List<SkillEvidence>
    fun findBySkillAndStudent(skill: StudentSkill, student: User): List<SkillEvidence>
}

@Repository
interface CareerGoalRepository : JpaRepository<CareerGoal, Long> {
    fun findByStudentAndIsActiveTrue(student: User): CareerGoal?
    fun findByStudent(student: User): List<CareerGoal>
}

@Repository
interface RoadmapRepository : JpaRepository<RoadmapSprint, Long> {
    fun findByStudentOrderByWeekNumberAsc(student: User): List<RoadmapSprint>
    fun findByStudentAndStatus(student: User, status: SprintStatus): List<RoadmapSprint>
    fun findFirstByStudentAndStatusOrderByWeekNumberAsc(student: User, status: SprintStatus): RoadmapSprint?
    fun deleteByStudent(student: User)
}

@Repository
interface OpportunityRepository : JpaRepository<Opportunity, Long> {
    fun findAllByOrderByCreatedAtDesc(): List<Opportunity>
    fun findByStatusOrderByCreatedAtDesc(status: OpportunityStatus): List<Opportunity>
    fun findByPostedByOrderByCreatedAtDesc(postedBy: User): List<Opportunity>
    fun findByTypeOrderByCreatedAtDesc(type: OpportunityType): List<Opportunity>
}

@Repository
interface ApplicationRepository : JpaRepository<Application, Long> {
    fun findByStudentOrderByAppliedAtDesc(student: User): List<Application>
    fun findByOpportunityOrderByAppliedAtDesc(opportunity: Opportunity): List<Application>
    fun findByOpportunityAndStatus(opportunity: Opportunity, status: ApplicationStatus): List<Application>
    fun findByOpportunityIdAndStudentId(opportunityId: Long, studentId: Long): Application?
    fun countByOpportunity(opportunity: Opportunity): Long
    fun countByOpportunityAndStatus(opportunity: Opportunity, status: ApplicationStatus): Long
    fun countByStudent(student: User): Long
    fun countByStudentAndStatus(student: User, status: ApplicationStatus): Long
}

@Repository
interface NotificationRepository : JpaRepository<Notification, Long> {
    fun findByUserOrderByCreatedAtDesc(user: User): List<Notification>
    fun findByUserAndReadFlagFalse(user: User): List<Notification>
    fun countByUserAndReadFlagFalse(user: User): Long
}

@Repository
interface ResumeRepository : JpaRepository<Resume, Long> {
    fun findByStudentOrderByUploadedAtDesc(student: User): List<Resume>
    fun findFirstByStudentOrderByUploadedAtDesc(student: User): Resume?
}

@Repository
interface CourseRepository : JpaRepository<Course, Long> {
    fun findBySkillTagIgnoreCase(skillTag: String): List<Course>
    fun findByCategoryIgnoreCase(category: String): List<Course>
    fun findBySkillTagIgnoreCaseIn(skillTags: List<String>): List<Course>
}

@Repository
interface AuditEventRepository : JpaRepository<AuditEvent, Long> {
    fun findTop100ByOrderByCreatedAtDesc(): List<AuditEvent>
    fun findByActorEmailOrderByCreatedAtDesc(actorEmail: String): List<AuditEvent>
    fun findByActionOrderByCreatedAtDesc(action: String): List<AuditEvent>
}
