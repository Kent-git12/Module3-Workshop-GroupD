package it.eng.wsm.skillmatrix.staffing.service;

import it.eng.wsm.skillmatrix.entity.User;
import it.eng.wsm.skillmatrix.enums.AuditAction;
import it.eng.wsm.skillmatrix.enums.UserRole;
import it.eng.wsm.skillmatrix.exception.AccessDeniedException;
import it.eng.wsm.skillmatrix.exception.ResourceNotFoundException;
import it.eng.wsm.skillmatrix.service.AuditService;
import it.eng.wsm.skillmatrix.staffing.dto.CandidateEventRequestDto;
import it.eng.wsm.skillmatrix.staffing.dto.CandidateEventResponseDto;
import it.eng.wsm.skillmatrix.staffing.entity.CandidateEvent;
import it.eng.wsm.skillmatrix.staffing.entity.PositionSuggestion;
import it.eng.wsm.skillmatrix.staffing.enums.CandidateDecision;
import it.eng.wsm.skillmatrix.staffing.enums.CandidateEventType;
import it.eng.wsm.skillmatrix.staffing.enums.PositionStatus;
import it.eng.wsm.skillmatrix.staffing.enums.SuggestionStatus;
import it.eng.wsm.skillmatrix.staffing.repository.CandidateEventRepository;
import it.eng.wsm.skillmatrix.staffing.repository.DemandRepository;
import it.eng.wsm.skillmatrix.staffing.repository.PositionSuggestionRepository;
import it.eng.wsm.skillmatrix.workforce.service.WorkforceSecuritySupport;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class CandidateEventService {
    private final CandidateEventRepository eventRepository;
    private final PositionSuggestionRepository suggestionRepository;
    private final DemandRepository demandRepository;
    private final WorkforceSecuritySupport securitySupport;
    private final AuditService auditService;

    @Transactional(readOnly = true)
    public List<CandidateEventResponseDto> findForDemand(UUID demandId) {
        User actor = securitySupport.resolveCurrentUser();
        assertReader(actor);
        if (!demandRepository.existsById(demandId)) {
            throw new ResourceNotFoundException("Demand not found: " + demandId);
        }
        return eventRepository.findBySuggestionPositionDemandIdOrderByOccurredOnAscCreatedAtAsc(demandId).stream()
                .map(this::toResponse).toList();
    }

    public CandidateEventResponseDto add(UUID positionId, UUID suggestionId, CandidateEventRequestDto dto) {
        User actor = securitySupport.resolveCurrentUser();
        assertWriter(actor);
        PositionSuggestion suggestion = suggestionRepository.findById(suggestionId)
                .orElseThrow(() -> new ResourceNotFoundException("Suggestion not found: " + suggestionId));
        if (!suggestion.getPosition().getId().equals(positionId)) {
            throw new ResourceNotFoundException("Suggestion not found for position: " + positionId);
        }
        if (suggestion.getPosition().getDemand().getDeletedAt() != null
                || suggestion.getPosition().getStatus() != PositionStatus.OPEN
                || (suggestion.getStatus() != SuggestionStatus.PROPOSED
                    && suggestion.getStatus() != SuggestionStatus.SHORTLISTED)) {
            throw new IllegalStateException("Candidate activity requires an active suggestion on an open position");
        }
        CandidateEventType type = dto.getEventType();
        boolean finalDecision = type == CandidateEventType.PM_ACCEPTED || type == CandidateEventType.PM_REJECTED;
        if (finalDecision && suggestion.getCandidateDecision() != CandidateDecision.PENDING) {
            throw new IllegalStateException("A final PM decision is already recorded for this worker and position");
        }
        if (suggestion.getCandidateDecision() == CandidateDecision.PM_REJECTED) {
            throw new IllegalStateException("A rejected candidate cannot receive further process events");
        }
        String note = trimToNull(dto.getNote());
        if (requiresNote(type) && note == null) {
            throw new IllegalArgumentException("A note is required for this candidate event");
        }

        CandidateEvent event = new CandidateEvent();
        event.setSuggestion(suggestion);
        event.setEventType(type);
        event.setOccurredOn(dto.getOccurredOn());
        event.setNote(note);
        event.setRecordedBy(actor);
        CandidateEventResponseDto response = toResponse(eventRepository.saveAndFlush(event));
        if (finalDecision) {
            suggestion.setCandidateDecision(type == CandidateEventType.PM_ACCEPTED
                    ? CandidateDecision.PM_ACCEPTED : CandidateDecision.PM_REJECTED);
            suggestion.setDecisionNote(note);
            suggestion.setDecisionBy(actor);
            suggestion.setDecisionAt(Instant.now());
            suggestionRepository.saveAndFlush(suggestion);
        }
        auditService.logWorkforceAction("CandidateEvent", event.getId(), AuditAction.CREATE,
                actor, null, response, finalDecision ? "Requesting PM decision recorded by PMO" : null);
        return response;
    }

    private boolean requiresNote(CandidateEventType type) {
        return type == CandidateEventType.PM_FEEDBACK
                || type == CandidateEventType.INTERVIEW_FEEDBACK
                || type == CandidateEventType.OFFER_DECLINED
                || type == CandidateEventType.PM_ACCEPTED
                || type == CandidateEventType.PM_REJECTED;
    }

    private void assertReader(User actor) {
        if (actor.getRole() != UserRole.HR && actor.getRole() != UserRole.PMO
                && actor.getRole() != UserRole.ADMIN) {
            throw new AccessDeniedException("Only HR and PMO may view candidate history");
        }
    }

    private void assertWriter(User actor) {
        if (actor.getRole() != UserRole.PMO && actor.getRole() != UserRole.ADMIN) {
            throw new AccessDeniedException("Only PMO may record candidate activity");
        }
    }

    private CandidateEventResponseDto toResponse(CandidateEvent event) {
        return new CandidateEventResponseDto(event.getId(), event.getSuggestion().getId(),
                event.getEventType(), event.getOccurredOn(), event.getNote(),
                event.getRecordedBy().getUsername(), event.getCreatedAt());
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
