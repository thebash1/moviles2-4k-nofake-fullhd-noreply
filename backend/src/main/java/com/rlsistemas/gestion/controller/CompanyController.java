package com.rlsistemas.gestion.controller;

import com.rlsistemas.gestion.dto.CompanyDtos.CompanySettingsRequest;
import com.rlsistemas.gestion.dto.CompanyDtos.CompanySettingsResponse;
import com.rlsistemas.gestion.service.CompanyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/company")
@Tag(name = "Empresa", description = "Configuración de identidad corporativa, contacto y cotizaciones PDF")
public class CompanyController {

    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
        this.companyService = companyService;
    }

    @GetMapping
    @Operation(summary = "Obtener la configuración pública de la empresa")
    public CompanySettingsResponse getSettings() {
        return companyService.getSettings();
    }

    @PutMapping
    @Operation(summary = "Actualizar los datos de la empresa")
    public CompanySettingsResponse updateSettings(@Valid @RequestBody CompanySettingsRequest request) {
        return companyService.updateSettings(request);
    }

    @PostMapping(value = "/logo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Subir o actualizar el logotipo de la empresa")
    public CompanySettingsResponse uploadLogo(@RequestParam("logo") MultipartFile logo) {
        return companyService.uploadLogo(logo);
    }

    @DeleteMapping("/logo")
    @Operation(summary = "Restablecer el logotipo de la empresa al valor por defecto")
    public CompanySettingsResponse removeLogo() {
        return companyService.removeLogo();
    }
}
