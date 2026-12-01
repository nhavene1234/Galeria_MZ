package galeria_mz.backend.servico;

import galeria_mz.backend.dto.QuadroResposta;
import galeria_mz.backend.dto.VendedorAdminResposta;
import galeria_mz.backend.modelo.PedidoDesbloqueio;
import galeria_mz.backend.modelo.Quadro;
import galeria_mz.backend.modelo.Vendedor;
import galeria_mz.backend.repositorio.PedidoDesbloqueioRepositorio;
import galeria_mz.backend.repositorio.QuadroRepositorio;
import galeria_mz.backend.repositorio.VendedorRepositorio;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ServicoAdmin {

    private final VendedorRepositorio vendedores;
    private final QuadroRepositorio quadros;
    private final PedidoDesbloqueioRepositorio pedidos;

    // ============ VENDEDORES ============

    @Transactional(readOnly = true)
    public List<VendedorAdminResposta> listarVendedores(Vendedor.Estado estado) {
        var lista = estado == null
                ? vendedores.findAll(Sort.by(Sort.Direction.DESC, "criadoEm"))
                : vendedores.findByEstadoOrderByCriadoEmDesc(estado);

        Map<Long, PedidoDesbloqueio> pendentes = new HashMap<>();
        pedidos.findByEstadoOrderByCriadoEmAsc(PedidoDesbloqueio.Estado.PENDENTE)
                .forEach(p -> pendentes.put(p.getVendedor().getId(), p));

        return lista.stream().map(v -> VendedorAdminResposta.de(v, pendentes.get(v.getId()))).toList();
    }

    /** APROVADO ativa a conta; SUSPENSO bloqueia (exige motivo), esconde os anúncios e impede o login. */
    @Transactional
    public VendedorAdminResposta mudarEstadoVendedor(Long id, Vendedor.Estado estado, String motivo) {
        if (estado == Vendedor.Estado.PENDENTE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O estado deve ser APROVADO ou SUSPENSO");
        }
        var v = vendedores.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vendedor não encontrado"));

        if (estado == Vendedor.Estado.SUSPENSO) {
            if (motivo == null || motivo.isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Indique o motivo do bloqueio");
            }
            v.setMotivoBloqueio(motivo.trim());
        } else {
            v.setMotivoBloqueio(null);
            resolverPedidos(id);
        }
        v.setEstado(estado);
        v.getUtilizador().setAtivo(estado == Vendedor.Estado.APROVADO);
        return VendedorAdminResposta.de(v);
    }

    /** Recusa o pedido de desbloqueio sem desbloquear; o vendedor pode enviar outro. */
    @Transactional
    public void recusarDesbloqueio(Long vendedorId) {
        if (pedidos.findByVendedorIdAndEstado(vendedorId, PedidoDesbloqueio.Estado.PENDENTE).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Não há pedidos de desbloqueio pendentes");
        }
        resolverPedidos(vendedorId);
    }

    private void resolverPedidos(Long vendedorId) {
        pedidos.findByVendedorIdAndEstado(vendedorId, PedidoDesbloqueio.Estado.PENDENTE).forEach(p -> {
            p.setEstado(PedidoDesbloqueio.Estado.RESOLVIDO);
            p.setResolvidoEm(LocalDateTime.now());
        });
    }

    // ============ QUADROS ============

    @Transactional(readOnly = true)
    public List<QuadroResposta> listarQuadros(Quadro.Estado estado) {
        var lista = estado == null
                ? quadros.findAll(Sort.by(Sort.Direction.DESC, "criadoEm"))
                : quadros.findByEstadoOrderByCriadoEmDesc(estado);
        return lista.stream().map(QuadroResposta::de).toList();
    }

    @Transactional
    public QuadroResposta remover(Long id, String motivo) {
        var q = quadro(id);
        q.setEstado(Quadro.Estado.REMOVIDO);
        q.setMotivoRemocao(motivo.trim());
        return QuadroResposta.de(q);
    }

    @Transactional
    public QuadroResposta restaurar(Long id) {
        var q = quadro(id);
        if (q.getEstado() != Quadro.Estado.REMOVIDO) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Este quadro não está removido");
        }
        q.setMotivoRemocao(null);
        q.setEstado(q.getQuantidadeDisponivel() == 0 ? Quadro.Estado.ESGOTADO : Quadro.Estado.PUBLICADO);
        return QuadroResposta.de(q);
    }

    private Quadro quadro(Long id) {
        return quadros.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Quadro não encontrado"));
    }
}