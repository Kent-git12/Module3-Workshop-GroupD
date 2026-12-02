package it.eng.wsm.skillmatrix.staffing.repository;

import it.eng.wsm.skillmatrix.staffing.entity.Demand;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DemandRepository extends JpaRepository<Demand, UUID> {
    @Override
    @EntityGraph(attributePaths = {"client", "horizontalNode", "project", "deletedBy", "positions"})
    Optional<Demand> findById(UUID id);

    @EntityGraph(attributePaths = {"client", "horizontalNode", "project", "deletedBy"})
    Page<Demand> findByDeletedAtIsNull(Pageable pageable);

    @EntityGraph(attributePaths = {"client", "horizontalNode", "project", "deletedBy"})
    Page<Demand> findByDeletedAtIsNotNull(Pageable pageable);
}
