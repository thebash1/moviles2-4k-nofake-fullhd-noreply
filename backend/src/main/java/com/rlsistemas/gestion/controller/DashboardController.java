package com.rlsistemas.gestion.controller;

import com.rlsistemas.gestion.dto.DashboardDtos.DashboardStatsResponse;
import com.rlsistemas.gestion.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@Tag(name = "Dashboard", description = "Métricas operativas, alertas de stock bajo y ventas recientes")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/stats")
    @Operation(summary = "Obtener indicadores clave del tablero principal")
    public DashboardStatsResponse getStats() {
        return dashboardService.getStats();
    }
}
