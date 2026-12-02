package it.eng.wsm.skillmatrix.staffing.dto;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record TeamCandidateResponseDto(
        UUID employeeId,
        String employeeName,
        String jobTitle,
        String jobProfile,
        List<String> matchingRoleTerms,
        List<RequestedSkillResponseDto> matchedSkills,
        List<RequestedSkillResponseDto> selfAssessedRequestedSkills,
        int availablePct,
        LocalDate availabilityDate,
        boolean alreadySuggested) {
}
