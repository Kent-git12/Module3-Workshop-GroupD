package it.eng.wsm.skillmatrix.staffing.repository;

import it.eng.wsm.skillmatrix.staffing.entity.PositionStatusHistory;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PositionStatusHistoryRepository extends JpaRepository<PositionStatusHistory, UUID> {
    @EntityGraph(attributePaths = "changedBy")
    List<PositionStatusHistory> findByPositionIdOrderByChangedAtAsc(UUID positionId);
}
