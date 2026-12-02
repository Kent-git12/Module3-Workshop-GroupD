package it.eng.wsm.skillmatrix.staffing.repository;

import it.eng.wsm.skillmatrix.staffing.entity.SuggestionHrReview;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SuggestionHrReviewRepository extends JpaRepository<SuggestionHrReview, UUID> {
    @EntityGraph(attributePaths = {"author", "suggestion"})
    List<SuggestionHrReview> findBySuggestionPositionDemandIdOrderByCreatedAtAsc(UUID demandId);
}
