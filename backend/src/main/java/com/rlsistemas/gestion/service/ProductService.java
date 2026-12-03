package com.rlsistemas.gestion.service;

import com.rlsistemas.gestion.dto.CategoryDtos.CategoryResponse;
import com.rlsistemas.gestion.dto.ProductDtos.ProductResponse;
import com.rlsistemas.gestion.exception.AppException;
import com.rlsistemas.gestion.model.CategoryDocument;
import com.rlsistemas.gestion.model.ProductDocument;
import com.rlsistemas.gestion.repository.CategoryRepository;
import com.rlsistemas.gestion.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final SequenceGeneratorService sequenceGenerator;
    private final Path uploadsPath;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            SequenceGeneratorService sequenceGenerator,
            @Value("${app.uploads.dir:uploads}") String uploadsDir) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.sequenceGenerator = sequenceGenerator;
        this.uploadsPath = Paths.get(uploadsDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.uploadsPath);
        } catch (IOException ignored) {
        }
    }

    public List<ProductResponse> getAll(String search, String category, String lowStock) {
        List<ProductDocument> products = productRepository.findByActiveTrue(
                Sort.by(Sort.Direction.ASC, "name")
        );

        Long filterCatId = null;
        if (category != null && !category.trim().isEmpty()) {
            try {
                filterCatId = Long.parseLong(category.trim());
            } catch (NumberFormatException ignored) {
            }
        }
        final Long finalFilterCatId = filterCatId;
        final String searchLower = (search != null && !search.trim().isEmpty())
                ? search.trim().toLowerCase()
                : null;
        final boolean onlyLowStock = "true".equalsIgnoreCase(lowStock);

        return products.stream()
                .filter(p -> {
                    if (searchLower != null) {
                        boolean matchName = p.getName() != null && p.getName().toLowerCase().contains(searchLower);
                        boolean matchDesc = p.getDescription() != null && p.getDescription().toLowerCase().contains(searchLower);
                        if (!matchName && !matchDesc) {
                            return false;
                        }
                    }
                    if (finalFilterCatId != null) {
                        if (p.getCategoryId() == null || !p.getCategoryId().equals(finalFilterCatId)) {
                            return false;
                        }
                    }
                    if (onlyLowStock) {
                        if (p.getStock() > p.getMinStock()) {
                            return false;
                        }
                    }
                    return true;
                })
                .map(ProductResponse::fromDocument)
                .collect(Collectors.toList());
    }

    public ProductResponse getOne(Long id) {
        ProductDocument doc = productRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new AppException("Producto no encontrado", 404));
        return ProductResponse.fromDocument(doc);
    }

    public ProductResponse create(
            String name,
            String description,
            BigDecimal price,
            Integer stock,
            Integer minStock,
            Long categoryId,
            MultipartFile image) {

        if (name == null || name.trim().isEmpty()) {
            throw new AppException("El nombre del producto es requerido", 400);
        }
        if (price == null || price.compareTo(BigDecimal.ZERO) < 0) {
            throw new AppException("El precio debe ser mayor o igual a 0", 400);
        }

        ProductDocument doc = new ProductDocument();
        doc.setId(sequenceGenerator.generateSequence(ProductDocument.SEQUENCE_NAME));
        doc.setName(name.trim());
        doc.setDescription(description != null && !description.trim().isEmpty() ? description.trim() : null);
        doc.setPrice(price);
        doc.setStock(stock != null ? Math.max(0, stock) : 0);
        doc.setMinStock(minStock != null ? Math.max(0, minStock) : 5);
        doc.setActive(true);

        if (categoryId != null && categoryId > 0) {
            CategoryDocument cat = categoryRepository.findById(categoryId)
                    .orElseThrow(() -> new AppException("Categoría no encontrada", 404));
            doc.setCategoryId(cat.getId());
            doc.setCategoryName(cat.getName());
        } else {
            doc.setCategoryId(null);
            doc.setCategoryName(null);
        }

        if (image != null && !image.isEmpty()) {
            doc.setImageUrl(storeImage(image));
        }

        doc.setCreatedAt(Instant.now());
        doc.setUpdatedAt(Instant.now());
        productRepository.save(doc);
        return ProductResponse.fromDocument(doc);
    }

    public ProductResponse update(
            Long id,
            String name,
            String description,
            BigDecimal price,
            Integer stock,
            Integer minStock,
            Long categoryId,
            MultipartFile image) {

        ProductDocument doc = productRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new AppException("Producto no encontrado", 404));

        if (name != null && !name.trim().isEmpty()) {
            doc.setName(name.trim());
        }
        doc.setDescription(description != null && !description.trim().isEmpty() ? description.trim() : null);
        if (price != null) {
            if (price.compareTo(BigDecimal.ZERO) < 0) {
                throw new AppException("El precio no puede ser negativo", 400);
            }
            doc.setPrice(price);
        }
        if (stock != null) {
            doc.setStock(Math.max(0, stock));
        }
        if (minStock != null) {
            doc.setMinStock(Math.max(0, minStock));
        }

        if (categoryId != null && categoryId > 0) {
            CategoryDocument cat = categoryRepository.findById(categoryId)
                    .orElseThrow(() -> new AppException("Categoría no encontrada", 404));
            doc.setCategoryId(cat.getId());
            doc.setCategoryName(cat.getName());
        } else {
            doc.setCategoryId(null);
            doc.setCategoryName(null);
        }

        if (image != null && !image.isEmpty()) {
            doc.setImageUrl(storeImage(image));
        }

        doc.setUpdatedAt(Instant.now());
        productRepository.save(doc);
        return ProductResponse.fromDocument(doc);
    }

    public Map<String, String> remove(Long id) {
        ProductDocument doc = productRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new AppException("Producto no encontrado", 404));
        doc.setActive(false);
        doc.setUpdatedAt(Instant.now());
        productRepository.save(doc);
        return Map.of("message", "Producto eliminado");
    }

    public List<CategoryResponse> getCategories() {
        return categoryRepository.findAll(Sort.by(Sort.Direction.ASC, "name"))
                .stream()
                .map(CategoryResponse::fromDocument)
                .collect(Collectors.toList());
    }

    public CategoryResponse createCategory(String name) {
        if (name == null || name.trim().isEmpty()) {
            throw new AppException("El nombre de la categoría es requerido", 400);
        }
        String cleanName = name.trim();
        if (categoryRepository.findByNameIgnoreCase(cleanName).isPresent()) {
            throw new AppException("Ya existe una categoría con ese nombre", 400);
        }
        CategoryDocument cat = new CategoryDocument(
                sequenceGenerator.generateSequence(CategoryDocument.SEQUENCE_NAME),
                cleanName
        );
        categoryRepository.save(cat);
        return CategoryResponse.fromDocument(cat);
    }

    public CategoryResponse updateCategory(Long id, String name) {
        if (name == null || name.trim().isEmpty()) {
            throw new AppException("El nombre de la categoría es requerido", 400);
        }
        CategoryDocument cat = categoryRepository.findById(id)
                .orElseThrow(() -> new AppException("Categoría no encontrada", 404));
        String cleanName = name.trim();
        categoryRepository.findByNameIgnoreCase(cleanName).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new AppException("Ya existe una categoría con ese nombre", 400);
            }
        });
        cat.setName(cleanName);
        cat.setUpdatedAt(Instant.now());
        categoryRepository.save(cat);

        // Actualizar nombre de categoría desnormalizado en productos asociados
        List<ProductDocument> products = productRepository.findByCategoryId(id);
        for (ProductDocument p : products) {
            p.setCategoryName(cleanName);
            p.setUpdatedAt(Instant.now());
        }
        if (!products.isEmpty()) {
            productRepository.saveAll(products);
        }

        return CategoryResponse.fromDocument(cat);
    }

    public Map<String, String> deleteCategory(Long id) {
        CategoryDocument cat = categoryRepository.findById(id)
                .orElseThrow(() -> new AppException("Categoría no encontrada", 404));

        List<ProductDocument> products = productRepository.findByCategoryId(id);
        for (ProductDocument p : products) {
            p.setCategoryId(null);
            p.setCategoryName(null);
            p.setUpdatedAt(Instant.now());
        }
        if (!products.isEmpty()) {
            productRepository.saveAll(products);
        }

        categoryRepository.delete(cat);
        return Map.of("message", "Categoría eliminada");
    }

    private String storeImage(MultipartFile file) {
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new AppException("Solo se permiten imágenes", 400);
        }
        String originalName = file.getOriginalFilename();
        String ext = ".jpg";
        if (originalName != null && originalName.contains(".")) {
            ext = originalName.substring(originalName.lastIndexOf(".")).toLowerCase();
        }
        String filename = "product_" + System.currentTimeMillis() + ext;
        try {
            Files.createDirectories(uploadsPath);
            Path target = uploadsPath.resolve(filename);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            return "/uploads/" + filename;
        } catch (IOException ex) {
            throw new AppException("No se pudo guardar la imagen del producto", 500);
        }
    }
}
