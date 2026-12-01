package galeria_mz.backend.controlador;

import galeria_mz.backend.dto.CambioResposta;
import galeria_mz.backend.servico.ServicoCambio;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/publico/cambio")
@RequiredArgsConstructor
public class CambioControlador {

    private final ServicoCambio servico;

    @GetMapping
    public CambioResposta obter() {
        return servico.obter();
    }
}