package com.rlsistemas.gestion.repository;

import com.rlsistemas.gestion.model.CompanySettingsDocument;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CompanySettingsRepository extends MongoRepository<CompanySettingsDocument, Long> {
}
