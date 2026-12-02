package it.eng.wsm.skillmatrix.staffing.repository;

import it.eng.wsm.skillmatrix.staffing.entity.DemandPosition;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DemandPositionRepository extends JpaRepository<DemandPosition, UUID> {
}
