package it.eng.wsm.skillmatrix.staffing.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class DemandCreateRequestDto extends DemandDetailsRequestDto {
    @NotEmpty
    private List<@NotNull @Valid PositionRequestDto> positions;
}
