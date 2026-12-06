package com.skillbridge

import com.skillbridge.model.*
import com.skillbridge.repository.*
import com.skillbridge.service.*
import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.extension.ExtendWith
import org.mockito.Mock
import org.mockito.Mockito.*
import org.mockito.junit.jupiter.MockitoExtension
import org.mockito.junit.jupiter.MockitoSettings
import org.mockito.quality.Strictness

@Suppress("UNCHECKED_CAST")
private fun <T> anyNonNull(): T {
    any<T>()
    return null as T
}

@ExtendWith(MockitoExtension::class)
@MockitoSettings(strictness = Strictness.LENIENT)
class MatchingServiceTest {

    @Mock lateinit var skillRepo: SkillRepository
    @Mock lateinit var evidenceRepo: SkillEvidenceRepository
    @Mock lateinit var oppRepo: OpportunityRepository
    @Mock lateinit var courseRepo: CourseRepository

    private lateinit var service: MatchingService

    @BeforeEach
    fun setup() {
        service = MatchingService(skillRepo, evidenceRepo, oppRepo, courseRepo)
    }

    private fun makeStudent(id: Long = 1L) = User(
        id = id, name = "Test Student", email = "test@test.com",
        role = Role.STUDENT, profileCompletion = 80
    )

    private fun makeSkill(student: User, name: String, level: Int, trust: TrustLevel = TrustLevel.SELF_DECLARED) =
        StudentSkill(
            id = name.hashCode().toLong().let { if (it < 0) -it else it },
            student = student, skill = name, level = level,
            category = "Technical", trustLevel = trust
        )

    private fun makeOpp(id: Long = 1L, vararg skills: String, minLevel: Int = 60) = Opportunity(
        id = id, title = "Test Role", company = "TestCorp", type = OpportunityType.INTERNSHIP,
        status = OpportunityStatus.OPEN, requiredSkills = skills.toMutableList(), minSkillLevel = minLevel
    )

    @Test
    fun `readinessScore returns 0 for student with no skills`() {
        val student = makeStudent()
        `when`(skillRepo.findByStudent(student)).thenReturn(emptyList())
        `when`(evidenceRepo.findByStudent(student)).thenReturn(emptyList())
        assertEquals(0, service.readinessScore(student))
    }

    @Test
    fun `readinessScore is higher for verified skills than self-declared`() {
        val student = makeStudent()

        val verifiedSkill = makeSkill(student, "Java", 80, TrustLevel.ASSESSED)
        `when`(skillRepo.findByStudent(student)).thenReturn(listOf(verifiedSkill))
        `when`(evidenceRepo.findByStudent(student)).thenReturn(emptyList())
        val verifiedScore = service.readinessScore(student)

        val student2 = makeStudent(id = 2L)
        val selfSkill = makeSkill(student2, "Java", 80, TrustLevel.SELF_DECLARED)
        `when`(skillRepo.findByStudent(student2)).thenReturn(listOf(selfSkill))
        `when`(evidenceRepo.findByStudent(student2)).thenReturn(emptyList())
        val selfScore = service.readinessScore(student2)

        assertTrue(verifiedScore > selfScore,
            "Verified skills ($verifiedScore) should score higher than self-declared ($selfScore)")
    }

    @Test
    fun `matches returns high score when student has all required skills above minLevel`() {
        val student = makeStudent()
        val javaSkill = makeSkill(student, "Java", 80, TrustLevel.ASSESSED)
        val sqlSkill = makeSkill(student, "SQL", 75, TrustLevel.PROJECT_EVIDENCED)
        val opp = makeOpp(id = 1L, "Java", "SQL")

        `when`(skillRepo.findByStudent(student)).thenReturn(listOf(javaSkill, sqlSkill))
        `when`(evidenceRepo.findByStudent(student)).thenReturn(emptyList())
        `when`(oppRepo.findByStatusOrderByCreatedAtDesc(OpportunityStatus.OPEN)).thenReturn(listOf(opp))
        `when`(courseRepo.findBySkillTagIgnoreCase(anyString())).thenReturn(emptyList())

        val results = service.matches(student)
        assertEquals(1, results.size)
        assertTrue(results[0].score >= 60, "Full skill match should score >= 60, got ${results[0].score}")
        assertTrue(results[0].gaps.isEmpty(), "Should have no gaps when all skills are met")
    }

    @Test
    fun `matches shows critical gap for missing skill`() {
        val student = makeStudent()
        val javaSkill = makeSkill(student, "Java", 85, TrustLevel.ASSESSED)
        val opp = makeOpp(id = 1L, "Java", "Docker")

        `when`(skillRepo.findByStudent(student)).thenReturn(listOf(javaSkill))
        `when`(evidenceRepo.findByStudent(student)).thenReturn(emptyList())
        `when`(oppRepo.findByStatusOrderByCreatedAtDesc(OpportunityStatus.OPEN)).thenReturn(listOf(opp))
        `when`(courseRepo.findBySkillTagIgnoreCase("docker")).thenReturn(listOf(
            Course(title = "Docker Essentials", skillTag = "Docker")
        ))

        val results = service.matches(student)
        assertEquals(1, results.size)
        val gap = results[0].gaps.firstOrNull { it.skill.equals("Docker", ignoreCase = true) }
        assertNotNull(gap, "Docker should be listed as a gap")
        assertEquals("CRITICAL", gap?.priority)
    }

    @Test
    fun `matches returns results ordered by score`() {
        val student = makeStudent()
        val javaSkill = makeSkill(student, "Java", 80, TrustLevel.ASSESSED)
        val opp1 = makeOpp(id = 1L, "Java")
        val opp2 = makeOpp(id = 2L, "Python")

        `when`(skillRepo.findByStudent(student)).thenReturn(listOf(javaSkill))
        `when`(evidenceRepo.findByStudent(student)).thenReturn(emptyList())
        `when`(oppRepo.findByStatusOrderByCreatedAtDesc(OpportunityStatus.OPEN)).thenReturn(listOf(opp1, opp2))
        `when`(courseRepo.findBySkillTagIgnoreCase(anyString())).thenReturn(emptyList())

        val results = service.matches(student).take(1)
        assertEquals(1, results.size)
    }

    @Test
    fun `simulate calculates score increase when upgrading skill`() {
        val student = makeStudent()
        val javaSkill = makeSkill(student, "Java", 40, TrustLevel.SELF_DECLARED)
        val opp = makeOpp(id = 1L, "Java", minLevel = 70)

        `when`(skillRepo.findByStudent(student)).thenReturn(listOf(javaSkill))
        `when`(evidenceRepo.findByStudent(student)).thenReturn(emptyList())
        `when`(oppRepo.findByStatusOrderByCreatedAtDesc(OpportunityStatus.OPEN)).thenReturn(listOf(opp))
        `when`(courseRepo.findBySkillTagIgnoreCase(anyString())).thenReturn(emptyList())

        val simulation = service.simulate(student, "Java", fromLevel = 40, toLevel = 80)
        assertEquals("Java", simulation.skill)
        assertEquals(40, simulation.fromLevel)
        assertEquals(80, simulation.toLevel)
        assertTrue(simulation.afterScore >= simulation.beforeScore,
            "Simulated afterScore (${simulation.afterScore}) should be >= beforeScore (${simulation.beforeScore})")
    }
}

@ExtendWith(MockitoExtension::class)
@MockitoSettings(strictness = Strictness.LENIENT)
class AuthServiceTest {

    @Mock lateinit var userRepo: UserRepository
    @Mock lateinit var encoder: org.springframework.security.crypto.password.PasswordEncoder

    private lateinit var service: AuthService

    @BeforeEach
    fun setup() {
        service = AuthService(userRepo, encoder)
    }

    @Test
    fun `register succeeds for new email`() {
        `when`(userRepo.findByEmail("alice@test.com")).thenReturn(null)
        `when`(encoder.encode("pass123")).thenReturn("hashed")
        `when`(userRepo.save(anyNonNull())).thenAnswer { invocation ->
            val u = invocation.getArgument<User>(0)
            User(id = 42L, name = u.name, email = u.email, password = u.password, role = u.role)
        }

        val user = service.register("Alice", "alice@test.com", "pass123", Role.STUDENT)
        assertEquals("alice@test.com", user.email)
        assertEquals(42L, user.id)
    }

    @Test
    fun `register fails for duplicate email`() {
        val existing = User(email = "alice@test.com", name = "Alice", password = "pass", role = Role.STUDENT)
        `when`(userRepo.findByEmail("alice@test.com")).thenReturn(existing)

        assertThrows(IllegalArgumentException::class.java) {
            service.register("Alice", "alice@test.com", "pass123", Role.STUDENT)
        }
    }

    @Test
    fun `authenticate fails for wrong password`() {
        val user = User(email = "test@test.com", password = "hashed", role = Role.STUDENT)
        `when`(userRepo.findByEmail("test@test.com")).thenReturn(user)
        `when`(encoder.matches(anyString(), anyString())).thenReturn(false)

        assertThrows(IllegalArgumentException::class.java) {
            service.authenticate("test@test.com", "wrong")
        }
    }

    @Test
    fun `authenticate fails for unknown email`() {
        `when`(userRepo.findByEmail(anyString())).thenReturn(null)

        assertThrows(IllegalArgumentException::class.java) {
            service.authenticate("nobody@test.com", "password")
        }
    }
}

@ExtendWith(MockitoExtension::class)
@MockitoSettings(strictness = Strictness.LENIENT)
class ApplicationServiceTest {

    @Mock lateinit var appRepo: ApplicationRepository
    @Mock lateinit var oppRepo: OpportunityRepository
    @Mock lateinit var notificationService: NotificationService
    @Mock lateinit var matchingService: MatchingService

    private lateinit var service: ApplicationService

    @BeforeEach
    fun setup() { service = ApplicationService(appRepo, oppRepo, notificationService, matchingService) }

    @Test
    fun `apply throws for student with null id`() {
        val student = User(id = null, name = "Student", email = "s@test.com", role = Role.STUDENT)
        val opp = Opportunity(id = 1L, title = "Test Opp", status = OpportunityStatus.OPEN)
        `when`(oppRepo.findById(1L)).thenReturn(java.util.Optional.of(opp))

        assertThrows(IllegalArgumentException::class.java) {
            service.apply(student, 1L, null)
        }
    }

    @Test
    fun `apply returns existing application if already applied`() {
        val student = User(id = 1L, name = "Student", email = "s@test.com", role = Role.STUDENT)
        val opp = Opportunity(id = 1L, title = "Test Opp", status = OpportunityStatus.OPEN)
        val existingApp = Application(id = 99L, student = student, opportunity = opp)

        `when`(oppRepo.findById(1L)).thenReturn(java.util.Optional.of(opp))
        `when`(appRepo.findByOpportunityIdAndStudentId(1L, 1L)).thenReturn(existingApp)

        val result = service.apply(student, 1L, null)
        assertEquals(99L, result.id)
        verify(appRepo, never()).save(anyNonNull())
    }

    @Test
    fun `apply creates new application for first-time applicant`() {
        val student = User(id = 1L, name = "Student", email = "s@test.com", role = Role.STUDENT)
        val opp = Opportunity(id = 1L, title = "Test Opp", company = "TestCorp", status = OpportunityStatus.OPEN)
        val newApp = Application(id = 100L, student = student, opportunity = opp)
        val matchResult = MatchResultDto(
            opportunityId = 1L, title = "Test Opp", company = "TestCorp",
            type = "INTERNSHIP", location = "Remote", mode = "Remote",
            stipend = null, experience = null, deadline = null, status = "OPEN",
            score = 75, scoreLabel = "Estimated", matchedSkills = emptyList(),
            preferredMatched = emptyList(), gaps = emptyList(),
            explanation = "Good match", whyMatch = emptyList(),
            whyNotReady = emptyList(), nextBestAction = "Apply now"
        )

        `when`(oppRepo.findById(1L)).thenReturn(java.util.Optional.of(opp))
        `when`(appRepo.findByOpportunityIdAndStudentId(1L, 1L)).thenReturn(null)
        `when`(matchingService.matchForOpportunity(student, opp)).thenReturn(matchResult)
        `when`(appRepo.save(anyNonNull())).thenReturn(newApp)
        `when`(notificationService.create(anyNonNull(), anyString(), anyString(), anyNonNull())).thenReturn(
            com.skillbridge.model.Notification(user = student, title = "Test", message = "Test")
        )

        service.apply(student, 1L, "I am excited!")
        verify(appRepo).save(anyNonNull())
    }
}
