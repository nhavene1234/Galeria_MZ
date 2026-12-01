package galeria_mz.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;

public record CambioResposta(String base, LocalDateTime atualizadoEm, BigDecimal fatorComissao,
                             BigDecimal fatorCambio, Map<String, BigDecimal> taxas) {
}