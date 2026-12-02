package it.eng.wsm.skillmatrix.staffing.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record DemandResponseDto(
        UUID id,
        UUID clientId,
        String clientName,
        UUID horizontalNodeId,
        String horizontalNodeName,
        UUID projectId,
        String projectName,
        String requesterName,
        String source,
        LocalDate requestDate,
        String notes,
        String status,
        Instant deletedAt,
        String deletedByUsername,
        List<PositionResponseDto> positions,
        Instant createdAt,
        Instant updatedAt) {
}
