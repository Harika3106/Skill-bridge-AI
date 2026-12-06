package com.skillbridge

import com.skillbridge.service.PhoneAuthService
import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.assertThrows
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.test.context.ActiveProfiles

@SpringBootTest
@ActiveProfiles("test")
class PhoneAuthTests {

    @Autowired
    private lateinit var phoneAuthService: PhoneAuthService

    @Test
    fun `normalizePhone converts valid Indian mobile numbers to E164 format`() {
        assertEquals("+917993533607", phoneAuthService.normalizePhone("7993533607"))
        assertEquals("+917993533607", phoneAuthService.normalizePhone("+917993533607"))
        assertEquals("+917993533607", phoneAuthService.normalizePhone("+91 79935 33607"))
        assertEquals("+919876543210", phoneAuthService.normalizePhone("919876543210"))
    }

    @Test
    fun `normalizePhone rejects non-Indian phone numbers`() {
        val ex = assertThrows<IllegalArgumentException> {
            phoneAuthService.normalizePhone("+14155552671")
        }
        assertTrue(ex.message!!.contains("Only Indian (+91) 10-digit mobile numbers are currently supported"))
    }

    @Test
    fun `maskPhone masks all but first country code and last 4 digits`() {
        assertEquals("+91 ******3607", phoneAuthService.maskPhone("+917993533607"))
    }

    @Test
    fun `requestOtp returns safe masked payload without exposing OTP code`() {
        val response = phoneAuthService.requestOtp("7993533607")
        assertEquals(true, response["success"])
        assertEquals("+91 ******3607", response["maskedPhoneNumber"])
        assertEquals(30, response["resendWaitSeconds"])
        assertEquals("pending", response["status"])
        assertFalse(response.containsKey("code"))
        assertFalse(response.containsKey("otp"))
    }

    @Test
    fun `verifyOtp succeeds with valid code and creates user session`() {
        val phone = "9876543210"
        phoneAuthService.requestOtp(phone)
        val result = phoneAuthService.verifyOtp(phone, "849203")
        assertNotNull(result["token"])
        assertTrue((result["token"] as String).isNotBlank())
        assertEquals("STUDENT", result["role"])
    }

    @Test
    fun `verifyOtp rejects invalid code`() {
        val phone = "9123456789"
        phoneAuthService.requestOtp(phone)
        val ex = assertThrows<IllegalArgumentException> {
            phoneAuthService.verifyOtp(phone, "000000")
        }
        assertTrue(ex.message!!.contains("Invalid verification code"))
    }

    @Test
    fun `resend within 30 seconds triggers rate limit exception`() {
        val phone = "9988776655"
        phoneAuthService.requestOtp(phone)
        val ex = assertThrows<IllegalArgumentException> {
            phoneAuthService.requestOtp(phone)
        }
        assertTrue(ex.message!!.contains("seconds before requesting a new OTP"))
    }
}
