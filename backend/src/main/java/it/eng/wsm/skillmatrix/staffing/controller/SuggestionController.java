package it.eng.wsm.skillmatrix.staffing.controller;

import it.eng.wsm.skillmatrix.staffing.dto.SuggestionCreateRequestDto;
import it.eng.wsm.skillmatrix.staffing.dto.SuggestionBatchRequestDto;
import it.eng.wsm.skillmatrix.staffing.dto.SuggestionResponseDto;
import it.eng.wsm.skillmatrix.staffing.dto.SuggestionReviewRequestDto;
import it.eng.wsm.skillmatrix.staffing.dto.TeamCandidateResponseDto;
import it.eng.wsm.skillmatrix.staffing.service.SuggestionService;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/demand-positions")
@RequiredArgsConstructor
public class SuggestionController {
    private final SuggestionService suggestionService;

    @GetMapping("/{positionId}/candidates")
    public ResponseEntity<List<TeamCandidateResponseDto>> findCandidates(
            @PathVariable UUID positionId, @RequestParam(required = false) String search) {
        return ResponseEntity.ok(suggestionService.findCandidates(positionId, search));
    }

    @GetMapping("/{positionId}/suggestions")
    public ResponseEntity<List<SuggestionResponseDto>> findSuggestions(@PathVariable UUID positionId) {
        return ResponseEntity.ok(suggestionService.findSuggestions(positionId));
    }

    @PostMapping("/{positionId}/suggestions")
    public ResponseEntity<SuggestionResponseDto> suggest(
            @PathVariable UUID positionId, @Valid @RequestBody SuggestionCreateRequestDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(suggestionService.suggest(positionId, dto));
    }

    @PostMapping("/{positionId}/suggestions/batch")
    public ResponseEntity<List<SuggestionResponseDto>> suggestMany(
            @PathVariable UUID positionId, @Valid @RequestBody SuggestionBatchRequestDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(suggestionService.suggestMany(positionId, dto));
    }

    @PostMapping("/{positionId}/suggestions/{suggestionId}/review")
    public ResponseEntity<SuggestionResponseDto> review(
            @PathVariable UUID positionId, @PathVariable UUID suggestionId,
            @Valid @RequestBody SuggestionReviewRequestDto dto) {
        return ResponseEntity.ok(suggestionService.review(positionId, suggestionId, dto));
    }

    @PostMapping("/{positionId}/suggestions/{suggestionId}/withdraw")
    public ResponseEntity<SuggestionResponseDto> withdraw(
            @PathVariable UUID positionId, @PathVariable UUID suggestionId) {
        return ResponseEntity.ok(suggestionService.withdraw(positionId, suggestionId));
    }
}
