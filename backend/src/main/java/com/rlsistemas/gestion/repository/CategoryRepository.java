package com.rlsistemas.gestion.repository;

import com.rlsistemas.gestion.model.CategoryDocument;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends MongoRepository<CategoryDocument, Long> {
    Optional<CategoryDocument> findByNameIgnoreCase(String name);
    List<CategoryDocument> findAll(Sort sort);
}
