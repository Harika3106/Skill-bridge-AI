package com.skillbridge.controller

import com.skillbridge.service.PhoneAuthService
import jakarta.validation.Valid
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/auth")
class PhoneAuthController(private val phoneAuthService: PhoneAuthService) {

    data class SendOtpRequest(
        val phone: String? = null,
        val phoneNumber: String? = null
    ) {
        fun extractPhone(): String {
            val p = phone ?: phoneNumber
            require(!p.isNullOrBlank()) { "Phone number is required" }
            return p
        }
    }

    data class VerifyOtpRequest(
        val phone: String? = null,
        val phoneNumber: String? = null,
        val otp: String? = null,
        val code: String? = null
    ) {
        fun extractPhone(): String {
            val p = phone ?: phoneNumber
            require(!p.isNullOrBlank()) { "Phone number is required" }
            return p
        }

        fun extractOtp(): String {
            val c = otp ?: code
            require(!c.isNullOrBlank()) { "Verification code / OTP is required" }
            return c
        }
    }

    // ─── Requirement 9: POST /api/auth/send-otp ─────────────────────────────
    @PostMapping("/send-otp")
    fun sendOtp(@Valid @RequestBody req: SendOtpRequest): ResponseEntity<Map<String, Any>> {
        val result = phoneAuthService.requestOtp(req.extractPhone())
        return ResponseEntity.ok(result)
    }

    // ─── Requirement 9: POST /api/auth/verify-otp ───────────────────────────
    @PostMapping("/verify-otp")
    fun verifyOtp(@Valid @RequestBody req: VerifyOtpRequest): ResponseEntity<Map<String, Any>> {
        val result = phoneAuthService.verifyOtp(req.extractPhone(), req.extractOtp())
        return ResponseEntity.ok(result)
    }

    // ─── Requirement 12: POST /api/auth/resend-otp ──────────────────────────
    @PostMapping("/resend-otp")
    fun resendOtp(@Valid @RequestBody req: SendOtpRequest): ResponseEntity<Map<String, Any>> {
        val result = phoneAuthService.requestOtp(req.extractPhone())
        return ResponseEntity.ok(result)
    }

    // ─── Backward Compatibility Aliases ─────────────────────────────────────
    @PostMapping("/phone/request")
    fun phoneRequest(@Valid @RequestBody req: SendOtpRequest): ResponseEntity<Map<String, Any>> =
        sendOtp(req)

    @PostMapping("/phone/verify")
    fun phoneVerify(@Valid @RequestBody req: VerifyOtpRequest): ResponseEntity<Map<String, Any>> =
        verifyOtp(req)

    @PostMapping("/phone/resend")
    fun phoneResend(@Valid @RequestBody req: SendOtpRequest): ResponseEntity<Map<String, Any>> =
        resendOtp(req)
}
