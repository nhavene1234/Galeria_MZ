package galeria_mz.backend.dto;

import galeria_mz.backend.modelo.Pedido;
import jakarta.validation.constraints.NotNull;

public record PedidoEstadoRequest(@NotNull Pedido.Estado estado) {
}