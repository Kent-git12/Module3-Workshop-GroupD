package it.eng.wsm.skillmatrix.staffing.service;

import it.eng.wsm.skillmatrix.entity.Employee;
import it.eng.wsm.skillmatrix.entity.EmployeeSkill;
import it.eng.wsm.skillmatrix.entity.User;
import it.eng.wsm.skillmatrix.enums.AuditAction;
import it.eng.wsm.skillmatrix.enums.EmploymentStatus;
import it.eng.wsm.skillmatrix.enums.UserRole;
import it.eng.wsm.skillmatrix.enums.ValidationStatus;
import it.eng.wsm.skillmatrix.exception.AccessDeniedException;
import it.eng.wsm.skillmatrix.exception.ResourceNotFoundException;
import it.eng.wsm.skillmatrix.repository.EmployeeRepository;
import it.eng.wsm.skillmatrix.repository.EmployeeSkillRepository;
import it.eng.wsm.skillmatrix.service.AuditService;
import it.eng.wsm.skillmatrix.staffing.dto.RequestedSkillResponseDto;
import it.eng.wsm.skillmatrix.staffing.dto.SuggestionCreateRequestDto;
import it.eng.wsm.skillmatrix.staffing.dto.SuggestionBatchRequestDto;
import it.eng.wsm.skillmatrix.staffing.dto.SuggestionResponseDto;
import it.eng.wsm.skillmatrix.staffing.dto.SuggestionReviewRequestDto;
import it.eng.wsm.skillmatrix.staffing.dto.TeamCandidateResponseDto;
import it.eng.wsm.skillmatrix.staffing.entity.DemandPosition;
import it.eng.wsm.skillmatrix.staffing.entity.PositionSuggestion;
import it.eng.wsm.skillmatrix.staffing.enums.PositionStatus;
import it.eng.wsm.skillmatrix.staffing.enums.SuggestionStatus;
import it.eng.wsm.skillmatrix.staffing.enums.CandidateDecision;
import it.eng.wsm.skillmatrix.staffing.repository.DemandPositionRepository;
import it.eng.wsm.skillmatrix.staffing.repository.DemandRepository;
import it.eng.wsm.skillmatrix.staffing.repository.PositionSuggestionRepository;
import it.eng.wsm.skillmatrix.workforce.service.AvailabilityService;
import it.eng.wsm.skillmatrix.workforce.service.WorkforceSecuritySupport;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class SuggestionService {
    private static final Set<SuggestionStatus> ACTIVE_SUGGESTIONS =
            Set.of(SuggestionStatus.PROPOSED, SuggestionStatus.SHORTLISTED);

    private final DemandPositionRepository positionRepository;
    private final DemandRepository demandRepository;
    private final PositionSuggestionRepository suggestionRepository;
    private final EmployeeRepository employeeRepository;
    private final EmployeeSkillRepository employeeSkillRepository;
    private final WorkforceSecuritySupport securitySupport;
    private final AvailabilityService availabilityService;
    private final AuditService auditService;

    @Transactional(readOnly = true)
    public List<TeamCandidateResponseDto> findCandidates(UUID positionId, String search) {
        User actor = securitySupport.resolveCurrentUser();
        assertPmo(actor);
        DemandPosition position = findOpenPosition(positionId);
        LocalDate date = position.getPlannedStartDate() == null ? LocalDate.now() : position.getPlannedStartDate();
        String searchText = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        List<String> roleTerms = Arrays.stream(position.getRoleName().toLowerCase(Locale.ROOT).split("[^a-z0-9]+"))
                .filter(term -> term.length() >= 3).distinct().toList();
        Set<UUID> requestedSkillIds = position.getRequestedSkills().stream()
                .map(skill -> skill.getId()).collect(java.util.stream.Collectors.toSet());

        return employeeRepository.findByEmploymentStatus(EmploymentStatus.ACTIVE).stream()
                .map(employee -> toTeamCandidate(employee, position, date, roleTerms, requestedSkillIds, searchText))
                .filter(candidate -> candidate != null)
                .sorted(Comparator.comparingInt((TeamCandidateResponseDto candidate) -> candidate.matchedSkills().size()).reversed()
                        .thenComparing(Comparator.comparingInt((TeamCandidateResponseDto candidate) ->
                                candidate.availablePct() >= position.getAllocationPct() ? 1 : 0).reversed())
                        .thenComparing(Comparator.comparingInt((TeamCandidateResponseDto candidate) ->
                                candidate.matchingRoleTerms().size()).reversed())
                        .thenComparing(TeamCandidateResponseDto::employeeName, String.CASE_INSENSITIVE_ORDER)
                        .thenComparing(TeamCandidateResponseDto::employeeId))
                .toList();
    }

    public SuggestionResponseDto suggest(UUID positionId, SuggestionCreateRequestDto dto) {
        User actor = securitySupport.resolveCurrentUser();
        assertPmo(actor);
        DemandPosition position = findOpenPosition(positionId);
        Employee employee = checkedEmployee(positionId, dto.getEmployeeId());
        return saveSuggestion(actor, position, employee, dto.getNote().trim());
    }

    public List<SuggestionResponseDto> suggestMany(UUID positionId, SuggestionBatchRequestDto dto) {
        User actor = securitySupport.resolveCurrentUser();
        assertPmo(actor);
        DemandPosition position = findOpenPosition(positionId);
        if (dto.getEmployeeIds().stream().distinct().count() != dto.getEmployeeIds().size()) {
            throw new IllegalArgumentException("Select each employee only once");
        }
        List<Employee> employees = dto.getEmployeeIds().stream()
                .map(id -> checkedEmployee(positionId, id)).toList();
        String note = dto.getNote().trim();
        return employees.stream().map(employee -> saveSuggestion(actor, position, employee, note)).toList();
    }

    private Employee checkedEmployee(UUID positionId, UUID employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));
        if (employee.getEmploymentStatus() != EmploymentStatus.ACTIVE) {
            throw new IllegalArgumentException("Only active employees can be suggested");
        }
        if (suggestionRepository.existsByPositionIdAndEmployeeIdAndStatusIn(
                positionId, employee.getId(), ACTIVE_SUGGESTIONS)) {
            throw new IllegalStateException("This employee already has an active suggestion for the position");
        }
        return employee;
    }

    private SuggestionResponseDto saveSuggestion(User actor, DemandPosition position, Employee employee, String note) {
        PositionSuggestion suggestion = new PositionSuggestion();
        suggestion.setPosition(position);
        suggestion.setEmployee(employee);
        suggestion.setSuggestedBy(actor);
        suggestion.setNote(note);
        SuggestionResponseDto response = toResponse(suggestionRepository.saveAndFlush(suggestion));
        auditService.logWorkforceAction("PositionSuggestion", suggestion.getId(), AuditAction.CREATE,
                actor, null, response, null);
        return response;
    }

    @Transactional(readOnly = true)
    public List<SuggestionResponseDto> findSuggestions(UUID positionId) {
        User actor = securitySupport.resolveCurrentUser();
        assertSuggestionReader(actor);
        findPosition(positionId);
        return suggestionRepository.findByPositionIdOrderByCreatedAtDesc(positionId).stream()
                .map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<SuggestionResponseDto> findDemandSuggestions(UUID demandId) {
        User actor = securitySupport.resolveCurrentUser();
        assertSuggestionReader(actor);
        if (!demandRepository.existsById(demandId)) {
            throw new ResourceNotFoundException("Demand not found: " + demandId);
        }
        return suggestionRepository.findByPositionDemandIdOrderByCreatedAtDesc(demandId).stream()
                .map(this::toResponse).toList();
    }

    public SuggestionResponseDto review(UUID positionId, UUID suggestionId, SuggestionReviewRequestDto dto) {
        User actor = securitySupport.resolveCurrentUser();
        assertPmo(actor);
        findOpenPosition(positionId);
        if (dto.getStatus() != SuggestionStatus.SHORTLISTED && dto.getStatus() != SuggestionStatus.DECLINED) {
            throw new IllegalArgumentException("PMO may shortlist or decline a suggestion");
        }
        PositionSuggestion suggestion = findSuggestion(positionId, suggestionId);
        if (suggestion.getCandidateDecision() != CandidateDecision.PENDING) {
            throw new IllegalStateException("A final PM decision is already recorded for this worker and position");
        }
        if (suggestion.getStatus() != SuggestionStatus.PROPOSED
                && suggestion.getStatus() != SuggestionStatus.SHORTLISTED) {
            throw new IllegalStateException("Only active suggestions can be reviewed");
        }
        if (suggestion.getStatus() == dto.getStatus()) {
            throw new IllegalStateException("Suggestion is already " + dto.getStatus());
        }
        String note = trimToNull(dto.getNote());
        if (dto.getStatus() == SuggestionStatus.DECLINED && note == null) {
            throw new IllegalArgumentException("A reason is required to decline a suggestion");
        }
        SuggestionResponseDto before = toResponse(suggestion);
        suggestion.setStatus(dto.getStatus());
        suggestion.setReviewNote(note);
        suggestion.setReviewedBy(actor);
        suggestion.setReviewedAt(Instant.now());
        SuggestionResponseDto after = toResponse(suggestionRepository.saveAndFlush(suggestion));
        auditService.logWorkforceAction("PositionSuggestion", suggestionId, AuditAction.UPDATE,
                actor, before, after, "PMO review");
        return after;
    }

    public SuggestionResponseDto withdraw(UUID positionId, UUID suggestionId) {
        User actor = securitySupport.resolveCurrentUser();
        assertPmo(actor);
        PositionSuggestion suggestion = findSuggestion(positionId, suggestionId);
        if (suggestion.getStatus() != SuggestionStatus.PROPOSED) {
            throw new IllegalStateException("Only pending suggestions can be withdrawn");
        }
        if (suggestion.getCandidateDecision() != CandidateDecision.PENDING) {
            throw new IllegalStateException("A final PM decision is already recorded for this worker and position");
        }
        SuggestionResponseDto before = toResponse(suggestion);
        suggestion.setStatus(SuggestionStatus.WITHDRAWN);
        SuggestionResponseDto after = toResponse(suggestionRepository.saveAndFlush(suggestion));
        auditService.logWorkforceAction("PositionSuggestion", suggestionId, AuditAction.UPDATE,
                actor, before, after, "PMO withdrew suggestion");
        return after;
    }

    private TeamCandidateResponseDto toTeamCandidate(Employee employee, DemandPosition position,
            LocalDate date, List<String> roleTerms, Set<UUID> requestedSkillIds, String searchText) {
        List<EmployeeSkill> currentSkills = employeeSkillRepository.findByEmployeeId(employee.getId()).stream()
                .filter(skill -> skill.getValidationStatus() != ValidationStatus.REJECTED
                        && skill.getValidationStatus() != ValidationStatus.ARCHIVED)
                .toList();
        String name = employee.getFirstName() + " " + employee.getLastName();
        String title = employee.getJobTitle() == null ? "" : employee.getJobTitle();
        String profile = employee.getJobProfile() == null ? "" : employee.getJobProfile();
        String titleText = (title + " " + profile).toLowerCase(Locale.ROOT);
        if (!searchText.isEmpty() && !name.toLowerCase(Locale.ROOT).contains(searchText)
                && !titleText.contains(searchText)
                && currentSkills.stream().noneMatch(skill -> skill.getSkill().getName()
                        .toLowerCase(Locale.ROOT).contains(searchText))) {
            return null;
        }
        List<RequestedSkillResponseDto> matchedSkills = currentSkills.stream()
                .filter(skill -> skill.getValidationStatus() == ValidationStatus.VALIDATED)
                .filter(skill -> requestedSkillIds.contains(skill.getSkill().getId()))
                .map(skill -> new RequestedSkillResponseDto(skill.getSkill().getId(), skill.getSkill().getName()))
                .sorted(Comparator.comparing(RequestedSkillResponseDto::name)).toList();
        List<RequestedSkillResponseDto> selfAssessedRequestedSkills = currentSkills.stream()
                .filter(skill -> skill.getValidationStatus() == ValidationStatus.DRAFT
                        || skill.getValidationStatus() == ValidationStatus.SUBMITTED
                        || skill.getValidationStatus() == ValidationStatus.NEEDS_CLARIFICATION)
                .filter(skill -> requestedSkillIds.contains(skill.getSkill().getId()))
                .map(skill -> new RequestedSkillResponseDto(skill.getSkill().getId(), skill.getSkill().getName()))
                .sorted(Comparator.comparing(RequestedSkillResponseDto::name)).toList();
        List<String> matchingRoleTerms = roleTerms.stream().filter(titleText::contains).toList();
        int availablePct = availabilityService.computeForEmployee(employee.getId(), date).getAvailablePct();
        return new TeamCandidateResponseDto(employee.getId(), name, employee.getJobTitle(),
                employee.getJobProfile(), matchingRoleTerms, matchedSkills, selfAssessedRequestedSkills,
                availablePct, date,
                suggestionRepository.existsByPositionIdAndEmployeeIdAndStatusIn(
                        position.getId(), employee.getId(), ACTIVE_SUGGESTIONS));
    }

    private PositionSuggestion findSuggestion(UUID positionId, UUID suggestionId) {
        PositionSuggestion suggestion = suggestionRepository.findById(suggestionId)
                .orElseThrow(() -> new ResourceNotFoundException("Suggestion not found: " + suggestionId));
        if (!suggestion.getPosition().getId().equals(positionId)) {
            throw new ResourceNotFoundException("Suggestion not found for position: " + positionId);
        }
        return suggestion;
    }

    private DemandPosition findPosition(UUID positionId) {
        return positionRepository.findById(positionId)
                .orElseThrow(() -> new ResourceNotFoundException("Position not found: " + positionId));
    }

    private DemandPosition findOpenPosition(UUID positionId) {
        DemandPosition position = findPosition(positionId);
        if (position.getDemand().getDeletedAt() != null || position.getStatus() != PositionStatus.OPEN) {
            throw new IllegalStateException("Suggestions require an active, open position");
        }
        return position;
    }

    private void assertPmo(User actor) {
        if (actor.getRole() != UserRole.PMO && actor.getRole() != UserRole.ADMIN) {
            throw new AccessDeniedException("Only PMO or Admin may manage worker suggestions");
        }
    }

    private void assertSuggestionReader(User actor) {
        if (actor.getRole() != UserRole.HR && actor.getRole() != UserRole.PMO
                && actor.getRole() != UserRole.ADMIN) {
            throw new AccessDeniedException("Only HR and PMO may view worker suggestions");
        }
    }

    private SuggestionResponseDto toResponse(PositionSuggestion suggestion) {
        Employee employee = suggestion.getEmployee();
        return new SuggestionResponseDto(suggestion.getId(), suggestion.getPosition().getId(),
                suggestion.getPosition().getPositionNumber(), suggestion.getPosition().getRoleName(),
                employee.getId(), employee.getFirstName() + " " + employee.getLastName(),
                employee.getJobTitle(), suggestion.getSuggestedBy().getUsername(), suggestion.getNote(),
                suggestion.getStatus(), suggestion.getCandidateDecision(), suggestion.getDecisionNote(),
                suggestion.getDecisionBy() == null ? null : suggestion.getDecisionBy().getUsername(),
                suggestion.getDecisionAt(), suggestion.getReviewNote(),
                suggestion.getReviewedBy() == null ? null : suggestion.getReviewedBy().getUsername(),
                suggestion.getReviewedAt(), suggestion.getCreatedAt());
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
