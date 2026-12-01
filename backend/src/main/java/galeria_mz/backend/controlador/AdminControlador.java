package galeria_mz.backend.controlador;

import galeria_mz.backend.dto.MotivoRequest;
import galeria_mz.backend.dto.QuadroResposta;
import galeria_mz.backend.dto.VendedorAdminResposta;
import galeria_mz.backend.dto.VendedorEstadoRequest;
import galeria_mz.backend.modelo.Quadro;
import galeria_mz.backend.modelo.Vendedor;
import galeria_mz.backend.servico.ServicoAdmin;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminControlador {

    private final ServicoAdmin servico;

    @GetMapping("/vendedores")
    public List<VendedorAdminResposta> vendedores(@RequestParam(required = false) Vendedor.Estado estado) {
        return servico.listarVendedores(estado);
    }

        @PatchMapping("/vendedores/{id}/estado")
    public VendedorAdminResposta mudarEstadoVendedor(@PathVariable Long id,
                                                     @Valid @RequestBody VendedorEstadoRequest corpo) {
        return servico.mudarEstadoVendedor(id, corpo.estado(), corpo.motivo());
    }

    @PostMapping("/vendedores/{id}/recusar-desbloqueio")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void recusarDesbloqueio(@PathVariable Long id) {
        servico.recusarDesbloqueio(id);
    }

    @GetMapping("/quadros")
    public List<QuadroResposta> quadros(@RequestParam(required = false) Quadro.Estado estado) {
        return servico.listarQuadros(estado);
    }

    @PostMapping("/quadros/{id}/remover")
    public QuadroResposta remover(@PathVariable Long id, @Valid @RequestBody MotivoRequest corpo) {
        return servico.remover(id, corpo.motivo());
    }

    @PostMapping("/quadros/{id}/restaurar")
    public QuadroResposta restaurar(@PathVariable Long id) {
        return servico.restaurar(id);
    }
}