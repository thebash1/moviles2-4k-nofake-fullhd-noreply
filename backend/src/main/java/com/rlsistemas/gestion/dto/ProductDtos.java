package com.rlsistemas.gestion.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.rlsistemas.gestion.model.ProductDocument;

import java.math.BigDecimal;
import java.time.Instant;

public class ProductDtos {

    public static class ProductResponse {
        private Long id;
        private String name;
        private String description;
        private BigDecimal price;
        private int stock;

        @JsonProperty("min_stock")
        private int minStock;

        @JsonProperty("image_url")
        private String imageUrl;

        private boolean active;

        @JsonProperty("category_id")
        private Long categoryId;

        @JsonProperty("category_name")
        private String categoryName;

        @JsonProperty("created_at")
        private Instant createdAt;

        @JsonProperty("updated_at")
        private Instant updatedAt;

        public static ProductResponse fromDocument(ProductDocument doc) {
            ProductResponse res = new ProductResponse();
            res.setId(doc.getId());
            res.setName(doc.getName());
            res.setDescription(doc.getDescription());
            res.setPrice(doc.getPrice());
            res.setStock(doc.getStock());
            res.setMinStock(doc.getMinStock());
            res.setImageUrl(doc.getImageUrl());
            res.setActive(doc.isActive());
            res.setCategoryId(doc.getCategoryId());
            res.setCategoryName(doc.getCategoryName());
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

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }

        public BigDecimal getPrice() {
            return price;
        }

        public void setPrice(BigDecimal price) {
            this.price = price;
        }

        public int getStock() {
            return stock;
        }

        public void setStock(int stock) {
            this.stock = stock;
        }

        public int getMinStock() {
            return minStock;
        }

        public void setMinStock(int minStock) {
            this.minStock = minStock;
        }

        public String getImageUrl() {
            return imageUrl;
        }

        public void setImageUrl(String imageUrl) {
            this.imageUrl = imageUrl;
        }

        public boolean isActive() {
            return active;
        }

        public void setActive(boolean active) {
            this.active = active;
        }

        public Long getCategoryId() {
            return categoryId;
        }

        public void setCategoryId(Long categoryId) {
            this.categoryId = categoryId;
        }

        public String getCategoryName() {
            return categoryName;
        }

        public void setCategoryName(String categoryName) {
            this.categoryName = categoryName;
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
