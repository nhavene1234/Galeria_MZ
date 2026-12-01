package galeria_mz.backend.dto;

import galeria_mz.backend.modelo.Quadro;
import jakarta.validation.constraints.NotNull;

public record EstadoRequest(@NotNull Quadro.Estado estado) {
}