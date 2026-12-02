package it.eng.wsm.skillmatrix.staffing.dto;

import it.eng.wsm.skillmatrix.staffing.enums.CandidateEventType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import lombok.Data;

@Data
public class CandidateEventRequestDto {
    @NotNull
    private CandidateEventType eventType;

    @NotNull
    private LocalDate occurredOn;

    @Size(max = 2000)
    private String note;
}
