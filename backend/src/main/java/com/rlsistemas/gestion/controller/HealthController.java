package com.rlsistemas.gestion.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@Tag(name = "Health", description = "Verificación de estado del servidor")
public class HealthController {

    @GetMapping({"/health", "/api/health"})
    @Operation(summary = "Verificar estado del servidor y API")
    public Map<String, String> health() {
        return Map.of(
                "status", "ok",
                "message", "Servidor Java Spring Boot + MongoDB funcionando ✅",
                "engine", "Spring Boot 3 + MongoDB"
        );
    }
}
