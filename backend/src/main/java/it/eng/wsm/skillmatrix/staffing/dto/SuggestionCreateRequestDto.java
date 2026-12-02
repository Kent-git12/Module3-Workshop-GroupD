package it.eng.wsm.skillmatrix.staffing.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;
import lombok.Data;

@Data
public class SuggestionCreateRequestDto {
    @NotNull
    private UUID employeeId;

    @NotBlank
    @Size(max = 1000)
    private String note;
}
