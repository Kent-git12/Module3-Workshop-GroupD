package it.eng.wsm.skillmatrix.staffing.dto;

import java.time.Instant;
import java.util.UUID;

public record SuggestionHrReviewResponseDto(
        UUID id,
        UUID suggestionId,
        String authorUsername,
        String note,
        Instant createdAt) {
}
