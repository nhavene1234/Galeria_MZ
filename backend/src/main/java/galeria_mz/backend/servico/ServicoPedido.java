package galeria_mz.backend.servico;

import galeria_mz.backend.dto.PedidoCriadoResposta;
import galeria_mz.backend.dto.PedidoRequest;
import galeria_mz.backend.dto.PedidoResposta;
import galeria_mz.backend.modelo.Pedido;
import galeria_mz.backend.modelo.Quadro;
import galeria_mz.backend.modelo.Vendedor;
import galeria_mz.backend.repositorio.PedidoRepositorio;
import galeria_mz.backend.repositorio.QuadroRepositorio;
import galeria_mz.backend.repositorio.VendedorRepositorio;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import java.util.Set;

import static galeria_mz.backend.modelo.Pedido.Estado.*;

@Service
@RequiredArgsConstructor
public class ServicoPedido {

    private static final Map<Pedido.Estado, Set<Pedido.Estado>> TRANSICOES = Map.of(
            AGUARDA_PAGAMENTO, Set.of(PAGO, CANCELADO),
            PAGO, Set.of(ENVIADO, CANCELADO),
            ENVIADO, Set.of(ENTREGUE, CANCELADO),
            ENTREGUE, Set.of(),
            CANCELADO, Set.of());

    private final PedidoRepositorio pedidos;
    private final QuadroRepositorio quadros;
    private final VendedorRepositorio vendedores;
    private final ServicoCambio cambio;

    // ============ CLIENTE ============

    @Transactional
    public PedidoCriadoResposta criar(PedidoRequest d) {
        var q = quadros.findById(d.quadroId())
                .filter(x -> x.getEstado() == Quadro.Estado.PUBLICADO
                        && x.getVendedor().getEstado() == Vendedor.Estado.APROVADO)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Este quadro já não está disponível"));

        if (d.quantidade() > q.getQuantidadeDisponivel()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Só há " + q.getQuantidadeDisponivel() + " unidade(s) disponível(is)");
        }

        // A taxa e as percentagens ficam fixadas no pedido
        String moedaCliente = (d.moedaCliente() == null || d.moedaCliente().isBlank())
                ? "MZN" : d.moedaCliente().trim().toUpperCase();
        BigDecimal taxa = cambio.taxa(moedaCliente);
        BigDecimal fatorComissao = cambio.fatorComissao();
        BigDecimal fatorCambio = "MZN".equals(moedaCliente) ? BigDecimal.ONE : cambio.fatorCambio();

        BigDecimal subtotal = q.getPreco().multiply(BigDecimal.valueOf(d.quantidade()));
        BigDecimal totalMzn = subtotal.multiply(fatorComissao).multiply(fatorCambio).setScale(2, RoundingMode.HALF_UP);
        BigDecimal totalCliente = totalMzn.multiply(taxa).setScale(2, RoundingMode.HALF_UP);

        var p = new Pedido();
        p.setQuadro(q);
        p.setQuantidade(d.quantidade());
        p.setPrecoUnitario(q.getPreco());
        p.setMoeda(q.getMoeda());
        p.setNomeCliente(d.nomeCliente().trim());
        p.setContactoCliente(d.contactoCliente().trim());
        p.setPaisCliente(d.paisCliente() == null || d.paisCliente().isBlank() ? null : d.paisCliente().trim());
        p.setMoedaCliente(moedaCliente);
        p.setTaxaCambio(taxa);
        p.setFatorComissao(fatorComissao);
        p.setFatorCambio(fatorCambio);
        p.setTotalMzn(totalMzn);
        p.setTotalCliente(totalCliente);
        pedidos.save(p);

        return new PedidoCriadoResposta(p.getId(), PedidoResposta.referencia(p.getId()), q.getTitulo(),
                p.getQuantidade(), totalCliente, moedaCliente, totalMzn);
    }

    // ============ ADMIN ============

    @Transactional(readOnly = true)
    public List<PedidoResposta> listarAdmin(Pedido.Estado estado) {
        var lista = estado == null ? pedidos.findAllByOrderByCriadoEmDesc()
                : pedidos.findByEstadoOrderByCriadoEmDesc(estado);
        return lista.stream().map(p -> PedidoResposta.de(p, true, true)).toList();
    }

    @Transactional
    public PedidoResposta mudarEstado(Long id, Pedido.Estado novo) {
        var p = pedidos.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pedido não encontrado"));
        if (!TRANSICOES.get(p.getEstado()).contains(novo)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Não é possível passar de " + p.getEstado() + " para " + novo);
        }

        Long quadroId = p.getQuadro().getId();

        if (novo == PAGO) {
            int alterados = quadros.descontarStock(quadroId, p.getQuantidade());
            if (alterados == 0) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Stock insuficiente para confirmar este pedido");
            }
            quadros.esgotarSeSemStock(quadroId, Quadro.Estado.PUBLICADO, Quadro.Estado.ESGOTADO);
        } else if (novo == CANCELADO && p.getEstado() != AGUARDA_PAGAMENTO) {
            quadros.devolverStock(quadroId, p.getQuantidade());
            quadros.republicarSeHaStock(quadroId, Quadro.Estado.ESGOTADO, Quadro.Estado.PUBLICADO);
        }

        p.setEstado(novo);
        return PedidoResposta.de(p, true, true);
    }

    // ============ VENDEDOR ============

    @Transactional(readOnly = true)
    public List<PedidoResposta> listarDoVendedor(Authentication auth) {
        var v = vendedorDe(auth);
        return pedidos.findByQuadroVendedorIdOrderByCriadoEmDesc(v.getId()).stream()
                .map(p -> PedidoResposta.de(p,
                        p.getEstado() == PAGO || p.getEstado() == ENVIADO || p.getEstado() == ENTREGUE, false))
                .toList();
    }

    @Transactional
    public PedidoResposta marcarEnviado(Authentication auth, Long id) {
        var v = vendedorDe(auth);
        if (v.getEstado() != Vendedor.Estado.APROVADO) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "A sua conta não está ativa");
        }
        var p = pedidos.findById(id)
                .filter(x -> x.getQuadro().getVendedor().getId().equals(v.getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pedido não encontrado"));
        if (p.getEstado() != PAGO) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Só pode marcar como enviado um pedido já pago");
        }
        p.setEstado(ENVIADO);
        return PedidoResposta.de(p, true, false);
    }

    private Vendedor vendedorDe(Authentication auth) {
        return vendedores.findByUtilizadorId(Long.parseLong(auth.getName()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Perfil de vendedor não encontrado"));
    }
}