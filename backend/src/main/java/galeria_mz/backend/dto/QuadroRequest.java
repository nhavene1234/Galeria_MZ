package galeria_mz.backend.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record QuadroRequest(
        @NotBlank @Size(max = 160) String titulo,
        String descricao,
        String historia,
        @NotNull @Positive BigDecimal preco,
        @Pattern(regexp = "MZN|USD", message = "A moeda deve ser MZN ou USD") String moeda,
        @Positive BigDecimal larguraCm,
        @Positive BigDecimal alturaCm,
        @PositiveOrZero BigDecimal profundidadeCm,
        @Positive BigDecimal pesoKg,
        @Size(max = 255) String materiais,
        @Size(max = 120) String tecnica,
        Short anoCriacao,
        @Size(max = 300) String videoUrl,
        @NotNull @Min(0) Integer quantidadeDisponivel,
        Long categoriaId) {
}