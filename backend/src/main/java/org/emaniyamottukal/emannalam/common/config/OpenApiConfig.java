package org.emaniyamottukal.emannalam.common.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {
    private static final String SECURITY_SCHEME_NAME = "bearerAuth";

    @Bean
    public OpenAPI emanNalamOpenAPI() {
        return new OpenAPI()
            .info(new Info()
                .title("EMAN NALAM (ஈமான் நலம்) REST API")
                .version("1.0.0")
                .description("Centralized Trust Management API for Emaniya Mottukal covering Authentication, Users & Roles, Membership, Subscriptions, Donations, Welfare Assistance, Events, Volunteers, Notifications, and Reports.")
                .contact(new Contact()
                    .name("Emaniya Mottukal Trust Engineering")
                    .email("support@emaniyamottukal.org")))
            .addSecurityItem(new SecurityRequirement().addList(SECURITY_SCHEME_NAME))
            .components(new Components()
                .addSecuritySchemes(SECURITY_SCHEME_NAME, new SecurityScheme()
                    .name(SECURITY_SCHEME_NAME)
                    .type(SecurityScheme.Type.HTTP)
                    .scheme("bearer")
                    .bearerFormat("JWT")
                    .description("Provide JWT access token returned by POST /api/v1/auth/login or /api/v1/auth/register")));
    }
}
