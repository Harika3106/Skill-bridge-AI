package com.skillbridge.security

import com.fasterxml.jackson.databind.ObjectMapper
import com.skillbridge.model.ErrorResponse
import com.skillbridge.model.User
import com.skillbridge.repository.UserRepository
import io.jsonwebtoken.Jwts
import io.jsonwebtoken.security.Keys
import jakarta.servlet.FilterChain
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.beans.factory.annotation.Value
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.http.HttpMethod
import org.springframework.http.HttpStatus
import org.springframework.http.MediaType
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.security.web.SecurityFilterChain
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter
import org.springframework.stereotype.Service
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.bind.annotation.RestControllerAdvice
import org.springframework.web.cors.CorsConfiguration
import org.springframework.web.cors.UrlBasedCorsConfigurationSource
import org.springframework.web.filter.OncePerRequestFilter
import java.nio.charset.StandardCharsets
import java.security.MessageDigest
import java.time.Instant
import java.util.Date
import javax.crypto.SecretKey

// ─── JWT Service ───────────────────────────────────────────────────────────────

@Service
class JwtService(
    @Value("\${skillbridge.jwt.secret}") secret: String,
    @Value("\${skillbridge.jwt.expiration}") private val expiration: Long
) {
    private val key: SecretKey = run {
        val digest = MessageDigest.getInstance("SHA-256")
        val keyBytes = digest.digest(secret.toByteArray(StandardCharsets.UTF_8))
        Keys.hmacShaKeyFor(keyBytes)
    }

    fun create(user: User): String = Jwts.builder()
        .subject(user.email)
        .claim("role", user.role.name)
        .claim("name", user.name)
        .issuedAt(Date())
        .expiration(Date(System.currentTimeMillis() + expiration))
        .signWith(key)
        .compact()

    fun email(token: String): String = Jwts.parser()
        .verifyWith(key).build()
        .parseSignedClaims(token).payload.subject

    fun valid(token: String): Boolean = try { email(token); true } catch (_: Exception) { false }
}

// ─── JWT Filter ────────────────────────────────────────────────────────────────

class JwtFilter(private val jwt: JwtService, private val users: UserRepository) : OncePerRequestFilter() {
    override fun doFilterInternal(req: HttpServletRequest, res: HttpServletResponse, chain: FilterChain) {
        val h = req.getHeader("Authorization")
        if (h?.startsWith("Bearer ") == true) {
            val token = h.removePrefix("Bearer ")
            if (jwt.valid(token)) {
                users.findByEmail(jwt.email(token))?.let { u ->
                    val auth = UsernamePasswordAuthenticationToken(
                        u.email, null,
                        listOf(org.springframework.security.core.authority.SimpleGrantedAuthority("ROLE_${u.role.name}"))
                    )
                    org.springframework.security.core.context.SecurityContextHolder.getContext().authentication = auth
                }
            }
        }
        chain.doFilter(req, res)
    }
}

// ─── Security Config ───────────────────────────────────────────────────────────

@Configuration
@EnableMethodSecurity
open class SecurityConfig(private val jwt: JwtService, private val users: UserRepository) {

    @Bean
    fun passwordEncoder(): PasswordEncoder = BCryptPasswordEncoder()

    @Bean
    fun filterChain(http: HttpSecurity): SecurityFilterChain {
        http.csrf { it.disable() }
            .cors { c -> c.configurationSource(corsSource()) }
            .headers { h -> h.frameOptions { f -> f.sameOrigin() } }
            .authorizeHttpRequests { a ->
                a.requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                    .requestMatchers("/api/health", "/api/auth/**").permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/opportunities/**").permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/courses/**").permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/branches/**").permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/skill-passport/**").permitAll()
                    .anyRequest().authenticated()
            }
            .addFilterBefore(JwtFilter(jwt, users), UsernamePasswordAuthenticationFilter::class.java)
            .exceptionHandling { e ->
                e.authenticationEntryPoint { _, res, _ ->
                    res.status = 401
                    res.contentType = MediaType.APPLICATION_JSON_VALUE
                    res.writer.write("""{"status":401,"error":"Unauthorized","message":"Authentication required"}""")
                }
                e.accessDeniedHandler { _, res, _ ->
                    res.status = 403
                    res.contentType = MediaType.APPLICATION_JSON_VALUE
                    res.writer.write("""{"status":403,"error":"Forbidden","message":"You don't have permission to access this resource"}""")
                }
            }
        return http.build()
    }

    @Bean
    fun corsSource(): UrlBasedCorsConfigurationSource {
        val c = CorsConfiguration()
        c.allowedOriginPatterns = listOf("*")
        c.allowedMethods = listOf("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH")
        c.allowedHeaders = listOf("*")
        c.allowCredentials = true
        val s = UrlBasedCorsConfigurationSource()
        s.registerCorsConfiguration("/**", c)
        return s
    }
}

// ─── Global Exception Handler ──────────────────────────────────────────────────

@RestControllerAdvice
class GlobalExceptionHandler(private val mapper: ObjectMapper) {

    @ExceptionHandler(IllegalArgumentException::class)
    fun badRequest(ex: IllegalArgumentException) =
        org.springframework.http.ResponseEntity.status(HttpStatus.BAD_REQUEST)
            .body(ErrorResponse(400, "Bad Request", ex.message ?: "Invalid request"))

    @ExceptionHandler(IllegalAccessException::class)
    fun forbidden(ex: IllegalAccessException) =
        org.springframework.http.ResponseEntity.status(HttpStatus.FORBIDDEN)
            .body(ErrorResponse(403, "Forbidden", ex.message ?: "Access denied"))

    @ExceptionHandler(NoSuchElementException::class)
    fun notFound(ex: NoSuchElementException) =
        org.springframework.http.ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(ErrorResponse(404, "Not Found", ex.message ?: "Resource not found"))

    @ExceptionHandler(Exception::class)
    fun internalError(ex: Exception) =
        org.springframework.http.ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
            .body(ErrorResponse(500, "Internal Server Error", "An unexpected error occurred. Please try again."))
}
