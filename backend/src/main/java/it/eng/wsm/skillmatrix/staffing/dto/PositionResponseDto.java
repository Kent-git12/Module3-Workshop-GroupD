package it.eng.wsm.skillmatrix.staffing.dto;

import it.eng.wsm.skillmatrix.staffing.enums.PositionStatus;
import it.eng.wsm.skillmatrix.staffing.enums.SeniorityLevel;
import java.time.LocalDate;
import java.util.UUID;
import java.util.List;

public record PositionResponseDto(
        UUID id,
        int positionNumber,
        String roleName,
        LocalDate plannedStartDate,
        LocalDate plannedEndDate,
        int allocationPct,
        SeniorityLevel seniorityLevel,
        String notes,
        List<RequestedSkillResponseDto> requestedSkills,
        PositionStatus status) {
}
