package it.eng.wsm.skillmatrix.staffing.repository;

import it.eng.wsm.skillmatrix.staffing.entity.CandidateEvent;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CandidateEventRepository extends JpaRepository<CandidateEvent, UUID> {
    @EntityGraph(attributePaths = {"suggestion", "recordedBy"})
    List<CandidateEvent> findBySuggestionPositionDemandIdOrderByOccurredOnAscCreatedAtAsc(UUID demandId);
}
