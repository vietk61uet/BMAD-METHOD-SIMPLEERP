package com.simpleerp.config;

import com.simpleerp.entity.Role;
import com.simpleerp.entity.User;
import com.simpleerp.repository.UserRepository;
import com.simpleerp.security.JwtTokenProvider;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class RoleBasedAccessControlTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private UserRepository userRepository;

    private String createTokenForUser(String username, List<String> roleNames) {
        Set<Role> roles = new java.util.HashSet<>();
        for (String roleName : roleNames) {
            Role role = new Role();
            role.setId(UUID.randomUUID());
            role.setName(roleName);
            roles.add(role);
        }

        User user = User.builder()
                .id(UUID.randomUUID())
                .username(username)
                .passwordHash("$2a$12$hashed")
                .firstName("Test")
                .lastName("User")
                .email(username + "@example.com")
                .isActive(true)
                .roles(roles)
                .build();

        when(userRepository.findByUsername(username)).thenReturn(Optional.of(user));

        return jwtTokenProvider.createToken(
                username, user.getId(), user.getEmail(),
                user.getFirstName(), user.getLastName(),
                roleNames);
    }

    @Test
    void viewerCanGetEmployees() throws Exception {
        String token = createTokenForUser("viewer", List.of("VIEWER"));

        mockMvc.perform(get("/api/employees")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void viewerCannotPostEmployees() throws Exception {
        String token = createTokenForUser("viewer", List.of("VIEWER"));

        mockMvc.perform(post("/api/employees")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCanPostEmployees() throws Exception {
        String token = createTokenForUser("admin", List.of("ADMIN"));

        mockMvc.perform(post("/api/employees")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void managerCanPostEmployees() throws Exception {
        String token = createTokenForUser("manager", List.of("MANAGER"));

        mockMvc.perform(post("/api/employees")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());
    }
}
