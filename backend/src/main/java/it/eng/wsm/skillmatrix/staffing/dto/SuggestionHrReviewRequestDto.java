package it.eng.wsm.skillmatrix.staffing.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class SuggestionHrReviewRequestDto {
    @NotBlank
    @Size(max = 2000)
    private String note;
}
