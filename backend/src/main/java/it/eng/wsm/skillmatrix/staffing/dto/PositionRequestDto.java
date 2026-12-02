package it.eng.wsm.skillmatrix.staffing.dto;

import it.eng.wsm.skillmatrix.staffing.enums.SeniorityLevel;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PositionRequestDto {
    @NotBlank
    @Size(max = 200)
    private String roleName;

    private LocalDate plannedStartDate;
    private LocalDate plannedEndDate;

    @Min(1)
    @Max(100)
    private Integer allocationPct = 100;

    private SeniorityLevel seniorityLevel;

    @Size(max = 200)
    private String notes;

    private List<@NotNull UUID> requestedSkillIds = List.of();
}
