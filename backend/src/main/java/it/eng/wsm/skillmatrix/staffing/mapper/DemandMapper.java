package it.eng.wsm.skillmatrix.staffing.mapper;

import it.eng.wsm.skillmatrix.staffing.dto.DemandResponseDto;
import it.eng.wsm.skillmatrix.staffing.dto.PositionResponseDto;
import it.eng.wsm.skillmatrix.staffing.dto.RequestedSkillResponseDto;
import it.eng.wsm.skillmatrix.staffing.entity.Demand;
import it.eng.wsm.skillmatrix.staffing.entity.DemandPosition;
import it.eng.wsm.skillmatrix.staffing.enums.PositionStatus;
import org.springframework.stereotype.Component;

@Component
public class DemandMapper {
    public DemandResponseDto toResponse(Demand demand) {
        return new DemandResponseDto(
                demand.getId(),
                demand.getClient().getId(),
                demand.getClient().getName(),
                demand.getHorizontalNode().getId(),
                demand.getHorizontalNode().getName(),
                demand.getProject() == null ? null : demand.getProject().getId(),
                demand.getProject() == null ? null : demand.getProject().getName(),
                demand.getRequesterName(),
                demand.getSource(),
                demand.getRequestDate(),
                demand.getNotes(),
                demand.getPositions().stream().allMatch(p -> p.getStatus() != PositionStatus.OPEN)
                        ? "COMPLETED" : "OPEN",
                demand.getDeletedAt(),
                demand.getDeletedBy() == null ? null : demand.getDeletedBy().getUsername(),
                demand.getPositions().stream().map(this::toResponse).toList(),
                demand.getCreatedAt(),
                demand.getUpdatedAt());
    }

    public PositionResponseDto toResponse(DemandPosition position) {
        return new PositionResponseDto(
                position.getId(),
                position.getPositionNumber(),
                position.getRoleName(),
                position.getPlannedStartDate(),
                position.getPlannedEndDate(),
                position.getAllocationPct(),
                position.getSeniorityLevel(),
                position.getNotes(),
                position.getRequestedSkills().stream()
                        .map(skill -> new RequestedSkillResponseDto(skill.getId(), skill.getName()))
                        .sorted(java.util.Comparator.comparing(RequestedSkillResponseDto::name))
                        .toList(),
                position.getStatus());
    }
}
