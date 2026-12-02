package it.eng.wsm.skillmatrix.staffing.dto;

import it.eng.wsm.skillmatrix.staffing.enums.CandidateEventType;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record CandidateEventResponseDto(
        UUID id,
        UUID suggestionId,
        CandidateEventType eventType,
        LocalDate occurredOn,
        String note,
        String recordedByUsername,
        Instant createdAt) {
}
