package galeria_mz.backend.dto;

import java.math.BigDecimal;

/** total e moeda estão na moeda do cliente; totalMzn é o equivalente em MT. */
public record PedidoCriadoResposta(Long id, String referencia, String titulo, int quantidade,
                                   BigDecimal total, String moeda, BigDecimal totalMzn) {
}