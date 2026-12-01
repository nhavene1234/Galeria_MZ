package galeria_mz.backend.dto;

import galeria_mz.backend.modelo.PedidoDesbloqueio;
import galeria_mz.backend.modelo.Vendedor;

import java.time.LocalDateTime;

public record VendedorAdminResposta(
        Long id, String nomePublico, String tipo, String nome, String email,
        String cidade, String pais, String whatsapp, Vendedor.Estado estado,
        boolean contaAtiva, LocalDateTime termosAceitesEm, LocalDateTime criadoEm,
        String motivoBloqueio, String pedidoDesbloqueio, LocalDateTime pedidoDesbloqueioEm) {

    public static VendedorAdminResposta de(Vendedor v) {
        return de(v, null);
    }

    public static VendedorAdminResposta de(Vendedor v, PedidoDesbloqueio pedido) {
        var u = v.getUtilizador();
        return new VendedorAdminResposta(
                v.getId(), v.getNomePublico(), v.getTipo().name(), u.getNome(), u.getEmail(),
                v.getCidade(), v.getPais(), v.getWhatsapp(), v.getEstado(),
                u.isAtivo(), v.getTermosAceitesEm(), v.getCriadoEm(),
                v.getMotivoBloqueio(),
                pedido == null ? null : pedido.getMensagem(),
                pedido == null ? null : pedido.getCriadoEm());
    }
}