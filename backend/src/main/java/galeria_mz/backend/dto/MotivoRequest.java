package galeria_mz.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record MotivoRequest(
        @NotBlank(message = "Indique o motivo da remoção")
        @Size(max = 300, message = "O motivo pode ter no máximo 300 caracteres")
        String motivo) {
}