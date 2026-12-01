package galeria_mz.backend.dto;

import jakarta.validation.constraints.*;

public record PedidoRequest(
        @NotNull Long quadroId,
        @Min(value = 1, message = "A quantidade mínima é 1") @Max(value = 50, message = "Quantidade máxima excedida") int quantidade,
        @NotBlank(message = "Indique o seu nome") @Size(max = 150) String nomeCliente,
        @NotBlank(message = "Indique um contacto (WhatsApp ou telefone)") @Size(max = 100) String contactoCliente,
        @Size(max = 100) String paisCliente,
        @Pattern(regexp = "[A-Za-z]{3}", message = "Moeda inválida") String moedaCliente) {
}