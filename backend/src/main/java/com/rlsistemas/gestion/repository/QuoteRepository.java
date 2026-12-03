package com.rlsistemas.gestion.repository;

import com.rlsistemas.gestion.model.QuoteDocument;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuoteRepository extends MongoRepository<QuoteDocument, Long> {
    List<QuoteDocument> findByModeIgnoreCase(String mode, Sort sort);
    long countByModeIgnoreCase(String mode);
}
