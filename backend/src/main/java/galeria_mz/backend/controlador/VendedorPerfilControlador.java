package galeria_mz.backend.controlador;

import galeria_mz.backend.dto.VendedorAdminResposta;
import galeria_mz.backend.servico.ServicoQuadro;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/vendedor/perfil")
@RequiredArgsConstructor
public class VendedorPerfilControlador {

    private final ServicoQuadro servico;

    @GetMapping
    public VendedorAdminResposta perfil(Authentication auth) {
        return servico.perfil(auth);
    }
}