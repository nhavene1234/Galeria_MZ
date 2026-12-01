package galeria_mz.backend.controlador;

import galeria_mz.backend.dto.PaginaResposta;
import galeria_mz.backend.dto.QuadroResposta;
import galeria_mz.backend.dto.VendedorPublicoResposta;
import galeria_mz.backend.modelo.Categoria;
import galeria_mz.backend.servico.ServicoQuadro;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/publico")
@RequiredArgsConstructor
public class PublicoControlador {

    private final ServicoQuadro servico;

    @GetMapping("/quadros")
    public PaginaResposta<QuadroResposta> listar(
            @RequestParam(required = false) Long categoriaId,
            @RequestParam(required = false) Long vendedorId,
            @RequestParam(required = false) BigDecimal precoMin,
            @RequestParam(required = false) BigDecimal precoMax,
            @RequestParam(required = false) String moeda,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "recentes") String ordem,
            @RequestParam(defaultValue = "0") int pagina,
            @RequestParam(defaultValue = "12") int tamanho) {
        return servico.listar(categoriaId, vendedorId, precoMin, precoMax, moeda, q, ordem, pagina, tamanho);
    }

    @GetMapping("/quadros/{id}")
    public QuadroResposta detalhe(@PathVariable Long id) {
        return servico.detalhe(id);
    }

    @GetMapping("/categorias")
    public List<Categoria> categorias() {
        return servico.categorias();
    }

    @GetMapping("/vendedores/{id}")
    public VendedorPublicoResposta vendedor(@PathVariable Long id) {
        return servico.vendedorPublico(id);
    }
}