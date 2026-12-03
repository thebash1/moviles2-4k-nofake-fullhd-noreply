package com.rlsistemas.gestion.service;

import com.rlsistemas.gestion.dto.DashboardDtos.DashboardStatsResponse;
import com.rlsistemas.gestion.dto.DashboardDtos.LowStockProductDto;
import com.rlsistemas.gestion.dto.DashboardDtos.RecentSaleDto;
import com.rlsistemas.gestion.model.ProductDocument;
import com.rlsistemas.gestion.model.QuoteDocument;
import com.rlsistemas.gestion.repository.ProductRepository;
import com.rlsistemas.gestion.repository.QuoteRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final ProductRepository productRepository;
    private final QuoteRepository quoteRepository;

    public DashboardService(ProductRepository productRepository, QuoteRepository quoteRepository) {
        this.productRepository = productRepository;
        this.quoteRepository = quoteRepository;
    }

    public DashboardStatsResponse getStats() {
        List<ProductDocument> activeProducts = productRepository.findByActiveTrue(
                Sort.by(Sort.Direction.ASC, "stock")
        );

        List<ProductDocument> allLowStock = activeProducts.stream()
                .filter(p -> p.getStock() <= p.getMinStock())
                .sorted(Comparator.comparingInt(ProductDocument::getStock))
                .collect(Collectors.toList());

        List<LowStockProductDto> topLowStock = allLowStock.stream()
                .limit(10)
                .map(p -> new LowStockProductDto(
                        p.getId(),
                        p.getName(),
                        p.getStock(),
                        p.getMinStock(),
                        p.getCategoryName()
                ))
                .collect(Collectors.toList());

        List<QuoteDocument> allQuotes = quoteRepository.findAll(
                Sort.by(Sort.Direction.DESC, "createdAt", "id")
        );

        long realCount = allQuotes.stream()
                .filter(q -> "REAL".equalsIgnoreCase(q.getMode()))
                .count();
        long demoCount = allQuotes.stream()
                .filter(q -> "DEMO".equalsIgnoreCase(q.getMode()))
                .count();

        BigDecimal totalSales = allQuotes.stream()
                .filter(q -> "REAL".equalsIgnoreCase(q.getMode()) && "COMPLETED".equalsIgnoreCase(q.getStatus()))
                .map(q -> q.getTotal() != null ? q.getTotal() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<RecentSaleDto> recentSales = allQuotes.stream()
                .filter(q -> "REAL".equalsIgnoreCase(q.getMode()))
                .limit(5)
                .map(q -> new RecentSaleDto(
                        q.getId(),
                        q.getClientName(),
                        q.getTotal(),
                        q.getCreatedAt()
                ))
                .collect(Collectors.toList());

        DashboardStatsResponse res = new DashboardStatsResponse();
        res.setTotalProducts(activeProducts.size());
        res.setLowStock(allLowStock.size());
        res.setTotalQuotes(allQuotes.size());
        res.setRealQuotes(realCount);
        res.setDemoQuotes(demoCount);
        res.setTotalSales(totalSales);
        res.setLowStockProducts(topLowStock);
        res.setRecentSales(recentSales);
        return res;
    }
}
