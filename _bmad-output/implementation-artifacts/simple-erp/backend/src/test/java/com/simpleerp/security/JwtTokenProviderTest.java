package com.simpleerp.security;

import com.simpleerp.config.JwtConfig;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtTokenProviderTest {

    private JwtTokenProvider jwtTokenProvider;
    private JwtConfig jwtConfig;

    @BeforeEach
    void setUp() {
        jwtConfig = new JwtConfig();
        jwtConfig.setSecret("test-secret-key-that-is-at-least-256-bits-long-for-hmac-sha256");
        jwtConfig.setExpiration(3600000);
        jwtConfig.setIssuer("test-issuer");
        jwtTokenProvider = new JwtTokenProvider(jwtConfig);
        jwtTokenProvider.init();
    }

    @Test
    void shouldGenerateValidTokenWithCorrectClaims() {
        UUID userId = UUID.randomUUID();
        String token = jwtTokenProvider.createToken(
                "testuser", userId, "test@example.com",
                "Test", "User", List.of("ADMIN", "MANAGER"));

        assertThat(token).isNotBlank();
        assertThat(jwtTokenProvider.validateToken(token)).isTrue();
        assertThat(jwtTokenProvider.getUsernameFromToken(token)).isEqualTo("testuser");
    }

    @Test
    void shouldRejectExpiredToken() {
        jwtConfig.setExpiration(1);
        jwtTokenProvider.init();

        String token = jwtTokenProvider.createToken(
                "testuser", UUID.randomUUID(), "test@example.com",
                "Test", "User", List.of("ADMIN"));

        try {
            Thread.sleep(10);
        } catch (InterruptedException ignored) {}

        assertThat(jwtTokenProvider.validateToken(token)).isFalse();
    }

    @Test
    void shouldRejectTokenWithWrongSecret() {
        String token = jwtTokenProvider.createToken(
                "testuser", UUID.randomUUID(), "test@example.com",
                "Test", "User", List.of("ADMIN"));

        JwtConfig wrongConfig = new JwtConfig();
        wrongConfig.setSecret("completely-different-secret-key-for-verification-testing");
        JwtTokenProvider wrongProvider = new JwtTokenProvider(wrongConfig);
        wrongProvider.init();

        assertThat(wrongProvider.validateToken(token)).isFalse();
    }

    @Test
    void shouldRejectMalformedToken() {
        assertThat(jwtTokenProvider.validateToken("not-a-valid-token")).isFalse();
        assertThat(jwtTokenProvider.validateToken("")).isFalse();
    }
}
