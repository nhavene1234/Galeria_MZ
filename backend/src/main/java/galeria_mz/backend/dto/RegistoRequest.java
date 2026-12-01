package galeria_mz.backend.dto;

import galeria_mz.backend.modelo.Vendedor;
import jakarta.validation.constraints.*;

public record RegistoRequest(
        @NotBlank String nome,
        @NotBlank @Email String email,
        @NotBlank @Size(min = 8, message = "A senha deve ter pelo menos 8 caracteres") String senha,
        @NotNull Vendedor.Tipo tipo,
        @NotBlank String nomePublico,
        @NotBlank String whatsapp,
        String cidade,
        String pais,
        String biografia,
        @AssertTrue(message = "É necessário aceitar os termos e condições") boolean aceitaTermos) {
}