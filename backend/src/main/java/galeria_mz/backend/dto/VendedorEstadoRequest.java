package galeria_mz.backend.dto;

import galeria_mz.backend.modelo.Vendedor;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record VendedorEstadoRequest(
        @NotNull Vendedor.Estado estado,
        @Size(max = 300, message = "O motivo pode ter no máximo 300 caracteres") String motivo) {
}