package com.soundwave.config;

import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
@SecurityScheme(name = "bearerAuth", type = SecuritySchemeType.HTTP, scheme = "bearer", bearerFormat = "JWT", description = "Enter the JWT token obtained from /api/auth/login")
public class OpenApiConfig {

    @Bean
    public OpenAPI soundWaveOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("SoundWave API")
                        .version("1.0.0")
                        .description("Production-grade Music Streaming Platform REST API. " +
                                "Authenticate via POST /api/auth/login to get a JWT token, " +
                                "then click 'Authorize' and enter: Bearer {token}")
                        .contact(new Contact()
                                .name("SoundWave Dev Team")
                                .email("dev@soundwave.com")
                                .url("https://soundwave.com"))
                        .license(new License().name("MIT").url("https://opensource.org/licenses/MIT")))
                .servers(List.of(
                        new Server().url("http://localhost:8080").description("Local Development"),
                        new Server().url("https://api.soundwave.com").description("Production")))
                .addSecurityItem(new SecurityRequirement().addList("bearerAuth"));
    }
}
