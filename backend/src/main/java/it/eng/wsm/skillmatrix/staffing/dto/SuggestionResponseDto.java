package it.eng.wsm.skillmatrix.staffing.dto;

import it.eng.wsm.skillmatrix.staffing.enums.SuggestionStatus;
import it.eng.wsm.skillmatrix.staffing.enums.CandidateDecision;
import java.time.Instant;
import java.util.UUID;

public record SuggestionResponseDto(
        UUID id,
        UUID positionId,
        int positionNumber,
        String roleName,
        UUID employeeId,
        String employeeName,
        String employeeJobTitle,
        String suggestedByUsername,
        String note,
        SuggestionStatus status,
        CandidateDecision candidateDecision,
        String decisionNote,
        String decisionByUsername,
        Instant decisionAt,
        String reviewNote,
        String reviewedByUsername,
        Instant reviewedAt,
        Instant createdAt) {
}
