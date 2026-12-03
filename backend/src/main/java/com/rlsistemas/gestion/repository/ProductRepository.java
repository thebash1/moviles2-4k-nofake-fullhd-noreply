package com.rlsistemas.gestion.repository;

import com.rlsistemas.gestion.model.ProductDocument;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends MongoRepository<ProductDocument, Long> {
    List<ProductDocument> findByActiveTrue(Sort sort);
    Optional<ProductDocument> findByIdAndActiveTrue(Long id);
    List<ProductDocument> findByCategoryId(Long categoryId);
    long countByActiveTrue();
}
