package it.eng.wsm.skillmatrix.staffing.dto;

import it.eng.wsm.skillmatrix.staffing.enums.SuggestionStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class SuggestionReviewRequestDto {
    @NotNull
    private SuggestionStatus status;

    @Size(max = 1000)
    private String note;
}
