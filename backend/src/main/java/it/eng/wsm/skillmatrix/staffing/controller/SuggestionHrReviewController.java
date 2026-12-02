package it.eng.wsm.skillmatrix.staffing.controller;

import it.eng.wsm.skillmatrix.staffing.dto.SuggestionHrReviewRequestDto;
import it.eng.wsm.skillmatrix.staffing.dto.SuggestionHrReviewResponseDto;
import it.eng.wsm.skillmatrix.staffing.service.SuggestionHrReviewService;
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
public class SuggestionHrReviewController {
    private final SuggestionHrReviewService reviewService;

    @GetMapping("/demands/{demandId}/hr-reviews")
    public ResponseEntity<List<SuggestionHrReviewResponseDto>> findForDemand(@PathVariable UUID demandId) {
        return ResponseEntity.ok(reviewService.findForDemand(demandId));
    }

    @PostMapping("/demand-positions/{positionId}/suggestions/{suggestionId}/hr-reviews")
    public ResponseEntity<SuggestionHrReviewResponseDto> add(
            @PathVariable UUID positionId, @PathVariable UUID suggestionId,
            @Valid @RequestBody SuggestionHrReviewRequestDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(reviewService.add(positionId, suggestionId, dto));
    }
}
