package it.eng.wsm.skillmatrix.staffing.repository;

import it.eng.wsm.skillmatrix.staffing.entity.PositionSuggestion;
import it.eng.wsm.skillmatrix.staffing.enums.SuggestionStatus;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PositionSuggestionRepository extends JpaRepository<PositionSuggestion, UUID> {
    @EntityGraph(attributePaths = {"employee", "suggestedBy", "reviewedBy"})
    List<PositionSuggestion> findByPositionIdOrderByCreatedAtDesc(UUID positionId);

    @EntityGraph(attributePaths = {"position", "employee", "suggestedBy", "reviewedBy"})
    List<PositionSuggestion> findByPositionDemandIdOrderByCreatedAtDesc(UUID demandId);

    boolean existsByPositionIdAndEmployeeIdAndStatusIn(
            UUID positionId, UUID employeeId, Collection<SuggestionStatus> statuses);
}
