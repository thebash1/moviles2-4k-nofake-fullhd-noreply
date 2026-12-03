package com.rlsistemas.gestion.service;

import com.rlsistemas.gestion.dto.CompanyDtos.CompanySettingsRequest;
import com.rlsistemas.gestion.dto.CompanyDtos.CompanySettingsResponse;
import com.rlsistemas.gestion.exception.AppException;
import com.rlsistemas.gestion.model.CompanySettingsDocument;
import com.rlsistemas.gestion.repository.CompanySettingsRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.Instant;

@Service
public class CompanyService {

    private final CompanySettingsRepository companyRepository;
    private final Path uploadsPath;

    public CompanyService(
            CompanySettingsRepository companyRepository,
            @Value("${app.uploads.dir:uploads}") String uploadsDir) {
        this.companyRepository = companyRepository;
        this.uploadsPath = Paths.get(uploadsDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.uploadsPath);
        } catch (IOException ignored) {
        }
    }

    public CompanySettingsResponse getSettings() {
        CompanySettingsDocument doc = getOrCreate();
        return CompanySettingsResponse.fromDocument(doc);
    }

    public CompanySettingsResponse updateSettings(CompanySettingsRequest req) {
        CompanySettingsDocument doc = getOrCreate();
        doc.setBusinessName(cleanRequired(req.getBusinessName(), "El nombre de la empresa es requerido"));
        doc.setOwnerName(cleanRequired(req.getOwnerName(), "El nombre del propietario o asesor es requerido"));
        doc.setTagline(cleanNullable(req.getTagline()));
        doc.setNit(cleanNullable(req.getNit()));
        doc.setAddress(cleanNullable(req.getAddress()));
        doc.setCity(cleanNullable(req.getCity()));
        doc.setPhones(cleanNullable(req.getPhones()));
        if (req.getQuoteValidityDays() != null) {
            doc.setQuoteValidityDays(Math.max(1, Math.min(365, req.getQuoteValidityDays())));
        }
        doc.setQuoteNotes(cleanNullable(req.getQuoteNotes()));
        doc.setUpdatedAt(Instant.now());
        companyRepository.save(doc);
        return CompanySettingsResponse.fromDocument(doc);
    }

    public CompanySettingsResponse uploadLogo(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new AppException("Debes seleccionar una imagen para el logo", 400);
        }
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new AppException("Solo se permiten imágenes para el logo", 400);
        }

        String originalName = file.getOriginalFilename();
        String ext = ".png";
        if (originalName != null && originalName.contains(".")) {
            ext = originalName.substring(originalName.lastIndexOf(".")).toLowerCase();
        }
        String filename = "company_logo_" + System.currentTimeMillis() + ext;

        try {
            Files.createDirectories(uploadsPath);
            Path target = uploadsPath.resolve(filename);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

            CompanySettingsDocument doc = getOrCreate();
            doc.setLogoUrl("/uploads/" + filename);
            doc.setUpdatedAt(Instant.now());
            companyRepository.save(doc);
            return CompanySettingsResponse.fromDocument(doc);
        } catch (IOException ex) {
            throw new AppException("No se pudo guardar el logo de la empresa", 500);
        }
    }

    public CompanySettingsResponse removeLogo() {
        CompanySettingsDocument doc = getOrCreate();
        doc.setLogoUrl(null);
        doc.setUpdatedAt(Instant.now());
        companyRepository.save(doc);
        return CompanySettingsResponse.fromDocument(doc);
    }

    private CompanySettingsDocument getOrCreate() {
        return companyRepository.findById(CompanySettingsDocument.SINGLETON_ID)
                .orElseGet(() -> companyRepository.save(CompanySettingsDocument.defaults()));
    }

    private String cleanRequired(String val, String errorMsg) {
        if (val == null || val.trim().isEmpty()) {
            throw new AppException(errorMsg, 400);
        }
        return val.trim();
    }

    private String cleanNullable(String val) {
        return (val != null && !val.trim().isEmpty()) ? val.trim() : "";
    }
}
