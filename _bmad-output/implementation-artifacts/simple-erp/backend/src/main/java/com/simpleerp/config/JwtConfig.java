package com.simpleerp.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Data
@Configuration
@ConfigurationProperties(prefix = "jwt")
public class JwtConfig {

    private String secret = "your-256-bit-secret-key-here-minimum-32-characters-long";
    private long expiration = 86400000;
    private String issuer = "simple-erp";
}
