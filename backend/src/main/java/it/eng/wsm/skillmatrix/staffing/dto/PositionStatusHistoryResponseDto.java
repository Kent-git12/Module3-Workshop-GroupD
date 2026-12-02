package it.eng.wsm.skillmatrix.staffing.dto;

import it.eng.wsm.skillmatrix.staffing.enums.PositionStatus;
import java.time.Instant;
import java.util.UUID;

public record PositionStatusHistoryResponseDto(
        UUID id,
        PositionStatus previousStatus,
        PositionStatus newStatus,
        String note,
        String changedByUsername,
        Instant changedAt) {
}
