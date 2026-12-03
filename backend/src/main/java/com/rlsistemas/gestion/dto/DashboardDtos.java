package com.rlsistemas.gestion.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

public class DashboardDtos {

    public static class LowStockProductDto {
        private Long id;
        private String name;
        private int stock;

        @JsonProperty("min_stock")
        private int minStock;

        @JsonProperty("category_name")
        private String categoryName;

        public LowStockProductDto() {
        }

        public LowStockProductDto(Long id, String name, int stock, int minStock, String categoryName) {
            this.id = id;
            this.name = name;
            this.stock = stock;
            this.minStock = minStock;
            this.categoryName = categoryName;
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

        public String getCategoryName() {
            return categoryName;
        }

        public void setCategoryName(String categoryName) {
            this.categoryName = categoryName;
        }
    }

    public static class RecentSaleDto {
        private Long id;

        @JsonProperty("client_name")
        private String clientName;

        private BigDecimal total;

        @JsonProperty("created_at")
        private Instant createdAt;

        public RecentSaleDto() {
        }

        public RecentSaleDto(Long id, String clientName, BigDecimal total, Instant createdAt) {
            this.id = id;
            this.clientName = clientName;
            this.total = total;
            this.createdAt = createdAt;
        }

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getClientName() {
            return clientName;
        }

        public void setClientName(String clientName) {
            this.clientName = clientName;
        }

        public BigDecimal getTotal() {
            return total;
        }

        public void setTotal(BigDecimal total) {
            this.total = total;
        }

        public Instant getCreatedAt() {
            return createdAt;
        }

        public void setCreatedAt(Instant createdAt) {
            this.createdAt = createdAt;
        }
    }

    public static class DashboardStatsResponse {
        private long totalProducts;
        private long lowStock;
        private long totalQuotes;
        private long realQuotes;
        private long demoQuotes;
        private BigDecimal totalSales = BigDecimal.ZERO;
        private List<LowStockProductDto> lowStockProducts = new ArrayList<>();
        private List<RecentSaleDto> recentSales = new ArrayList<>();

        public long getTotalProducts() {
            return totalProducts;
        }

        public void setTotalProducts(long totalProducts) {
            this.totalProducts = totalProducts;
        }

        public long getLowStock() {
            return lowStock;
        }

        public void setLowStock(long lowStock) {
            this.lowStock = lowStock;
        }

        public long getTotalQuotes() {
            return totalQuotes;
        }

        public void setTotalQuotes(long totalQuotes) {
            this.totalQuotes = totalQuotes;
        }

        public long getRealQuotes() {
            return realQuotes;
        }

        public void setRealQuotes(long realQuotes) {
            this.realQuotes = realQuotes;
        }

        public long getDemoQuotes() {
            return demoQuotes;
        }

        public void setDemoQuotes(long demoQuotes) {
            this.demoQuotes = demoQuotes;
        }

        public BigDecimal getTotalSales() {
            return totalSales;
        }

        public void setTotalSales(BigDecimal totalSales) {
            this.totalSales = totalSales;
        }

        public List<LowStockProductDto> getLowStockProducts() {
            return lowStockProducts;
        }

        public void setLowStockProducts(List<LowStockProductDto> lowStockProducts) {
            this.lowStockProducts = lowStockProducts;
        }

        public List<RecentSaleDto> getRecentSales() {
            return recentSales;
        }

        public void setRecentSales(List<RecentSaleDto> recentSales) {
            this.recentSales = recentSales;
        }
    }
}
