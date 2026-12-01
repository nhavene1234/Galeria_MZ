package galeria_mz.backend.controlador;

import galeria_mz.backend.dto.PedidoEstadoRequest;
import galeria_mz.backend.dto.PedidoResposta;
import galeria_mz.backend.modelo.Pedido;
import galeria_mz.backend.servico.ServicoPedido;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/pedidos")
@RequiredArgsConstructor
public class AdminPedidoControlador {

    private final ServicoPedido servico;

    @GetMapping
    public List<PedidoResposta> listar(@RequestParam(required = false) Pedido.Estado estado) {
        return servico.listarAdmin(estado);
    }

    @PatchMapping("/{id}/estado")
    public PedidoResposta mudarEstado(@PathVariable Long id, @Valid @RequestBody PedidoEstadoRequest corpo) {
        return servico.mudarEstado(id, corpo.estado());
    }
}