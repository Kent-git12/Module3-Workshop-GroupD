package it.eng.wsm.skillmatrix.staffing.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.UUID;
import lombok.Data;

@Data
public class DemandDetailsRequestDto {
    @NotNull
    private UUID clientId;

    @NotNull
    private UUID horizontalNodeId;

    private UUID projectId;

    @Size(max = 200)
    private String requesterName;

    @Size(max = 100)
    private String source;

    @NotNull
    private LocalDate requestDate;

    private String notes;
}
