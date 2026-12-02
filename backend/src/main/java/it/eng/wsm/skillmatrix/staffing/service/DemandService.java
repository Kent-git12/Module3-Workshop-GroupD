package it.eng.wsm.skillmatrix.staffing.service;

import it.eng.wsm.skillmatrix.entity.User;
import it.eng.wsm.skillmatrix.entity.Skill;
import it.eng.wsm.skillmatrix.enums.AuditAction;
import it.eng.wsm.skillmatrix.enums.SkillStatus;
import it.eng.wsm.skillmatrix.exception.ResourceNotFoundException;
import it.eng.wsm.skillmatrix.service.AuditService;
import it.eng.wsm.skillmatrix.repository.SkillRepository;
import it.eng.wsm.skillmatrix.staffing.dto.DemandCreateRequestDto;
import it.eng.wsm.skillmatrix.staffing.dto.DemandDetailsRequestDto;
import it.eng.wsm.skillmatrix.staffing.dto.DemandResponseDto;
import it.eng.wsm.skillmatrix.staffing.dto.PositionRequestDto;
import it.eng.wsm.skillmatrix.staffing.dto.PositionStatusHistoryResponseDto;
import it.eng.wsm.skillmatrix.staffing.dto.PositionStatusRequestDto;
import it.eng.wsm.skillmatrix.staffing.entity.Demand;
import it.eng.wsm.skillmatrix.staffing.entity.DemandPosition;
import it.eng.wsm.skillmatrix.staffing.entity.PositionStatusHistory;
import it.eng.wsm.skillmatrix.staffing.enums.PositionStatus;
import it.eng.wsm.skillmatrix.staffing.mapper.DemandMapper;
import it.eng.wsm.skillmatrix.staffing.repository.DemandRepository;
import it.eng.wsm.skillmatrix.staffing.repository.PositionStatusHistoryRepository;
import it.eng.wsm.skillmatrix.workforce.entity.Client;
import it.eng.wsm.skillmatrix.workforce.entity.HorizontalNode;
import it.eng.wsm.skillmatrix.workforce.entity.Project;
import it.eng.wsm.skillmatrix.workforce.repository.ClientRepository;
import it.eng.wsm.skillmatrix.workforce.repository.HorizontalNodeRepository;
import it.eng.wsm.skillmatrix.workforce.repository.ProjectRepository;
import it.eng.wsm.skillmatrix.workforce.service.WorkforceSecuritySupport;
import java.time.Instant;
import java.util.List;
import java.util.LinkedHashSet;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class DemandService {
    private final DemandRepository demandRepository;
    private final SkillRepository skillRepository;
    private final PositionStatusHistoryRepository statusHistoryRepository;
    private final ClientRepository clientRepository;
    private final HorizontalNodeRepository horizontalNodeRepository;
    private final ProjectRepository projectRepository;
    private final WorkforceSecuritySupport securitySupport;
    private final DemandMapper demandMapper;
    private final AuditService auditService;

    @Transactional(readOnly = true)
    public Page<DemandResponseDto> findAll(boolean archived, Pageable pageable) {
        securitySupport.assertWorkforceCatalogRead(securitySupport.resolveCurrentUser());
        return (archived
                ? demandRepository.findByDeletedAtIsNotNull(pageable)
                : demandRepository.findByDeletedAtIsNull(pageable))
                .map(demandMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public DemandResponseDto findById(UUID id) {
        securitySupport.assertWorkforceCatalogRead(securitySupport.resolveCurrentUser());
        return demandMapper.toResponse(findDemandOrThrow(id));
    }

    public DemandResponseDto create(DemandCreateRequestDto dto) {
        User actor = securitySupport.resolveCurrentUser();
        securitySupport.assertWorkforceCatalogWrite(actor);

        Demand demand = new Demand();
        applyDetails(dto, demand);
        for (PositionRequestDto positionDto : dto.getPositions()) {
            demand.getPositions().add(newPosition(demand, demand.getPositions().size() + 1, positionDto));
        }
        Demand saved = demandRepository.saveAndFlush(demand);
        DemandResponseDto response = demandMapper.toResponse(saved);
        auditService.logWorkforceAction("Demand", saved.getId(), AuditAction.CREATE, actor, null, response, null);
        return response;
    }

    public DemandResponseDto update(UUID id, DemandDetailsRequestDto dto) {
        User actor = securitySupport.resolveCurrentUser();
        securitySupport.assertWorkforceCatalogWrite(actor);
        Demand demand = findDemandOrThrow(id);
        assertActive(demand);
        DemandResponseDto before = demandMapper.toResponse(demand);
        applyDetails(dto, demand);
        DemandResponseDto after = demandMapper.toResponse(demandRepository.saveAndFlush(demand));
        auditService.logWorkforceAction("Demand", id, AuditAction.UPDATE, actor, before, after, null);
        return after;
    }

    public DemandResponseDto addPosition(UUID demandId, PositionRequestDto dto) {
        User actor = securitySupport.resolveCurrentUser();
        securitySupport.assertWorkforceCatalogWrite(actor);
        Demand demand = findDemandOrThrow(demandId);
        assertActive(demand);
        DemandResponseDto before = demandMapper.toResponse(demand);
        int nextNumber = demand.getPositions().stream()
                .mapToInt(DemandPosition::getPositionNumber).max().orElse(0) + 1;
        demand.getPositions().add(newPosition(demand, nextNumber, dto));
        DemandResponseDto after = demandMapper.toResponse(demandRepository.saveAndFlush(demand));
        auditService.logWorkforceAction("Demand", demandId, AuditAction.UPDATE, actor, before, after, "Position added");
        return after;
    }

    public DemandResponseDto updatePosition(UUID demandId, UUID positionId, PositionRequestDto dto) {
        User actor = securitySupport.resolveCurrentUser();
        securitySupport.assertWorkforceCatalogWrite(actor);
        Demand demand = findDemandOrThrow(demandId);
        assertActive(demand);
        DemandPosition position = findPositionOrThrow(demand, positionId);
        if (position.getStatus() != PositionStatus.OPEN) {
            throw new IllegalStateException("Reopen the position before editing its details");
        }
        DemandResponseDto before = demandMapper.toResponse(demand);
        applyPosition(dto, position);
        DemandResponseDto after = demandMapper.toResponse(demandRepository.saveAndFlush(demand));
        auditService.logWorkforceAction("Demand", demandId, AuditAction.UPDATE, actor, before, after, "Position updated");
        return after;
    }

    public DemandResponseDto changePositionStatus(UUID demandId, UUID positionId, PositionStatusRequestDto dto) {
        User actor = securitySupport.resolveCurrentUser();
        securitySupport.assertWorkforceCatalogWrite(actor);
        Demand demand = findDemandOrThrow(demandId);
        assertActive(demand);
        DemandPosition position = findPositionOrThrow(demand, positionId);
        PositionStatus previous = position.getStatus();
        PositionStatus next = dto.getStatus();
        String note = trimToNull(dto.getNote());
        if (previous == next) {
            throw new IllegalStateException("Position is already " + next);
        }
        if (previous != PositionStatus.OPEN && next != PositionStatus.OPEN) {
            throw new IllegalStateException("Reopen the position before changing its outcome");
        }
        if ((next == PositionStatus.CANCELLED || next == PositionStatus.OPEN) && note == null) {
            throw new IllegalArgumentException("A reason is required to cancel or reopen a position");
        }

        DemandResponseDto before = demandMapper.toResponse(demand);
        position.setStatus(next);
        demandRepository.saveAndFlush(demand);

        PositionStatusHistory history = new PositionStatusHistory();
        history.setPosition(position);
        history.setPreviousStatus(previous);
        history.setNewStatus(next);
        history.setNote(note);
        history.setChangedBy(actor);
        statusHistoryRepository.saveAndFlush(history);

        DemandResponseDto after = demandMapper.toResponse(demand);
        auditService.logWorkforceAction("Demand", demandId, AuditAction.UPDATE, actor, before, after,
                "Position " + position.getPositionNumber() + ": " + previous + " to " + next
                        + (note == null ? "" : " — " + note));
        return after;
    }

    @Transactional(readOnly = true)
    public List<PositionStatusHistoryResponseDto> findPositionStatusHistory(UUID demandId, UUID positionId) {
        securitySupport.assertWorkforceCatalogRead(securitySupport.resolveCurrentUser());
        Demand demand = findDemandOrThrow(demandId);
        findPositionOrThrow(demand, positionId);
        return statusHistoryRepository.findByPositionIdOrderByChangedAtAsc(positionId).stream()
                .map(event -> new PositionStatusHistoryResponseDto(
                        event.getId(), event.getPreviousStatus(), event.getNewStatus(),
                        event.getNote(), event.getChangedBy().getUsername(), event.getChangedAt()))
                .toList();
    }

    private DemandPosition findPositionOrThrow(Demand demand, UUID positionId) {
        return demand.getPositions().stream()
                .filter(item -> item.getId().equals(positionId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Position not found with id: " + positionId));
    }

    public DemandResponseDto archive(UUID id) {
        User actor = securitySupport.resolveCurrentUser();
        securitySupport.assertWorkforceCatalogWrite(actor);
        Demand demand = findDemandOrThrow(id);
        assertActive(demand);
        DemandResponseDto before = demandMapper.toResponse(demand);
        demand.setDeletedAt(Instant.now());
        demand.setDeletedBy(actor);
        DemandResponseDto after = demandMapper.toResponse(demandRepository.saveAndFlush(demand));
        auditService.logWorkforceAction("Demand", id, AuditAction.DELETE, actor, before, after, "Demand archived; tracking retained");
        return after;
    }

    public DemandResponseDto restore(UUID id) {
        User actor = securitySupport.resolveCurrentUser();
        securitySupport.assertWorkforceCatalogWrite(actor);
        Demand demand = findDemandOrThrow(id);
        if (demand.getDeletedAt() == null) {
            throw new IllegalStateException("Demand is not archived");
        }
        DemandResponseDto before = demandMapper.toResponse(demand);
        demand.setDeletedAt(null);
        demand.setDeletedBy(null);
        DemandResponseDto after = demandMapper.toResponse(demandRepository.saveAndFlush(demand));
        auditService.logWorkforceAction("Demand", id, AuditAction.UPDATE, actor, before, after, "Demand restored");
        return after;
    }

    private void assertActive(Demand demand) {
        if (demand.getDeletedAt() != null) {
            throw new IllegalStateException("Archived demand is read-only; restore it before editing");
        }
    }

    private Demand findDemandOrThrow(UUID id) {
        return demandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Demand not found with id: " + id));
    }

    private void applyDetails(DemandDetailsRequestDto dto, Demand demand) {
        Client client = clientRepository.findById(dto.getClientId())
                .orElseThrow(() -> new ResourceNotFoundException("Client not found with id: " + dto.getClientId()));
        HorizontalNode node = horizontalNodeRepository.findById(dto.getHorizontalNodeId())
                .orElseThrow(() -> new ResourceNotFoundException("Organization area not found with id: " + dto.getHorizontalNodeId()));
        Project project = null;
        if (dto.getProjectId() != null) {
            project = projectRepository.findById(dto.getProjectId())
                    .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + dto.getProjectId()));
            if (!project.getClient().getId().equals(client.getId())) {
                throw new IllegalArgumentException("Project must belong to the selected client");
            }
        }
        demand.setClient(client);
        demand.setHorizontalNode(node);
        demand.setProject(project);
        demand.setRequesterName(trimToNull(dto.getRequesterName()));
        demand.setSource(trimToNull(dto.getSource()));
        demand.setRequestDate(dto.getRequestDate());
        demand.setNotes(trimToNull(dto.getNotes()));
    }

    private DemandPosition newPosition(Demand demand, int number, PositionRequestDto dto) {
        DemandPosition position = new DemandPosition();
        position.setDemand(demand);
        position.setPositionNumber(number);
        applyPosition(dto, position);
        return position;
    }

    private void applyPosition(PositionRequestDto dto, DemandPosition position) {
        if (dto.getPlannedStartDate() != null && dto.getPlannedEndDate() != null
                && dto.getPlannedStartDate().isAfter(dto.getPlannedEndDate())) {
            throw new IllegalArgumentException("plannedStartDate must be on or before plannedEndDate");
        }
        position.setRoleName(dto.getRoleName().trim());
        position.setPlannedStartDate(dto.getPlannedStartDate());
        position.setPlannedEndDate(dto.getPlannedEndDate());
        position.setAllocationPct(dto.getAllocationPct() == null ? 100 : dto.getAllocationPct());
        position.setSeniorityLevel(dto.getSeniorityLevel());
        position.setNotes(trimToNull(dto.getNotes()));
        Set<UUID> skillIds = new LinkedHashSet<>(dto.getRequestedSkillIds() == null
                ? List.of() : dto.getRequestedSkillIds());
        List<Skill> skills = skillRepository.findAllById(skillIds);
        if (skills.size() != skillIds.size() || skills.stream().anyMatch(skill -> skill.getStatus() != SkillStatus.ACTIVE)) {
            throw new IllegalArgumentException("Requested skills must exist and be active");
        }
        position.setRequestedSkills(new LinkedHashSet<>(skills));
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
