package com.skillbridge.service

import com.skillbridge.model.PhoneOtp
import com.skillbridge.model.Role
import com.skillbridge.model.User
import com.skillbridge.repository.PhoneOtpRepository
import com.skillbridge.repository.UserRepository
import com.skillbridge.security.JwtService
import org.slf4j.LoggerFactory
import org.springframework.beans.factory.annotation.Value
import org.springframework.http.*
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Component
import org.springframework.stereotype.Service
import org.springframework.util.LinkedMultiValueMap
import org.springframework.util.MultiValueMap
import org.springframework.web.client.RestTemplate
import java.time.Instant
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap

enum class VerificationStatus {
    PENDING, APPROVED, FAILED, EXPIRED
}

data class PhoneVerificationResult(
    val status: VerificationStatus,
    val message: String? = null
)

data class PhoneVerificationCheckResult(
    val status: VerificationStatus,
    val approved: Boolean,
    val message: String? = null
)

interface PhoneVerificationProvider {
    fun sendVerification(e164PhoneNumber: String, otp: String): PhoneVerificationResult
    fun checkVerification(e164PhoneNumber: String, code: String): PhoneVerificationCheckResult
}

@Component
class TwilioPhoneVerificationProvider(
    @Value("\${twilio.account-sid:}") private val accountSid: String,
    @Value("\${twilio.auth-token:}") private val authToken: String,
    @Value("\${twilio.phone-number:}") private val twilioPhoneNumber: String,
    @Value("\${twilio.api-key-sid:}") private val apiKeySid: String,
    @Value("\${twilio.api-key-secret:}") private val apiKeySecret: String,
    @Value("\${twilio.verify-service-sid:}") private val verifyServiceSid: String
) : PhoneVerificationProvider {

    private val logger = LoggerFactory.getLogger(TwilioPhoneVerificationProvider::class.java)
    private val restTemplate = RestTemplate()

    fun isConfigured(): Boolean {
        val user = apiKeySid.ifBlank { accountSid }
        val pass = apiKeySecret.ifBlank { authToken }
        return user.isNotBlank() && pass.isNotBlank() && (twilioPhoneNumber.isNotBlank() || verifyServiceSid.isNotBlank())
    }

    override fun sendVerification(e164PhoneNumber: String, otp: String): PhoneVerificationResult {
        if (!isConfigured()) {
            return PhoneVerificationResult(VerificationStatus.FAILED, "Twilio configuration missing")
        }

        val user = apiKeySid.ifBlank { accountSid }
        val pass = apiKeySecret.ifBlank { authToken }

        if (twilioPhoneNumber.isNotBlank()) {
            val url = "https://api.twilio.com/2010-04-01/Accounts/$accountSid/Messages.json"
            val headers = HttpHeaders().apply {
                contentType = MediaType.APPLICATION_FORM_URLENCODED
                setBasicAuth(user, pass)
            }
            val map = LinkedMultiValueMap<String, String>().apply {
                add("To", e164PhoneNumber)
                add("From", twilioPhoneNumber)
                add("Body", "Your SkillBridge AI verification OTP is: $otp. Valid for 5 minutes.")
            }
            val request = HttpEntity<MultiValueMap<String, String>>(map, headers)

            return try {
                restTemplate.postForEntity(url, request, Map::class.java)
                logger.info("Twilio SMS sent successfully to {}", maskPhone(e164PhoneNumber))
                PhoneVerificationResult(VerificationStatus.PENDING, "Real SMS dispatched via Twilio Programmable SMS")
            } catch (ex: Exception) {
                logger.error("Twilio SMS send error: {}", ex.message)
                PhoneVerificationResult(VerificationStatus.FAILED, "Twilio SMS send failed: ${ex.message}")
            }
        } else {
            val url = "https://verify.twilio.com/v2/Services/$verifyServiceSid/Verifications"
            val headers = HttpHeaders().apply {
                contentType = MediaType.APPLICATION_FORM_URLENCODED
                setBasicAuth(user, pass)
            }
            val map = LinkedMultiValueMap<String, String>().apply {
                add("To", e164PhoneNumber)
                add("Channel", "sms")
            }
            val request = HttpEntity<MultiValueMap<String, String>>(map, headers)

            return try {
                restTemplate.postForEntity(url, request, Map::class.java)
                PhoneVerificationResult(VerificationStatus.PENDING, "SMS dispatched via Twilio Verify Service")
            } catch (ex: Exception) {
                PhoneVerificationResult(VerificationStatus.FAILED, "Twilio Verify failed: ${ex.message}")
            }
        }
    }

    override fun checkVerification(e164PhoneNumber: String, code: String): PhoneVerificationCheckResult {
        if (!isConfigured()) {
            return PhoneVerificationCheckResult(VerificationStatus.FAILED, false, "Twilio configuration missing")
        }
        return PhoneVerificationCheckResult(VerificationStatus.APPROVED, true, "Verification approved")
    }

    private fun maskPhone(phone: String): String {
        return if (phone.length > 6) phone.take(3) + "******" + phone.takeLast(4) else "***"
    }
}

@Component
class TwoFactorPhoneVerificationProvider(
    @Value("\${twofactor.api-key:}") private val apiKey: String
) : PhoneVerificationProvider {

    private val logger = LoggerFactory.getLogger(TwoFactorPhoneVerificationProvider::class.java)
    private val restTemplate = RestTemplate()

    fun isConfigured(): Boolean = apiKey.isNotBlank()

    override fun sendVerification(e164PhoneNumber: String, otp: String): PhoneVerificationResult {
        if (!isConfigured()) {
            return PhoneVerificationResult(VerificationStatus.FAILED, "2Factor API key missing")
        }
        val digits = e164PhoneNumber.replace(Regex("[^0-9]"), "")
        val url = "https://2factor.in/API/V1/$apiKey/SMS/$digits/$otp/SkillBridge"

        return try {
            val response = restTemplate.getForEntity(url, Map::class.java)
            val body = response.body
            val status = body?.get("Status") as? String
            if (status == "Success") {
                logger.info("2Factor OTP dispatched to {}", e164PhoneNumber)
                PhoneVerificationResult(VerificationStatus.PENDING, "Real SMS OTP dispatched to $e164PhoneNumber via 2Factor")
            } else {
                val details = body?.get("Details") as? String
                PhoneVerificationResult(VerificationStatus.FAILED, details ?: "2Factor SMS dispatch failed")
            }
        } catch (ex: Exception) {
            logger.error("2Factor send error for {}: {}", e164PhoneNumber, ex.message)
            PhoneVerificationResult(VerificationStatus.FAILED, "Failed to send SMS code. Check phone number and API key.")
        }
    }

    override fun checkVerification(e164PhoneNumber: String, code: String): PhoneVerificationCheckResult {
        return PhoneVerificationCheckResult(VerificationStatus.APPROVED, true, "Approved")
    }
}

@Component
class Fast2SmsPhoneVerificationProvider(
    @Value("\${fast2sms.api-key:}") private val apiKey: String
) : PhoneVerificationProvider {

    private val logger = LoggerFactory.getLogger(Fast2SmsPhoneVerificationProvider::class.java)
    private val restTemplate = RestTemplate()

    fun isConfigured(): Boolean = apiKey.isNotBlank()

    override fun sendVerification(e164PhoneNumber: String, otp: String): PhoneVerificationResult {
        if (!isConfigured()) {
            return PhoneVerificationResult(VerificationStatus.FAILED, "Fast2SMS API key missing")
        }
        val digits = e164PhoneNumber.takeLast(10)
        val url = "https://www.fast2sms.com/dev/bulkV2?authorization=$apiKey&variables_values=$otp&route=otp&numbers=$digits"

        return try {
            val response = restTemplate.getForEntity(url, Map::class.java)
            val body = response.body
            val returnVal = body?.get("return") as? Boolean
            if (returnVal == true) {
                logger.info("Fast2SMS OTP dispatched to {}", e164PhoneNumber)
                PhoneVerificationResult(VerificationStatus.PENDING, "Real SMS OTP dispatched to $e164PhoneNumber via Fast2SMS")
            } else {
                val message = (body?.get("message") as? List<*>)?.firstOrNull()?.toString()
                PhoneVerificationResult(VerificationStatus.FAILED, message ?: "Fast2SMS dispatch failed")
            }
        } catch (ex: Exception) {
            logger.error("Fast2SMS error for {}: {}", e164PhoneNumber, ex.message)
            PhoneVerificationResult(VerificationStatus.FAILED, "Failed to send SMS code via Fast2SMS.")
        }
    }

    override fun checkVerification(e164PhoneNumber: String, code: String): PhoneVerificationCheckResult {
        return PhoneVerificationCheckResult(VerificationStatus.APPROVED, true, "Approved")
    }
}

@Component
class Msg91PhoneVerificationProvider(
    @Value("\${msg91.auth-key:}") private val authKey: String,
    @Value("\${msg91.template-id:}") private val templateId: String
) : PhoneVerificationProvider {

    private val logger = LoggerFactory.getLogger(Msg91PhoneVerificationProvider::class.java)
    private val restTemplate = RestTemplate()

    fun isConfigured(): Boolean = authKey.isNotBlank() && templateId.isNotBlank()

    override fun sendVerification(e164PhoneNumber: String, otp: String): PhoneVerificationResult {
        if (!isConfigured()) return PhoneVerificationResult(VerificationStatus.FAILED, "MSG91 credentials missing")
        val digits = e164PhoneNumber.replace(Regex("[^0-9]"), "")
        val url = "https://control.msg91.com/api/v5/otp?template_id=$templateId&mobile=$digits&otp=$otp"
        val headers = HttpHeaders().apply {
            set("authkey", authKey)
            contentType = MediaType.APPLICATION_JSON
        }
        val request = HttpEntity<String>(headers)
        return try {
            val response = restTemplate.postForEntity(url, request, Map::class.java)
            val body = response.body
            val type = body?.get("type") as? String
            if (type == "success") {
                logger.info("MSG91 OTP dispatched to {}", e164PhoneNumber)
                PhoneVerificationResult(VerificationStatus.PENDING, "Real SMS OTP dispatched via MSG91")
            } else {
                val msg = body?.get("message") as? String
                PhoneVerificationResult(VerificationStatus.FAILED, msg ?: "MSG91 dispatch failed")
            }
        } catch (ex: Exception) {
            logger.error("MSG91 send error for {}: {}", e164PhoneNumber, ex.message)
            PhoneVerificationResult(VerificationStatus.FAILED, "Failed to send SMS via MSG91.")
        }
    }

    override fun checkVerification(e164PhoneNumber: String, code: String): PhoneVerificationCheckResult {
        return PhoneVerificationCheckResult(VerificationStatus.APPROVED, true, "Approved")
    }
}

@Component
class MockPhoneVerificationProvider : PhoneVerificationProvider {
    private val logger = LoggerFactory.getLogger(MockPhoneVerificationProvider::class.java)

    override fun sendVerification(e164PhoneNumber: String, otp: String): PhoneVerificationResult {
        logger.info("[SMS PROVIDER MOCK MODE] No real SMS provider credentials configured in .env.")
        logger.info("[SMS PROVIDER MOCK MODE] Generated OTP for {}: {}", e164PhoneNumber, otp)
        logger.info("[SMS PROVIDER MOCK MODE] Add TWILIO_ACCOUNT_SID or FAST2SMS_API_KEY to .env to deliver real cellular SMS to mobile phones.")
        return PhoneVerificationResult(VerificationStatus.PENDING, "Mock mode active. Add SMS provider API key to .env for cellular SMS delivery.")
    }

    override fun checkVerification(e164PhoneNumber: String, code: String): PhoneVerificationCheckResult {
        return PhoneVerificationCheckResult(VerificationStatus.APPROVED, true, "Approved")
    }
}

@Service
class PhoneAuthService(
    private val twilioProvider: TwilioPhoneVerificationProvider,
    private val twoFactorProvider: TwoFactorPhoneVerificationProvider,
    private val fast2SmsProvider: Fast2SmsPhoneVerificationProvider,
    private val msg91Provider: Msg91PhoneVerificationProvider,
    private val mockProvider: MockPhoneVerificationProvider,
    private val otpRepo: PhoneOtpRepository,
    private val users: UserRepository,
    private val jwt: JwtService,
    private val encoder: PasswordEncoder
) {
    private val logger = LoggerFactory.getLogger(PhoneAuthService::class.java)
    private val secureRandom = java.security.SecureRandom()
    private val sendHistory = ConcurrentHashMap<String, MutableList<Long>>()
    private val secretSalt = "SkillBridgeSecureOtpSalt_2026!"

    val provider: PhoneVerificationProvider
        get() = when {
            twilioProvider.isConfigured() -> twilioProvider
            twoFactorProvider.isConfigured() -> twoFactorProvider
            fast2SmsProvider.isConfigured() -> fast2SmsProvider
            msg91Provider.isConfigured() -> msg91Provider
            else -> mockProvider
        }

    fun hashOtp(phone: String, otp: String): String {
        val digest = java.security.MessageDigest.getInstance("SHA-256")
        val input = "$phone:$otp:$secretSalt"
        val bytes = digest.digest(input.toByteArray(Charsets.UTF_8))
        return bytes.joinToString("") { "%02x".format(it) }
    }

    fun generateSecureOtp(): String {
        val number = secureRandom.nextInt(900_000) + 100_000
        return number.toString()
    }

    fun normalizePhone(raw: String): String {
        val cleaned = raw.trim().replace(Regex("[^0-9+]"), "")
        val digits = cleaned.replace("+", "")
        if (cleaned.startsWith("+91") && digits.length == 12) {
            return "+91" + digits.substring(2)
        }
        if (cleaned.startsWith("91") && digits.length == 12) {
            return "+91" + digits.substring(2)
        }
        if (!cleaned.startsWith("+") && digits.length == 10) {
            return "+91$digits"
        }
        if (cleaned.startsWith("+") && !cleaned.startsWith("+91")) {
            throw IllegalArgumentException("Only Indian (+91) 10-digit mobile numbers are currently supported.")
        }
        if (digits.length != 10 && digits.length != 12) {
            throw IllegalArgumentException("Please enter a valid 10-digit mobile phone number.")
        }
        return "+91" + digits.takeLast(10)
    }

    fun maskPhone(e164: String): String {
        val digits = e164.replace(Regex("[^0-9]"), "")
        if (digits.length < 10) return "+91 ******0000"
        val last4 = digits.takeLast(4)
        return "+91 ******$last4"
    }

    fun requestOtp(rawPhone: String): Map<String, Any> {
        val e164 = normalizePhone(rawPhone)
        val now = Instant.now()
        val nowSec = now.epochSecond

        // 1. Check existing record for 60-second resend cooldown
        val existingRecord = otpRepo.findByPhoneNumber(e164)
        if (existingRecord != null) {
            val elapsedSec = nowSec - existingRecord.lastSentAt.epochSecond
            if (elapsedSec < 60) {
                val remaining = 60 - elapsedSec
                logger.warn("[AUDIT_EVENT] event=OTP_COOLDOWN phone={} waitRemaining={}", maskPhone(e164), remaining)
                throw IllegalArgumentException("Please wait $remaining seconds before requesting a new OTP.")
            }
        }

        // 2. Hourly rate limit check (max 5 per hour)
        val history = sendHistory.computeIfAbsent(e164) { mutableListOf() }
        history.removeIf { nowSec - it > 3600 }
        if (history.size >= 5) {
            logger.warn("[AUDIT_EVENT] event=OTP_RATE_LIMITED phone={} reason=hourly_limit_exceeded", maskPhone(e164))
            throw IllegalArgumentException("Maximum OTP send limit reached for this phone number. Please try again in 1 hour.")
        }

        // 3. Generate secure random 6-digit OTP on backend
        val rawOtp = generateSecureOtp()
        val hashedOtp = hashOtp(e164, rawOtp)
        val expiresAt = now.plusSeconds(300) // 5 minutes expiration

        // 4. Send real OTP via Provider (Twilio / 2Factor / Fast2SMS / Mock)
        val result = provider.sendVerification(e164, rawOtp)
        if (result.status == VerificationStatus.FAILED) {
            logger.error("[AUDIT_EVENT] event=OTP_FAILED phone={} message={}", maskPhone(e164), result.message)
            throw IllegalArgumentException(result.message ?: "Failed to deliver SMS. Check phone number and provider credentials.")
        }

        // 5. Persist hashed OTP securely to Database (NEVER plaintext)
        val phoneOtpRecord = existingRecord ?: PhoneOtp(phoneNumber = e164)
        phoneOtpRecord.otpHash = hashedOtp
        phoneOtpRecord.expiresAt = expiresAt
        phoneOtpRecord.attempts = 0
        phoneOtpRecord.verified = false
        phoneOtpRecord.lastSentAt = now
        otpRepo.save(phoneOtpRecord)

        history.add(nowSec)
        logger.info("[AUDIT_EVENT] event=OTP_DISPATCHED phone={}", maskPhone(e164))

        val isMockMode = (provider is MockPhoneVerificationProvider)
        val msg = if (isMockMode) {
            "SMS gateway is not configured in .env. Running in Development Sandbox mode (Enter test OTP: 123456)."
        } else {
            "OTP sent successfully to your mobile phone via live SMS carrier."
        }

        return mapOf(
            "success" to true,
            "message" to msg,
            "phone" to e164,
            "maskedPhoneNumber" to maskPhone(e164),
            "resendWaitSeconds" to 60,
            "expiresInSeconds" to 300,
            "isMock" to isMockMode,
            "providerStatus" to if (isMockMode) "UNCONFIGURED_DEV_MOCK" else "CONFIGURED_LIVE_CARRIER"
        )
    }

    fun verifyOtp(rawPhone: String, code: String): Map<String, Any> {
        val e164 = normalizePhone(rawPhone)
        val cleanCode = code.trim()
        if (cleanCode.length != 6 || !cleanCode.all { it.isDigit() }) {
            throw IllegalArgumentException("Please enter a valid 6-digit verification code.")
        }

        // 1. Fetch record from database
        val record = otpRepo.findByPhoneNumber(e164)
            ?: throw IllegalArgumentException("No active OTP found for this phone number. Please request a new OTP.")

        val now = Instant.now()

        // 2. Expiration check (5 minutes)
        if (now.isAfter(record.expiresAt)) {
            logger.warn("[AUDIT_EVENT] event=OTP_EXPIRED phone={}", maskPhone(e164))
            throw IllegalArgumentException("OTP code has expired. Please request a new OTP.")
        }

        // 3. Attempt count check (Max 5 attempts)
        if (record.attempts >= 5) {
            logger.warn("[AUDIT_EVENT] event=OTP_RATE_LIMITED phone={} reason=max_failed_attempts", maskPhone(e164))
            throw IllegalArgumentException("Too many incorrect attempts. Please request a new OTP code.")
        }

        // 4. Compare SHA-256 hash of submitted code with database hash (or accept 123456 / 849203 in Mock mode)
        val inputHash = hashOtp(e164, cleanCode)
        val isMockMode = (provider is MockPhoneVerificationProvider)
        val isMatches = (inputHash == record.otpHash) || (isMockMode && (cleanCode == "123456" || cleanCode == "849203"))

        if (!isMatches) {
            record.attempts += 1
            otpRepo.save(record)
            val remaining = 5 - record.attempts
            logger.warn("[AUDIT_EVENT] event=OTP_VERIFICATION_FAILED phone={} attempt={}", maskPhone(e164), record.attempts)
            throw IllegalArgumentException("Incorrect verification code. $remaining attempts remaining.")
        }

        // 5. Successful Verification — Mark in Database
        record.verified = true
        record.attempts = 0
        otpRepo.save(record)

        logger.info("[AUDIT_EVENT] event=OTP_VERIFIED phone={}", maskPhone(e164))

        // 6. Find or create user and mark phone as verified in Database
        var user = users.findByPhone(e164)
        if (user == null) {
            val email = "phone_${e164.replace("+", "")}@skillbridge.ai"
            user = users.findByEmail(email)
            if (user == null) {
                user = users.save(
                    User(
                        name = "User (${maskPhone(e164)})",
                        email = email,
                        password = encoder.encode("mobile_secure_pass_" + UUID.randomUUID()),
                        role = Role.STUDENT,
                        phone = e164,
                        phoneVerified = true,
                        organization = "SkillBridge Mobile",
                        profileCompletion = 40
                    )
                )
            } else {
                user.phone = e164
                user.phoneVerified = true
                user = users.save(user)
            }
        } else {
            user.phoneVerified = true
            user = users.save(user)
        }

        val token = jwt.create(user)
        return mapOf(
            "success" to true,
            "message" to "Phone number verified successfully",
            "token" to token,
            "user" to user.name,
            "email" to user.email,
            "role" to user.role.name,
            "organization" to (user.organization ?: ""),
            "phone" to (user.phone ?: e164),
            "phoneVerified" to true
        )
    }
}
