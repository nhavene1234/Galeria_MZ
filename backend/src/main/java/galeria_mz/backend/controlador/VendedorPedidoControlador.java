package galeria_mz.backend.controlador;

import galeria_mz.backend.dto.PedidoResposta;
import galeria_mz.backend.servico.ServicoPedido;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vendedor/pedidos")
@RequiredArgsConstructor
public class VendedorPedidoControlador {

    private final ServicoPedido servico;

    @GetMapping
    public List<PedidoResposta> meus(Authentication auth) {
        return servico.listarDoVendedor(auth);
    }

    @PostMapping("/{id}/enviado")
    public PedidoResposta marcarEnviado(Authentication auth, @PathVariable Long id) {
        return servico.marcarEnviado(auth, id);
    }
};