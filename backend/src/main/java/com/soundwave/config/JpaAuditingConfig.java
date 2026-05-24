package com.soundwave.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/**
 * Separate @EnableJpaAuditing config so @WebMvcTest slices
 * don't load JPA auditing (which requires a JPA context).
 */
@Configuration
@EnableJpaAuditing
public class JpaAuditingConfig {
}
