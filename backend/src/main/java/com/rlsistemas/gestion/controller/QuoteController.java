package com.rlsistemas.gestion.controller;

import com.rlsistemas.gestion.dto.QuoteDtos.QuoteRequest;
import com.rlsistemas.gestion.dto.QuoteDtos.QuoteResponse;
import com.rlsistemas.gestion.security.AuthenticatedUser;
import com.rlsistemas.gestion.service.QuoteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/quotes")
@Tag(name = "Cotizaciones y Ventas", description = "Creación, edición, consulta e historial de cotizaciones DEMO y REAL")
public class QuoteController {

    private final QuoteService quoteService;

    public QuoteController(QuoteService quoteService) {
        this.quoteService = quoteService;
    }

    @GetMapping
    @Operation(summary = "Listar historial de cotizaciones con filtro de modo, búsqueda y paginación")
    public List<QuoteResponse> getAll(
            @RequestParam(required = false) String mode,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "50") int limit,
            @RequestParam(defaultValue = "0") int offset) {
        return quoteService.getAll(mode, search, limit, offset);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener el detalle completo de una cotización y sus ítems")
    public QuoteResponse getOne(@PathVariable Long id) {
        return quoteService.getOne(id);
    }

    @PostMapping
    @Operation(summary = "Crear una nueva cotización (DEMO o REAL)")
    public ResponseEntity<QuoteResponse> create(
            @Valid @RequestBody QuoteRequest request,
            @AuthenticationPrincipal AuthenticatedUser user) {
        QuoteResponse created = quoteService.create(request, user);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar una cotización existente recalculando stock")
    public QuoteResponse update(
            @PathVariable Long id,
            @Valid @RequestBody QuoteRequest request,
            @AuthenticationPrincipal AuthenticatedUser user) {
        return quoteService.update(id, request, user);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar una cotización y restituir su stock si era REAL")
    public Map<String, String> delete(@PathVariable Long id) {
        return quoteService.delete(id);
    }
}
