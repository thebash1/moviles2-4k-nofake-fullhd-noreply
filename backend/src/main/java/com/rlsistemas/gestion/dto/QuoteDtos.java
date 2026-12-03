package com.rlsistemas.gestion.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.rlsistemas.gestion.model.QuoteDocument;
import com.rlsistemas.gestion.model.QuoteItemEmbedded;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

public class QuoteDtos {

    public static class QuoteProductItemRequest {
        @JsonProperty("product_id")
        @Positive(message = "product_id debe ser positivo")
        private Long productId;

        @Positive(message = "La cantidad debe ser mayor a 0")
        private int quantity;

        @JsonProperty("unit_price")
        @PositiveOrZero(message = "El precio unitario no puede ser negativo")
        private BigDecimal unitPrice;

        public Long getProductId() {
            return productId;
        }

        public void setProductId(Long productId) {
            this.productId = productId;
        }

        public int getQuantity() {
            return quantity;
        }

        public void setQuantity(int quantity) {
            this.quantity = quantity;
        }

        public BigDecimal getUnitPrice() {
            return unitPrice;
        }

        public void setUnitPrice(BigDecimal unitPrice) {
            this.unitPrice = unitPrice;
        }
    }

    public static class QuoteLaborItemRequest {
        @NotBlank(message = "La descripción del servicio es requerida")
        private String description;

        @Positive(message = "La cantidad del servicio debe ser mayor a 0")
        private int quantity;

        @JsonProperty("unit_price")
        @PositiveOrZero(message = "El precio unitario del servicio no puede ser negativo")
        private BigDecimal unitPrice;

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }

        public int getQuantity() {
            return quantity;
        }

        public void setQuantity(int quantity) {
            this.quantity = quantity;
        }

        public BigDecimal getUnitPrice() {
            return unitPrice;
        }

        public void setUnitPrice(BigDecimal unitPrice) {
            this.unitPrice = unitPrice;
        }
    }

    public static class QuoteRequest {
        @NotBlank(message = "El modo de cotización (DEMO o REAL) es requerido")
        private String mode;

        @JsonProperty("client_name")
        private String clientName;

        @JsonProperty("client_info")
        private String clientInfo;

        @JsonProperty("client_phone")
        private String clientPhone;

        @Valid
        private List<QuoteProductItemRequest> items = new ArrayList<>();

        @JsonProperty("labor_items")
        @Valid
        private List<QuoteLaborItemRequest> laborItems = new ArrayList<>();

        public String getMode() {
            return mode;
        }

        public void setMode(String mode) {
            this.mode = mode;
        }

        public String getClientName() {
            return clientName;
        }

        public void setClientName(String clientName) {
            this.clientName = clientName;
        }

        public String getClientInfo() {
            return clientInfo;
        }

        public void setClientInfo(String clientInfo) {
            this.clientInfo = clientInfo;
        }

        public String getClientPhone() {
            return clientPhone;
        }

        public void setClientPhone(String clientPhone) {
            this.clientPhone = clientPhone;
        }

        public List<QuoteProductItemRequest> getItems() {
            return items;
        }

        public void setItems(List<QuoteProductItemRequest> items) {
            this.items = items != null ? items : new ArrayList<>();
        }

        public List<QuoteLaborItemRequest> getLaborItems() {
            return laborItems;
        }

        public void setLaborItems(List<QuoteLaborItemRequest> laborItems) {
            this.laborItems = laborItems != null ? laborItems : new ArrayList<>();
        }
    }

    public static class QuoteItemResponse {
        private Long id;

        @JsonProperty("item_type")
        private String itemType;

        @JsonProperty("product_id")
        private Long productId;

        @JsonProperty("product_name")
        private String productName;

        private String description;

        @JsonProperty("image_url")
        private String imageUrl;

        private int quantity;

        @JsonProperty("unit_price")
        private BigDecimal unitPrice;

        private BigDecimal subtotal;

        public static QuoteItemResponse fromEmbedded(QuoteItemEmbedded item) {
            QuoteItemResponse res = new QuoteItemResponse();
            res.setId(item.getId());
            res.setItemType(item.getItemType());
            res.setProductId(item.getProductId());
            res.setProductName(item.getProductName() != null ? item.getProductName() : item.getDescription());
            res.setDescription(item.getDescription());
            res.setImageUrl(item.getImageUrl());
            res.setQuantity(item.getQuantity());
            res.setUnitPrice(item.getUnitPrice());
            res.setSubtotal(item.getSubtotal());
            return res;
        }

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getItemType() {
            return itemType;
        }

        public void setItemType(String itemType) {
            this.itemType = itemType;
        }

        public Long getProductId() {
            return productId;
        }

        public void setProductId(Long productId) {
            this.productId = productId;
        }

        public String getProductName() {
            return productName;
        }

        public void setProductName(String productName) {
            this.productName = productName;
        }

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }

        public String getImageUrl() {
            return imageUrl;
        }

        public void setImageUrl(String imageUrl) {
            this.imageUrl = imageUrl;
        }

        public int getQuantity() {
            return quantity;
        }

        public void setQuantity(int quantity) {
            this.quantity = quantity;
        }

        public BigDecimal getUnitPrice() {
            return unitPrice;
        }

        public void setUnitPrice(BigDecimal unitPrice) {
            this.unitPrice = unitPrice;
        }

        public BigDecimal getSubtotal() {
            return subtotal;
        }

        public void setSubtotal(BigDecimal subtotal) {
            this.subtotal = subtotal;
        }
    }

    public static class QuoteResponse {
        private Long id;
        private String mode;
        private String status;
        private BigDecimal total;

        @JsonProperty("client_name")
        private String clientName;

        @JsonProperty("client_info")
        private String clientInfo;

        @JsonProperty("client_phone")
        private String clientPhone;

        @JsonProperty("user_id")
        private Long userId;

        @JsonProperty("created_by_name")
        private String createdByName;

        @JsonProperty("created_at")
        private Instant createdAt;

        @JsonProperty("updated_at")
        private Instant updatedAt;

        private List<QuoteItemResponse> items = new ArrayList<>();

        public static QuoteResponse fromDocument(QuoteDocument doc, boolean includeItems) {
            QuoteResponse res = new QuoteResponse();
            res.setId(doc.getId());
            res.setMode(doc.getMode());
            res.setStatus(doc.getStatus());
            res.setTotal(doc.getTotal());
            res.setClientName(doc.getClientName());
            res.setClientInfo(doc.getClientInfo());
            res.setClientPhone(doc.getClientPhone());
            res.setUserId(doc.getUserId());
            res.setCreatedByName(doc.getCreatedByName());
            res.setCreatedAt(doc.getCreatedAt());
            res.setUpdatedAt(doc.getUpdatedAt());
            if (includeItems && doc.getItems() != null) {
                res.setItems(doc.getItems().stream()
                        .map(QuoteItemResponse::fromEmbedded)
                        .collect(Collectors.toList()));
            }
            return res;
        }

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getMode() {
            return mode;
        }

        public void setMode(String mode) {
            this.mode = mode;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }

        public BigDecimal getTotal() {
            return total;
        }

        public void setTotal(BigDecimal total) {
            this.total = total;
        }

        public String getClientName() {
            return clientName;
        }

        public void setClientName(String clientName) {
            this.clientName = clientName;
        }

        public String getClientInfo() {
            return clientInfo;
        }

        public void setClientInfo(String clientInfo) {
            this.clientInfo = clientInfo;
        }

        public String getClientPhone() {
            return clientPhone;
        }

        public void setClientPhone(String clientPhone) {
            this.clientPhone = clientPhone;
        }

        public Long getUserId() {
            return userId;
        }

        public void setUserId(Long userId) {
            this.userId = userId;
        }

        public String getCreatedByName() {
            return createdByName;
        }

        public void setCreatedByName(String createdByName) {
            this.createdByName = createdByName;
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

        public List<QuoteItemResponse> getItems() {
            return items;
        }

        public void setItems(List<QuoteItemResponse> items) {
            this.items = items;
        }
    }
}
