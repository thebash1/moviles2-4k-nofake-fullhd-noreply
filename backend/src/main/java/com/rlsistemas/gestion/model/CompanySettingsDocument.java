package com.rlsistemas.gestion.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "company_settings")
public class CompanySettingsDocument {

    public static final Long SINGLETON_ID = 1L;

    @Id
    private Long id = SINGLETON_ID;

    private String businessName = "RL Sistemas";
    private String ownerName = "Rafael Jácome";
    private String tagline = "Cámaras de Seguridad";
    private String nit = "1065885701";
    private String address = "Calle 5 # 3-76 Local 1";
    private String city = "Aguachica · Cesar (Colombia)";
    private String phones = "318 815 6992 · 314 797 3129";
    private String logoUrl;
    private Integer quoteValidityDays = 2;
    private String quoteNotes = "Los precios incluyen equipos de alta calidad con garantía directa del fabricante.";

    private Instant createdAt = Instant.now();
    private Instant updatedAt = Instant.now();

    public CompanySettingsDocument() {
    }

    public static CompanySettingsDocument defaults() {
        CompanySettingsDocument doc = new CompanySettingsDocument();
        doc.setId(SINGLETON_ID);
        doc.setCreatedAt(Instant.now());
        doc.setUpdatedAt(Instant.now());
        return doc;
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

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}
