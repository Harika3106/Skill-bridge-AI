package com.skillbridge.model

import com.fasterxml.jackson.annotation.JsonIgnore
import com.fasterxml.jackson.annotation.JsonIgnoreProperties
import jakarta.persistence.*
import java.time.Instant

// ─── Core Enums ────────────────────────────────────────────────────────────────

enum class Role { STUDENT, INDUSTRY, ACADEMICIAN, INSTITUTION, ADMIN }
enum class OpportunityType { JOB, INTERNSHIP, PROJECT, FDP, WORKSHOP }
enum class OpportunityStatus { OPEN, CLOSED, PAUSED, DRAFT }
enum class ApplicationStatus { APPLIED, UNDER_REVIEW, SHORTLISTED, INTERVIEW, SELECTED, REJECTED }
enum class NotificationType { OPPORTUNITY, APPLICATION, SYSTEM, LEARNING }
enum class TrustLevel { SELF_DECLARED, ASSESSED, PROJECT_EVIDENCED, MENTOR_VERIFIED, INSTITUTION_VERIFIED }
enum class EvidenceType { PROJECT_LINK, CERTIFICATE, ASSESSMENT_SCORE, RESUME_EXTRACT, MENTOR_NOTE, UPLOADED_FILE }
enum class ProfileVisibility { PUBLIC, RECRUITERS_ONLY, PRIVATE }
enum class SprintStatus { PLANNED, IN_PROGRESS, COMPLETED, SKIPPED }
enum class WorkPreference { REMOTE, HYBRID, ON_SITE, ANY }

// ─── User ──────────────────────────────────────────────────────────────────────

@Entity
@Table(name = "users")
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class User(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @Column(nullable = false, unique = true) var email: String = "",
    @Column(nullable = false) @JsonIgnore var password: String = "",
    @Column(nullable = false) var name: String = "",
    @Enumerated(EnumType.STRING) @Column(nullable = false) var role: Role = Role.STUDENT,
    var phone: String? = null,
    var phoneVerified: Boolean = false,
    var headline: String? = null,
    @Column(length = 2000) var bio: String? = null,
    var location: String? = null,
    var organization: String? = null,
    var department: String? = null,
    var githubUrl: String? = null,
    var linkedinUrl: String? = null,
    var avatarInitials: String? = null,
    var profileCompletion: Int = 35,
    @Enumerated(EnumType.STRING) var profileVisibility: ProfileVisibility = ProfileVisibility.RECRUITERS_ONLY,
    var aiConsentGiven: Boolean = false,
    var aiConsentAt: Instant? = null,
    var createdAt: Instant = Instant.now()
)

// ─── Phone OTP Entity ──────────────────────────────────────────────────────────

@Entity
@Table(name = "phone_otps")
class PhoneOtp(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @Column(nullable = false, unique = true) var phoneNumber: String = "",
    @Column(nullable = false) var otpHash: String = "",
    @Column(nullable = false) var expiresAt: Instant = Instant.now(),
    var attempts: Int = 0,
    var verified: Boolean = false,
    var lastSentAt: Instant = Instant.now(),
    var createdAt: Instant = Instant.now()
)

// ─── Student Skills with Trust + Evidence ─────────────────────────────────────

@Entity
@Table(name = "student_skills")
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class StudentSkill(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id")
    @JsonIgnore var student: User? = null,
    @Column(nullable = false) var skill: String = "",
    var level: Int = 50, // 0-100
    var category: String = "Technical",
    @Enumerated(EnumType.STRING) var trustLevel: TrustLevel = TrustLevel.SELF_DECLARED,
    var verified: Boolean = false,
    var verifiedBy: String? = null,
    var confidenceScore: Int = 50, // internal confidence 0-100
    var lastEvidenced: Instant? = null,
    var yearsExperience: Double = 0.0,
    var createdAt: Instant = Instant.now()
)

// ─── Skill Evidence Portfolio ──────────────────────────────────────────────────

@Entity
@Table(name = "skill_evidence")
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class SkillEvidence(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "skill_id")
    @JsonIgnore var skill: StudentSkill? = null,
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id")
    @JsonIgnore var student: User? = null,
    @Enumerated(EnumType.STRING) var type: EvidenceType = EvidenceType.PROJECT_LINK,
    var title: String = "",
    @Column(length = 2000) var description: String? = null,
    var url: String? = null,
    var score: Int? = null, // e.g. assessment score
    var verifiedByMentor: Boolean = false,
    var mentorEmail: String? = null,
    var createdAt: Instant = Instant.now()
)

// ─── Career Goal / Digital Twin Core ──────────────────────────────────────────

@Entity
@Table(name = "career_goals")
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class CareerGoal(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id")
    @JsonIgnore var student: User? = null,
    var targetRole: String = "",
    var targetTimeline: String = "6 months", // e.g. "3 months", "6 months", "1 year"
    var weeklyHoursAvailable: Int = 10,
    @Column(length = 1000) var careerInterests: String? = null, // comma-separated
    var targetLocation: String? = null,
    @Enumerated(EnumType.STRING) var workPreference: WorkPreference = WorkPreference.ANY,
    var salaryExpectation: String? = null,
    var isActive: Boolean = true,
    var createdAt: Instant = Instant.now(),
    var updatedAt: Instant = Instant.now()
)

// ─── Adaptive Career Roadmap Sprints ──────────────────────────────────────────

@Entity
@Table(name = "roadmap_sprints")
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class RoadmapSprint(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id")
    @JsonIgnore var student: User? = null,
    var weekNumber: Int = 1,
    var sprintTitle: String = "",
    var targetSkill: String = "",
    @Column(length = 4000) var learningTask: String = "",
    @Column(length = 2000) var portfolioTask: String = "",
    @Column(length = 2000) var assessmentTask: String = "",
    @Column(length = 2000) var applicationTask: String = "",
    var estimatedHours: Int = 10,
    var skillImpactDelta: Int = 5, // expected skill level improvement
    @Enumerated(EnumType.STRING) var status: SprintStatus = SprintStatus.PLANNED,
    var completedAt: Instant? = null,
    var createdAt: Instant = Instant.now()
)

// ─── Opportunities ─────────────────────────────────────────────────────────────

@Entity
@Table(name = "opportunities")
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class Opportunity(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @Column(nullable = false) var title: String = "",
    var company: String = "",
    @Enumerated(EnumType.STRING) var type: OpportunityType = OpportunityType.INTERNSHIP,
    var location: String = "India",
    var mode: String = "Hybrid",
    @Column(length = 4000) var description: String = "",
    var stipend: String? = null,
    var experience: String? = null,
    @Enumerated(EnumType.STRING) var status: OpportunityStatus = OpportunityStatus.OPEN,
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "posted_by")
    @JsonIgnore var postedBy: User? = null,
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "opportunity_required_skills", joinColumns = [JoinColumn(name = "opportunity_id")])
    @Column(name = "skill") var requiredSkills: MutableList<String> = mutableListOf(),
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "opportunity_preferred_skills", joinColumns = [JoinColumn(name = "opportunity_id")])
    @Column(name = "skill") var preferredSkills: MutableList<String> = mutableListOf(),
    var minSkillLevel: Int = 60, // minimum level for must-have skills
    var deadline: Instant? = null,
    var createdAt: Instant = Instant.now()
)

// ─── Applications ──────────────────────────────────────────────────────────────

@Entity
@Table(name = "applications")
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class Application(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id")
    @JsonIgnore var student: User? = null,
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "opportunity_id")
    @JsonIgnoreProperties("postedBy", "requiredSkills", "preferredSkills")
    var opportunity: Opportunity? = null,
    @Enumerated(EnumType.STRING) var status: ApplicationStatus = ApplicationStatus.APPLIED,
    @Column(length = 2000) var applicantNotes: String? = null,
    var matchScore: Int? = null, // computed at application time
    var aiScreeningScore: Int? = null,
    var aiScreeningStatus: String? = null,
    @Column(length = 4000) var aiAssessmentQnA: String? = null,
    var aiRecommendation: String? = null,
    var appliedAt: Instant = Instant.now(),
    var recruiterNote: String? = null,
    var reviewedAt: Instant? = null
)

// ─── Notifications ─────────────────────────────────────────────────────────────

@Entity
@Table(name = "notifications")
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class Notification(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    @JsonIgnore var user: User? = null,
    @Enumerated(EnumType.STRING) var type: NotificationType = NotificationType.SYSTEM,
    var title: String = "",
    @Column(length = 1000) var message: String = "",
    var readFlag: Boolean = false,
    var actionUrl: String? = null,
    var createdAt: Instant = Instant.now()
)

// ─── Resumes ───────────────────────────────────────────────────────────────────

@Entity
@Table(name = "resumes")
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class Resume(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id")
    @JsonIgnore var student: User? = null,
    var originalFileName: String = "",
    var storedFileName: String = "",
    var contentType: String = "",
    var sizeBytes: Long = 0,
    @Column(length = 12000) var extractedText: String? = null,
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "resume_extracted_skills", joinColumns = [JoinColumn(name = "resume_id")])
    @Column(name = "skill") var extractedSkills: MutableList<String> = mutableListOf(),
    var uploadedAt: Instant = Instant.now()
)

// ─── Courses ───────────────────────────────────────────────────────────────────

@Entity
@Table(name = "courses")
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class Course(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    var title: String = "",
    var category: String = "",
    var provider: String = "SkillBridge AI Academy",
    var duration: String = "4 weeks",
    var difficulty: String = "Intermediate",
    var skillTag: String = "",
    @Column(length = 1000) var description: String = "",
    var rating: Double = 4.8,
    var enrolledCount: Int = 120,
    var url: String? = null
)

// ─── Audit Log ────────────────────────────────────────────────────────────────

@Entity
@Table(name = "audit_events")
@JsonIgnoreProperties("hibernateLazyInitializer", "handler")
class AuditEvent(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,
    var actorEmail: String = "",
    var actorRole: String = "",
    var action: String = "", // e.g. "APPLICATION_SUBMITTED", "SKILL_DELETED"
    var resourceType: String = "", // e.g. "Application", "StudentSkill"
    var resourceId: String? = null,
    @Column(length = 2000) var details: String? = null,
    var ipAddress: String? = null,
    var createdAt: Instant = Instant.now()
)
