package it.eng.wsm.skillmatrix.staffing.service;

import it.eng.wsm.skillmatrix.entity.User;
import it.eng.wsm.skillmatrix.enums.AuditAction;
import it.eng.wsm.skillmatrix.enums.UserRole;
import it.eng.wsm.skillmatrix.exception.AccessDeniedException;
import it.eng.wsm.skillmatrix.exception.ResourceNotFoundException;
import it.eng.wsm.skillmatrix.service.AuditService;
import it.eng.wsm.skillmatrix.staffing.dto.SuggestionHrReviewRequestDto;
import it.eng.wsm.skillmatrix.staffing.dto.SuggestionHrReviewResponseDto;
import it.eng.wsm.skillmatrix.staffing.entity.PositionSuggestion;
import it.eng.wsm.skillmatrix.staffing.entity.SuggestionHrReview;
import it.eng.wsm.skillmatrix.staffing.enums.PositionStatus;
import it.eng.wsm.skillmatrix.staffing.enums.SuggestionStatus;
import it.eng.wsm.skillmatrix.staffing.enums.CandidateDecision;
import it.eng.wsm.skillmatrix.staffing.repository.DemandRepository;
import it.eng.wsm.skillmatrix.staffing.repository.PositionSuggestionRepository;
import it.eng.wsm.skillmatrix.staffing.repository.SuggestionHrReviewRepository;
import it.eng.wsm.skillmatrix.workforce.service.WorkforceSecuritySupport;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class SuggestionHrReviewService {
    private final SuggestionHrReviewRepository reviewRepository;
    private final PositionSuggestionRepository suggestionRepository;
    private final DemandRepository demandRepository;
    private final WorkforceSecuritySupport securitySupport;
    private final AuditService auditService;

    @Transactional(readOnly = true)
    public List<SuggestionHrReviewResponseDto> findForDemand(UUID demandId) {
        User actor = securitySupport.resolveCurrentUser();
        assertReader(actor);
        if (!demandRepository.existsById(demandId)) {
            throw new ResourceNotFoundException("Demand not found: " + demandId);
        }
        return reviewRepository.findBySuggestionPositionDemandIdOrderByCreatedAtAsc(demandId).stream()
                .map(this::toResponse).toList();
    }

    public SuggestionHrReviewResponseDto add(UUID positionId, UUID suggestionId, SuggestionHrReviewRequestDto dto) {
        User actor = securitySupport.resolveCurrentUser();
        if (actor.getRole() != UserRole.HR) {
            throw new AccessDeniedException("Only HR may add worker reviews");
        }
        PositionSuggestion suggestion = suggestionRepository.findById(suggestionId)
                .orElseThrow(() -> new ResourceNotFoundException("Suggestion not found: " + suggestionId));
        if (!suggestion.getPosition().getId().equals(positionId)) {
            throw new ResourceNotFoundException("Suggestion not found for position: " + positionId);
        }
        if (suggestion.getPosition().getDemand().getDeletedAt() != null
                || suggestion.getPosition().getStatus() != PositionStatus.OPEN
                || (suggestion.getStatus() != SuggestionStatus.PROPOSED
                    && suggestion.getStatus() != SuggestionStatus.SHORTLISTED)
                || suggestion.getCandidateDecision() != CandidateDecision.PENDING) {
            throw new IllegalStateException("HR reviews require an active suggestion on an open position");
        }
        SuggestionHrReview review = new SuggestionHrReview();
        review.setSuggestion(suggestion);
        review.setAuthor(actor);
        review.setNote(dto.getNote().trim());
        SuggestionHrReviewResponseDto response = toResponse(reviewRepository.saveAndFlush(review));
        auditService.logWorkforceAction("SuggestionHrReview", review.getId(), AuditAction.CREATE,
                actor, null, response, null);
        return response;
    }

    private void assertReader(User actor) {
        if (actor.getRole() != UserRole.HR && actor.getRole() != UserRole.PMO
                && actor.getRole() != UserRole.ADMIN) {
            throw new AccessDeniedException("Only HR and PMO may view worker reviews");
        }
    }

    private SuggestionHrReviewResponseDto toResponse(SuggestionHrReview review) {
        return new SuggestionHrReviewResponseDto(review.getId(), review.getSuggestion().getId(),
                review.getAuthor().getUsername(), review.getNote(), review.getCreatedAt());
    }
}
