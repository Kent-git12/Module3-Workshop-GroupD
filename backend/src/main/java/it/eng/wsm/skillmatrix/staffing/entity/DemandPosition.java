package it.eng.wsm.skillmatrix.staffing.entity;

import it.eng.wsm.skillmatrix.staffing.enums.PositionStatus;
import it.eng.wsm.skillmatrix.staffing.enums.SeniorityLevel;
import it.eng.wsm.skillmatrix.entity.Skill;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.JoinTable;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import java.util.LinkedHashSet;
import java.util.Set;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.BatchSize;

@Entity
@Table(name = "demand_position")
@Getter
@Setter
public class DemandPosition {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "demand_id", nullable = false)
    private Demand demand;

    @Column(name = "position_number", nullable = false)
    private Integer positionNumber;

    @Column(name = "role_name", nullable = false, length = 200)
    private String roleName;

    @Column(name = "planned_start_date")
    private LocalDate plannedStartDate;

    @Column(name = "planned_end_date")
    private LocalDate plannedEndDate;

    @Column(name = "allocation_pct", nullable = false)
    private Integer allocationPct = 100;

    @Enumerated(EnumType.STRING)
    @Column(name = "seniority_level", length = 20)
    private SeniorityLevel seniorityLevel;

    @Column(length = 200)
    private String notes;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(name = "demand_position_skill",
            joinColumns = @JoinColumn(name = "position_id"),
            inverseJoinColumns = @JoinColumn(name = "skill_id"))
    @BatchSize(size = 50)
    private Set<Skill> requestedSkills = new LinkedHashSet<>();

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private PositionStatus status = PositionStatus.OPEN;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
