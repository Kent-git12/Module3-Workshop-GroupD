package it.eng.wsm.skillmatrix.staffing.controller;

import it.eng.wsm.skillmatrix.staffing.dto.CandidateEventRequestDto;
import it.eng.wsm.skillmatrix.staffing.dto.CandidateEventResponseDto;
import it.eng.wsm.skillmatrix.staffing.service.CandidateEventService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CandidateEventController {
    private final CandidateEventService eventService;

    @GetMapping("/demands/{demandId}/candidate-events")
    public ResponseEntity<List<CandidateEventResponseDto>> findForDemand(@PathVariable UUID demandId) {
        return ResponseEntity.ok(eventService.findForDemand(demandId));
    }

    @PostMapping("/demand-positions/{positionId}/suggestions/{suggestionId}/candidate-events")
    public ResponseEntity<CandidateEventResponseDto> add(
            @PathVariable UUID positionId, @PathVariable UUID suggestionId,
            @Valid @RequestBody CandidateEventRequestDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(eventService.add(positionId, suggestionId, dto));
    }
}
