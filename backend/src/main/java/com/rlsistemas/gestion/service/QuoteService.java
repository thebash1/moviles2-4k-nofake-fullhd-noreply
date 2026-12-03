package com.rlsistemas.gestion.service;

import com.rlsistemas.gestion.dto.QuoteDtos.QuoteLaborItemRequest;
import com.rlsistemas.gestion.dto.QuoteDtos.QuoteProductItemRequest;
import com.rlsistemas.gestion.dto.QuoteDtos.QuoteRequest;
import com.rlsistemas.gestion.dto.QuoteDtos.QuoteResponse;
import com.rlsistemas.gestion.exception.AppException;
import com.rlsistemas.gestion.model.ProductDocument;
import com.rlsistemas.gestion.model.QuoteDocument;
import com.rlsistemas.gestion.model.QuoteItemEmbedded;
import com.rlsistemas.gestion.repository.ProductRepository;
import com.rlsistemas.gestion.repository.QuoteRepository;
import com.rlsistemas.gestion.security.AuthenticatedUser;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class QuoteService {

    private final QuoteRepository quoteRepository;
    private final ProductRepository productRepository;
    private final SequenceGeneratorService sequenceGenerator;

    public QuoteService(
            QuoteRepository quoteRepository,
            ProductRepository productRepository,
            SequenceGeneratorService sequenceGenerator) {
        this.quoteRepository = quoteRepository;
        this.productRepository = productRepository;
        this.sequenceGenerator = sequenceGenerator;
    }

    public QuoteResponse create(QuoteRequest req, AuthenticatedUser user) {
        validateQuoteRequest(req);
        String mode = req.getMode().trim().toUpperCase();

        List<QuoteItemEmbedded> embeddedItems = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;
        long itemCounter = 1L;

        // Validar productos y disponibilidad de stock
        Map<Long, ProductDocument> productsToUpdate = new LinkedHashMap<>();
        for (QuoteProductItemRequest item : req.getItems()) {
            ProductDocument product = productsToUpdate.computeIfAbsent(
                    item.getProductId(),
                    id -> productRepository.findByIdAndActiveTrue(id)
                            .orElseThrow(() -> new AppException("Producto ID " + id + " no encontrado", 404))
            );

            if ("REAL".equals(mode) && product.getStock() < item.getQuantity()) {
                throw new AppException(
                        "Stock insuficiente para \"" + product.getName() + "\". Disponible: " + product.getStock(),
                        400
                );
            }

            BigDecimal unitPrice = item.getUnitPrice() != null ? item.getUnitPrice() : product.getPrice();
            BigDecimal subtotal = unitPrice.multiply(BigDecimal.valueOf(item.getQuantity()));
            total = total.add(subtotal);

            QuoteItemEmbedded emb = new QuoteItemEmbedded();
            emb.setId(itemCounter++);
            emb.setItemType("product");
            emb.setProductId(product.getId());
            emb.setProductName(product.getName());
            emb.setDescription(product.getDescription());
            emb.setImageUrl(product.getImageUrl());
            emb.setQuantity(item.getQuantity());
            emb.setUnitPrice(unitPrice);
            emb.setSubtotal(subtotal);
            embeddedItems.add(emb);

            if ("REAL".equals(mode)) {
                product.setStock(product.getStock() - item.getQuantity());
                product.setUpdatedAt(Instant.now());
            }
        }

        // Mano de obra / servicios
        for (QuoteLaborItemRequest labor : req.getLaborItems()) {
            BigDecimal unitPrice = labor.getUnitPrice() != null ? labor.getUnitPrice() : BigDecimal.ZERO;
            BigDecimal subtotal = unitPrice.multiply(BigDecimal.valueOf(labor.getQuantity()));
            total = total.add(subtotal);

            QuoteItemEmbedded emb = new QuoteItemEmbedded();
            emb.setId(itemCounter++);
            emb.setItemType("labor");
            emb.setProductId(null);
            emb.setProductName(labor.getDescription().trim());
            emb.setDescription(labor.getDescription().trim());
            emb.setImageUrl(null);
            emb.setQuantity(labor.getQuantity());
            emb.setUnitPrice(unitPrice);
            emb.setSubtotal(subtotal);
            embeddedItems.add(emb);
        }

        if ("REAL".equals(mode) && !productsToUpdate.isEmpty()) {
            productRepository.saveAll(productsToUpdate.values());
        }

        QuoteDocument quote = new QuoteDocument();
        quote.setId(sequenceGenerator.generateSequence(QuoteDocument.SEQUENCE_NAME));
        quote.setMode(mode);
        quote.setStatus("COMPLETED");
        quote.setTotal(total);
        quote.setClientName(cleanNullable(req.getClientName()));
        quote.setClientInfo(cleanNullable(req.getClientInfo()));
        quote.setClientPhone(cleanNullable(req.getClientPhone()));
        quote.setUserId(user != null ? user.getId() : 1L);
        quote.setCreatedByName(user != null ? user.getName() : "Administrador");
        quote.setItems(embeddedItems);
        quote.setCreatedAt(Instant.now());
        quote.setUpdatedAt(Instant.now());

        quoteRepository.save(quote);
        return QuoteResponse.fromDocument(quote, true);
    }

    public QuoteResponse update(Long quoteId, QuoteRequest req, AuthenticatedUser user) {
        validateQuoteRequest(req);
        String newMode = req.getMode().trim().toUpperCase();

        QuoteDocument oldQuote = quoteRepository.findById(quoteId)
                .orElseThrow(() -> new AppException("Cotización no encontrada", 404));

        Map<Long, ProductDocument> productCache = new LinkedHashMap<>();

        // 1. Si la cotización original era REAL, restituir el stock en memoria primero
        if ("REAL".equalsIgnoreCase(oldQuote.getMode()) && oldQuote.getItems() != null) {
            for (QuoteItemEmbedded oldItem : oldQuote.getItems()) {
                if ("product".equalsIgnoreCase(oldItem.getItemType()) && oldItem.getProductId() != null) {
                    ProductDocument prod = productCache.computeIfAbsent(
                            oldItem.getProductId(),
                            id -> productRepository.findById(id).orElse(null)
                    );
                    if (prod != null) {
                        prod.setStock(prod.getStock() + oldItem.getQuantity());
                        prod.setUpdatedAt(Instant.now());
                    }
                }
            }
        }

        // 2. Validar nuevos productos y descontar si newMode == REAL
        List<QuoteItemEmbedded> newItems = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;
        long itemCounter = 1L;

        for (QuoteProductItemRequest item : req.getItems()) {
            ProductDocument product = productCache.computeIfAbsent(
                    item.getProductId(),
                    id -> productRepository.findByIdAndActiveTrue(id)
                            .orElseThrow(() -> new AppException("Producto ID " + id + " no encontrado", 404))
            );
            if (!product.isActive()) {
                throw new AppException("Producto ID " + item.getProductId() + " no encontrado o inactivo", 404);
            }

            if ("REAL".equals(newMode) && product.getStock() < item.getQuantity()) {
                throw new AppException(
                        "Stock insuficiente para \"" + product.getName() + "\". Disponible: " + product.getStock(),
                        400
                );
            }

            BigDecimal unitPrice = item.getUnitPrice() != null ? item.getUnitPrice() : product.getPrice();
            BigDecimal subtotal = unitPrice.multiply(BigDecimal.valueOf(item.getQuantity()));
            total = total.add(subtotal);

            QuoteItemEmbedded emb = new QuoteItemEmbedded();
            emb.setId(itemCounter++);
            emb.setItemType("product");
            emb.setProductId(product.getId());
            emb.setProductName(product.getName());
            emb.setDescription(product.getDescription());
            emb.setImageUrl(product.getImageUrl());
            emb.setQuantity(item.getQuantity());
            emb.setUnitPrice(unitPrice);
            emb.setSubtotal(subtotal);
            newItems.add(emb);

            if ("REAL".equals(newMode)) {
                product.setStock(product.getStock() - item.getQuantity());
                product.setUpdatedAt(Instant.now());
            }
        }

        for (QuoteLaborItemRequest labor : req.getLaborItems()) {
            BigDecimal unitPrice = labor.getUnitPrice() != null ? labor.getUnitPrice() : BigDecimal.ZERO;
            BigDecimal subtotal = unitPrice.multiply(BigDecimal.valueOf(labor.getQuantity()));
            total = total.add(subtotal);

            QuoteItemEmbedded emb = new QuoteItemEmbedded();
            emb.setId(itemCounter++);
            emb.setItemType("labor");
            emb.setProductId(null);
            emb.setProductName(labor.getDescription().trim());
            emb.setDescription(labor.getDescription().trim());
            emb.setImageUrl(null);
            emb.setQuantity(labor.getQuantity());
            emb.setUnitPrice(unitPrice);
            emb.setSubtotal(subtotal);
            newItems.add(emb);
        }

        if (!productCache.isEmpty()) {
            productRepository.saveAll(productCache.values());
        }

        oldQuote.setMode(newMode);
        oldQuote.setStatus("COMPLETED");
        oldQuote.setTotal(total);
        oldQuote.setClientName(cleanNullable(req.getClientName()));
        oldQuote.setClientInfo(cleanNullable(req.getClientInfo()));
        oldQuote.setClientPhone(cleanNullable(req.getClientPhone()));
        if (user != null) {
            oldQuote.setUserId(user.getId());
            oldQuote.setCreatedByName(user.getName());
        }
        oldQuote.setItems(newItems);
        oldQuote.setUpdatedAt(Instant.now());

        quoteRepository.save(oldQuote);
        return QuoteResponse.fromDocument(oldQuote, true);
    }

    public List<QuoteResponse> getAll(String mode, String search, int limit, int offset) {
        Sort sort = Sort.by(Sort.Direction.DESC, "createdAt", "id");
        List<QuoteDocument> docs;
        if (mode != null && !mode.trim().isEmpty()) {
            docs = quoteRepository.findByModeIgnoreCase(mode.trim(), sort);
        } else {
            docs = quoteRepository.findAll(sort);
        }

        String searchLower = (search != null && !search.trim().isEmpty()) ? search.trim().toLowerCase() : null;

        return docs.stream()
                .filter(q -> {
                    if (searchLower == null) {
                        return true;
                    }
                    String code = String.format("cot-%04d", q.getId());
                    boolean matchCode = code.contains(searchLower) || String.valueOf(q.getId()).contains(searchLower);
                    boolean matchName = q.getClientName() != null && q.getClientName().toLowerCase().contains(searchLower);
                    boolean matchInfo = q.getClientInfo() != null && q.getClientInfo().toLowerCase().contains(searchLower);
                    boolean matchPhone = q.getClientPhone() != null && q.getClientPhone().toLowerCase().contains(searchLower);
                    return matchCode || matchName || matchInfo || matchPhone;
                })
                .skip(Math.max(0, offset))
                .limit(limit > 0 ? limit : 100)
                .map(doc -> QuoteResponse.fromDocument(doc, false))
                .collect(Collectors.toList());
    }

    public QuoteResponse getOne(Long id) {
        QuoteDocument doc = quoteRepository.findById(id)
                .orElseThrow(() -> new AppException("Cotización no encontrada", 404));

        // Enriquecer con imagen actual si algún ítem histórico no tenía imageUrl
        if (doc.getItems() != null) {
            for (QuoteItemEmbedded item : doc.getItems()) {
                if ("product".equalsIgnoreCase(item.getItemType()) && item.getImageUrl() == null && item.getProductId() != null) {
                    productRepository.findById(item.getProductId())
                            .ifPresent(p -> item.setImageUrl(p.getImageUrl()));
                }
            }
        }
        return QuoteResponse.fromDocument(doc, true);
    }

    public Map<String, String> delete(Long id) {
        QuoteDocument quote = quoteRepository.findById(id)
                .orElseThrow(() -> new AppException("Cotización no encontrada", 404));

        if ("REAL".equalsIgnoreCase(quote.getMode()) && quote.getItems() != null) {
            List<ProductDocument> restored = new ArrayList<>();
            for (QuoteItemEmbedded item : quote.getItems()) {
                if ("product".equalsIgnoreCase(item.getItemType()) && item.getProductId() != null) {
                    productRepository.findById(item.getProductId()).ifPresent(prod -> {
                        prod.setStock(prod.getStock() + item.getQuantity());
                        prod.setUpdatedAt(Instant.now());
                        restored.add(prod);
                    });
                }
            }
            if (!restored.isEmpty()) {
                productRepository.saveAll(restored);
            }
        }

        quoteRepository.delete(quote);
        return Map.of("message", "Cotización eliminada correctamente");
    }

    private void validateQuoteRequest(QuoteRequest req) {
        if (req == null || req.getMode() == null) {
            throw new AppException("Datos de cotización inválidos", 400);
        }
        String mode = req.getMode().trim().toUpperCase();
        if (!"DEMO".equals(mode) && !"REAL".equals(mode)) {
            throw new AppException("El modo debe ser DEMO o REAL", 400);
        }
        boolean hasProducts = req.getItems() != null && !req.getItems().isEmpty();
        boolean hasLabor = req.getLaborItems() != null && !req.getLaborItems().isEmpty();
        if (!hasProducts && !hasLabor) {
            throw new AppException("Debes agregar al menos un producto o servicio", 400);
        }
    }

    private String cleanNullable(String val) {
        return (val != null && !val.trim().isEmpty()) ? val.trim() : null;
    }
}
