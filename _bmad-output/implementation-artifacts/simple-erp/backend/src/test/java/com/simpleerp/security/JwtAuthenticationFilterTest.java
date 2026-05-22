package com.simpleerp.security;

import com.simpleerp.entity.Role;
import com.simpleerp.entity.User;
import com.simpleerp.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.HttpHeaders;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class JwtAuthenticationFilterTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private UserRepository userRepository;

    @Test
    void shouldReturn401WhenNoTokenProvided() throws Exception {
        mockMvc.perform(get("/api/employees"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldReturn401WhenTokenIsMalformed() throws Exception {
        mockMvc.perform(get("/api/employees")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer not-a-valid-token"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldReturn401WhenTokenIsExpired() throws Exception {
        String expiredToken = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ0ZXN0IiwiZXhwIjoxNTAwMDAwMDAwfQ.signature";

        mockMvc.perform(get("/api/employees")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + expiredToken))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldReturn200WhenValidTokenProvidedAndGetEndpointExists() throws Exception {
        Role viewerRole = new Role();
        viewerRole.setId(UUID.randomUUID());
        viewerRole.setName("VIEWER");

        User user = User.builder()
                .id(UUID.randomUUID())
                .username("testuser")
                .passwordHash("$2a$12$hashed")
                .firstName("Test")
                .lastName("User")
                .email("test@example.com")
                .isActive(true)
                .roles(Set.of(viewerRole))
                .build();

        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(user));

        String token = jwtTokenProvider.createToken(
                "testuser", user.getId(), user.getEmail(),
                user.getFirstName(), user.getLastName(),
                java.util.List.of("VIEWER"));

        mockMvc.perform(get("/api/employees")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk());
    }
}
