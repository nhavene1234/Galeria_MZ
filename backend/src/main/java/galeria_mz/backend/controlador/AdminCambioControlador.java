package galeria_mz.backend.controlador;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import galeria_mz.backend.dto.CambioResposta;
import galeria_mz.backend.servico.ServicoCambio;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin/cambio")
@RequiredArgsConstructor
public class AdminCambioControlador {

    private final ServicoCambio servico;

    @PostMapping("/atualizar")
    public CambioResposta atualizar() {
        if (!servico.atualizar()) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Não foi possível obter as taxas de câmbio");
        }
        return servico.obter();
    }
}