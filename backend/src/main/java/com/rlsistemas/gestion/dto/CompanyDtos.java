package com.rlsistemas.gestion.dto;

import com.rlsistemas.gestion.model.CompanySettingsDocument;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public class CompanyDtos {

    public static class CompanySettingsRequest {
        @NotBlank(message = "El nombre de la empresa es requerido")
        @Size(max = 120, message = "El nombre de la empresa no puede superar 120 caracteres")
        private String businessName;

        @NotBlank(message = "El nombre del propietario o asesor es requerido")
        @Size(max = 120, message = "El nombre del propietario no puede superar 120 caracteres")
        private String ownerName;

        @Size(max = 120, message = "El eslogan o actividad no puede superar 120 caracteres")
        private String tagline;

        @Size(max = 60, message = "El NIT no puede superar 60 caracteres")
        private String nit;

        @Size(max = 180, message = "La dirección no puede superar 180 caracteres")
        private String address;

        @Size(max = 120, message = "La ciudad no puede superar 120 caracteres")
        private String city;

        @Size(max = 120, message = "Los teléfonos no pueden superar 120 caracteres")
        private String phones;

        @Min(value = 1, message = "La vigencia debe ser mínimo 1 día")
        @Max(value = 365, message = "La vigencia no puede superar 365 días")
        private Integer quoteValidityDays;

        @Size(max = 600, message = "Las observaciones no pueden superar 600 caracteres")
        private String quoteNotes;

        public CompanySettingsRequest() {
        }

        public String getBusinessName() {
            return businessName;
        }

        public void setBusinessName(String businessName) {
            this.businessName = businessName;
        }

        public String getOwnerName() {
            return ownerName;
        }

        public void setOwnerName(String ownerName) {
            this.ownerName = ownerName;
        }

        public String getTagline() {
            return tagline;
        }

        public void setTagline(String tagline) {
            this.tagline = tagline;
        }

        public String getNit() {
            return nit;
        }

        public void setNit(String nit) {
            this.nit = nit;
        }

        public String getAddress() {
            return address;
        }

        public void setAddress(String address) {
            this.address = address;
        }

        public String getCity() {
            return city;
        }

        public void setCity(String city) {
            this.city = city;
        }

        public String getPhones() {
            return phones;
        }

        public void setPhones(String phones) {
            this.phones = phones;
        }

        public Integer getQuoteValidityDays() {
            return quoteValidityDays;
        }

        public void setQuoteValidityDays(Integer quoteValidityDays) {
            this.quoteValidityDays = quoteValidityDays;
        }

        public String getQuoteNotes() {
            return quoteNotes;
        }

        public void setQuoteNotes(String quoteNotes) {
            this.quoteNotes = quoteNotes;
        }
    }

    public static class CompanySettingsResponse {
        private Long id;
        private String businessName;
        private String ownerName;
        private String tagline;
        private String nit;
        private String address;
        private String city;
        private String phones;
        private String logoUrl;
        private Integer quoteValidityDays;
        private String quoteNotes;
        private Instant updatedAt;

        public static CompanySettingsResponse fromDocument(CompanySettingsDocument doc) {
            CompanySettingsResponse res = new CompanySettingsResponse();
            res.setId(doc.getId());
            res.setBusinessName(doc.getBusinessName());
            res.setOwnerName(doc.getOwnerName());
            res.setTagline(doc.getTagline());
            res.setNit(doc.getNit());
            res.setAddress(doc.getAddress());
            res.setCity(doc.getCity());
            res.setPhones(doc.getPhones());
            res.setLogoUrl(doc.getLogoUrl());
            res.setQuoteValidityDays(doc.getQuoteValidityDays() != null ? doc.getQuoteValidityDays() : 2);
            res.setQuoteNotes(doc.getQuoteNotes());
            res.setUpdatedAt(doc.getUpdatedAt());
            return res;
        }

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getBusinessName() {
            return businessName;
        }

        public void setBusinessName(String businessName) {
            this.businessName = businessName;
        }

        public String getOwnerName() {
            return ownerName;
        }

        public void setOwnerName(String ownerName) {
            this.ownerName = ownerName;
        }

        public String getTagline() {
            return tagline;
        }

        public void setTagline(String tagline) {
            this.tagline = tagline;
        }

        public String getNit() {
            return nit;
        }

        public void setNit(String nit) {
            this.nit = nit;
        }

        public String getAddress() {
            return address;
        }

        public void setAddress(String address) {
            this.address = address;
        }

        public String getCity() {
            return city;
        }

        public void setCity(String city) {
            this.city = city;
        }

        public String getPhones() {
            return phones;
        }

        public void setPhones(String phones) {
            this.phones = phones;
        }

        public String getLogoUrl() {
            return logoUrl;
        }

        public void setLogoUrl(String logoUrl) {
            this.logoUrl = logoUrl;
        }

        public Integer getQuoteValidityDays() {
            return quoteValidityDays;
        }

        public void setQuoteValidityDays(Integer quoteValidityDays) {
            this.quoteValidityDays = quoteValidityDays;
        }

        public String getQuoteNotes() {
            return quoteNotes;
        }

        public void setQuoteNotes(String quoteNotes) {
            this.quoteNotes = quoteNotes;
        }

        public Instant getUpdatedAt() {
            return updatedAt;
        }

        public void setUpdatedAt(Instant updatedAt) {
            this.updatedAt = updatedAt;
        }
    }
}
