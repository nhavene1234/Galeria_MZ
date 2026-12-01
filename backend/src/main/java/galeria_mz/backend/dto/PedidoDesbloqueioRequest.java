package galeria_mz.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PedidoDesbloqueioRequest(
        @NotBlank @Email String email,
        @NotBlank String senha,
        @NotBlank(message = "Escreva uma mensagem para a administração")
        @Size(max = 1000, message = "A mensagem pode ter no máximo 1000 caracteres") String mensagem) {
}