package galeria_mz.backend.controlador;

import galeria_mz.backend.dto.PedidoCriadoResposta;
import galeria_mz.backend.dto.PedidoRequest;
import galeria_mz.backend.servico.ServicoPedido;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/publico/pedidos")
@RequiredArgsConstructor
public class PedidoPublicoControlador {

    private final ServicoPedido servico;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PedidoCriadoResposta criar(@Valid @RequestBody PedidoRequest dados) {
        return servico.criar(dados);
    }
}