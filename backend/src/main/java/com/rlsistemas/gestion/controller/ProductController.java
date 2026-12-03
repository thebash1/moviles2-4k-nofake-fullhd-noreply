package com.rlsistemas.gestion.controller;

import com.rlsistemas.gestion.dto.CategoryDtos.CategoryRequest;
import com.rlsistemas.gestion.dto.CategoryDtos.CategoryResponse;
import com.rlsistemas.gestion.dto.ProductDtos.ProductResponse;
import com.rlsistemas.gestion.exception.AppException;
import com.rlsistemas.gestion.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
@Tag(name = "Inventario y Categorías", description = "Gestión de productos, stock, fotografías y categorías")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    @Operation(summary = "Listar productos activos con búsqueda y filtros")
    public List<ProductResponse> getAll(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String lowStock) {
        return productService.getAll(search, category, lowStock);
    }

    @GetMapping("/categories")
    @Operation(summary = "Listar todas las categorías ordenadas alfabéticamente")
    public List<CategoryResponse> getCategories() {
        return productService.getCategories();
    }

    @PostMapping("/categories")
    @Operation(summary = "Crear una nueva categoría")
    public ResponseEntity<CategoryResponse> createCategory(@Valid @RequestBody CategoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(productService.createCategory(request.getName()));
    }

    @PutMapping("/categories/{id}")
    @Operation(summary = "Renombrar una categoría existente")
    public CategoryResponse updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody CategoryRequest request) {
        return productService.updateCategory(id, request.getName());
    }

    @DeleteMapping("/categories/{id}")
    @Operation(summary = "Eliminar una categoría y desasociar sus productos")
    public Map<String, String> deleteCategory(@PathVariable Long id) {
        return productService.deleteCategory(id);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener detalle de un producto por ID")
    public ProductResponse getOne(@PathVariable Long id) {
        return productService.getOne(id);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Crear un nuevo producto con imagen opcional")
    public ResponseEntity<ProductResponse> createMultipart(
            @RequestParam(value = "name", required = false) String name,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "price", required = false) String priceStr,
            @RequestParam(value = "stock", required = false) String stockStr,
            @RequestParam(value = "min_stock", required = false) String minStockStr,
            @RequestParam(value = "category_id", required = false) String categoryIdStr,
            @RequestParam(value = "image", required = false) MultipartFile image) {

        BigDecimal price = parseDecimal(priceStr, "El precio es requerido y debe ser numérico", true);
        Integer stock = parseInteger(stockStr, 0);
        Integer minStock = parseInteger(minStockStr, 5);
        Long categoryId = parseLongNullable(categoryIdStr);

        ProductResponse created = productService.create(name, description, price, stock, minStock, categoryId, image);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Crear un nuevo producto mediante JSON")
    public ResponseEntity<ProductResponse> createJson(@RequestBody Map<String, Object> body) {
        String name = body.get("name") != null ? String.valueOf(body.get("name")) : null;
        String description = body.get("description") != null ? String.valueOf(body.get("description")) : null;
        BigDecimal price = parseDecimal(body.get("price") != null ? String.valueOf(body.get("price")) : null, "El precio es requerido", true);
        Integer stock = parseInteger(body.get("stock") != null ? String.valueOf(body.get("stock")) : null, 0);
        Integer minStock = parseInteger(body.get("min_stock") != null ? String.valueOf(body.get("min_stock")) : null, 5);
        Long categoryId = parseLongNullable(body.get("category_id") != null ? String.valueOf(body.get("category_id")) : null);

        ProductResponse created = productService.create(name, description, price, stock, minStock, categoryId, null);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Actualizar un producto existente con imagen opcional")
    public ProductResponse updateMultipart(
            @PathVariable Long id,
            @RequestParam(value = "name", required = false) String name,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "price", required = false) String priceStr,
            @RequestParam(value = "stock", required = false) String stockStr,
            @RequestParam(value = "min_stock", required = false) String minStockStr,
            @RequestParam(value = "category_id", required = false) String categoryIdStr,
            @RequestParam(value = "image", required = false) MultipartFile image) {

        BigDecimal price = parseDecimal(priceStr, "Precio inválido", false);
        Integer stock = parseInteger(stockStr, null);
        Integer minStock = parseInteger(minStockStr, null);
        Long categoryId = parseLongNullable(categoryIdStr);

        return productService.update(id, name, description, price, stock, minStock, categoryId, image);
    }

    @PutMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Actualizar un producto existente mediante JSON")
    public ProductResponse updateJson(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        String name = body.get("name") != null ? String.valueOf(body.get("name")) : null;
        String description = body.get("description") != null ? String.valueOf(body.get("description")) : null;
        BigDecimal price = parseDecimal(body.get("price") != null ? String.valueOf(body.get("price")) : null, "Precio inválido", false);
        Integer stock = parseInteger(body.get("stock") != null ? String.valueOf(body.get("stock")) : null, null);
        Integer minStock = parseInteger(body.get("min_stock") != null ? String.valueOf(body.get("min_stock")) : null, null);
        Long categoryId = parseLongNullable(body.get("category_id") != null ? String.valueOf(body.get("category_id")) : null);

        return productService.update(id, name, description, price, stock, minStock, categoryId, null);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar lógicamente un producto (soft delete)")
    public Map<String, String> remove(@PathVariable Long id) {
        return productService.remove(id);
    }

    private BigDecimal parseDecimal(String val, String errorMsg, boolean required) {
        if (val == null || val.trim().isEmpty() || "null".equalsIgnoreCase(val.trim())) {
            if (required) {
                throw new AppException(errorMsg, 400);
            }
            return null;
        }
        try {
            return new BigDecimal(val.trim());
        } catch (NumberFormatException ex) {
            throw new AppException(errorMsg, 400);
        }
    }

    private Integer parseInteger(String val, Integer defaultVal) {
        if (val == null || val.trim().isEmpty() || "null".equalsIgnoreCase(val.trim())) {
            return defaultVal;
        }
        try {
            return (int) Double.parseDouble(val.trim());
        } catch (NumberFormatException ex) {
            return defaultVal;
        }
    }

    private Long parseLongNullable(String val) {
        if (val == null || val.trim().isEmpty() || "null".equalsIgnoreCase(val.trim())) {
            return null;
        }
        try {
            long parsed = Long.parseLong(val.trim());
            return parsed > 0 ? parsed : null;
        } catch (NumberFormatException ex) {
            return null;
        }
    }
}
