package it.eng.wsm.skillmatrix.staffing.controller;

import it.eng.wsm.skillmatrix.staffing.dto.DemandCreateRequestDto;
import it.eng.wsm.skillmatrix.staffing.dto.DemandDetailsRequestDto;
import it.eng.wsm.skillmatrix.staffing.dto.DemandResponseDto;
import it.eng.wsm.skillmatrix.staffing.dto.PositionRequestDto;
import it.eng.wsm.skillmatrix.staffing.dto.PositionStatusHistoryResponseDto;
import it.eng.wsm.skillmatrix.staffing.dto.PositionStatusRequestDto;
import it.eng.wsm.skillmatrix.staffing.dto.SuggestionResponseDto;
import it.eng.wsm.skillmatrix.staffing.service.DemandService;
import it.eng.wsm.skillmatrix.staffing.service.SuggestionService;
import jakarta.validation.Valid;
import java.util.UUID;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestParam;

@RestController
@RequestMapping("/api/demands")
@RequiredArgsConstructor
public class DemandController {
    private final DemandService demandService;
    private final SuggestionService suggestionService;

    @GetMapping
    public ResponseEntity<Page<DemandResponseDto>> findAll(
            @RequestParam(defaultValue = "false") boolean archived,
            @ParameterObject Pageable pageable) {
        return ResponseEntity.ok(demandService.findAll(archived, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<DemandResponseDto> findById(@PathVariable UUID id) {
        return ResponseEntity.ok(demandService.findById(id));
    }

    @GetMapping("/{id}/suggestions")
    public ResponseEntity<List<SuggestionResponseDto>> findSuggestions(@PathVariable UUID id) {
        return ResponseEntity.ok(suggestionService.findDemandSuggestions(id));
    }

    @PostMapping
    public ResponseEntity<DemandResponseDto> create(@Valid @RequestBody DemandCreateRequestDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(demandService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<DemandResponseDto> update(
            @PathVariable UUID id, @Valid @RequestBody DemandDetailsRequestDto dto) {
        return ResponseEntity.ok(demandService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<DemandResponseDto> archive(@PathVariable UUID id) {
        return ResponseEntity.ok(demandService.archive(id));
    }

    @PostMapping("/{id}/restore")
    public ResponseEntity<DemandResponseDto> restore(@PathVariable UUID id) {
        return ResponseEntity.ok(demandService.restore(id));
    }

    @PostMapping("/{id}/positions")
    public ResponseEntity<DemandResponseDto> addPosition(
            @PathVariable UUID id, @Valid @RequestBody PositionRequestDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(demandService.addPosition(id, dto));
    }

    @PutMapping("/{id}/positions/{positionId}")
    public ResponseEntity<DemandResponseDto> updatePosition(
            @PathVariable UUID id, @PathVariable UUID positionId, @Valid @RequestBody PositionRequestDto dto) {
        return ResponseEntity.ok(demandService.updatePosition(id, positionId, dto));
    }

    @PostMapping("/{id}/positions/{positionId}/status")
    public ResponseEntity<DemandResponseDto> changePositionStatus(
            @PathVariable UUID id, @PathVariable UUID positionId,
            @Valid @RequestBody PositionStatusRequestDto dto) {
        return ResponseEntity.ok(demandService.changePositionStatus(id, positionId, dto));
    }

    @GetMapping("/{id}/positions/{positionId}/history")
    public ResponseEntity<List<PositionStatusHistoryResponseDto>> findPositionStatusHistory(
            @PathVariable UUID id, @PathVariable UUID positionId) {
        return ResponseEntity.ok(demandService.findPositionStatusHistory(id, positionId));
    }
}
