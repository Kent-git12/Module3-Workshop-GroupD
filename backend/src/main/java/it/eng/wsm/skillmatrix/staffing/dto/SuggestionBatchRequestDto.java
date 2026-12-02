package it.eng.wsm.skillmatrix.staffing.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;
import lombok.Data;

@Data
public class SuggestionBatchRequestDto {
    @NotEmpty
    @Size(max = 100)
    private List<@NotNull UUID> employeeIds;

    @NotBlank
    @Size(max = 1000)
    private String note;
}
