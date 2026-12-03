package com.rlsistemas.gestion.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.rlsistemas.gestion.model.CategoryDocument;
import jakarta.validation.constraints.NotBlank;

import java.time.Instant;

public class CategoryDtos {

    public static class CategoryRequest {
        @NotBlank(message = "El nombre de la categoría es requerido")
        private String name;

        public CategoryRequest() {
        }

        public CategoryRequest(String name) {
            this.name = name;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }
    }

    public static class CategoryResponse {
        private Long id;
        private String name;

        @JsonProperty("created_at")
        private Instant createdAt;

        @JsonProperty("updated_at")
        private Instant updatedAt;

        public static CategoryResponse fromDocument(CategoryDocument doc) {
            CategoryResponse res = new CategoryResponse();
            res.setId(doc.getId());
            res.setName(doc.getName());
            res.setCreatedAt(doc.getCreatedAt());
            res.setUpdatedAt(doc.getUpdatedAt());
            return res;
        }

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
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
}
