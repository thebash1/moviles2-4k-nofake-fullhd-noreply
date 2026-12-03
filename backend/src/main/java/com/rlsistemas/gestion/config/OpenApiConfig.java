package com.rlsistemas.gestion.config;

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

    @Bean
    public OpenAPI customOpenAPI() {
        final String securitySchemeName = "bearerAuth";
        return new OpenAPI()
                .info(new Info()
                        .title("RL Sistemas - Sistema de Gestión Móviles Octa API")
                        .version("1.0.0")
                        .description("API REST en Java Spring Boot + MongoDB para gestión de inventario, categorías, cotizaciones (DEMO/REAL) y métricas de RL Sistemas - Rafael Jácome (Cámaras de Seguridad, Aguachica - Cesar).")
                        .contact(new Contact()
                                .name("RL Sistemas - Rafael Jácome")
                                .email("admin@sistema.com")))
                .addSecurityItem(new SecurityRequirement().addList(securitySchemeName))
                .components(new Components()
                        .addSecuritySchemes(securitySchemeName,
                                new SecurityScheme()
                                        .name(securitySchemeName)
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")));
    }
}
