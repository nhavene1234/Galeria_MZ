package galeria_mz.backend.dto;

import galeria_mz.backend.modelo.Pedido;
import galeria_mz.backend.modelo.QuadroImagem;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PedidoResposta(
        Long id, String referencia, Long quadroId, String titulo, String imagem, String vendedor,
        int quantidade, BigDecimal precoUnitario, BigDecimal total, String moeda, Pedido.Estado estado,
        String nomeCliente, String contactoCliente, String paisCliente,
        String moedaCliente, BigDecimal totalCliente, BigDecimal taxaCambio, BigDecimal totalMzn,
        LocalDateTime criadoEm, LocalDateTime atualizadoEm) {

    public static String referencia(Long id) {
        return String.format("GMZ-%05d", id);
    }

    /**
     * total = o que o artista recebe (em MT).
     * mostrarCliente: dados pessoais do cliente. mostrarFinanceiro: o que o cliente paga e a taxa usada.
     */
    public static PedidoResposta de(Pedido p, boolean mostrarCliente, boolean mostrarFinanceiro) {
        var q = p.getQuadro();
        String imagem = q.getImagens().stream()
                .filter(QuadroImagem::isPrincipal)
                .findFirst()
                .or(() -> q.getImagens().stream().findFirst())
                .map(QuadroImagem::getCaminho)
                .orElse(null);
        return new PedidoResposta(
                p.getId(), referencia(p.getId()), q.getId(), q.getTitulo(), imagem,
                q.getVendedor().getNomePublico(),
                p.getQuantidade(), p.getPrecoUnitario(),
                p.getPrecoUnitario().multiply(BigDecimal.valueOf(p.getQuantidade())), p.getMoeda(), p.getEstado(),
                mostrarCliente ? p.getNomeCliente() : null,
                mostrarCliente ? p.getContactoCliente() : null,
                mostrarCliente ? p.getPaisCliente() : null,
                mostrarFinanceiro ? p.getMoedaCliente() : null,
                mostrarFinanceiro ? p.getTotalCliente() : null,
                mostrarFinanceiro ? p.getTaxaCambio() : null,
                mostrarFinanceiro ? p.getTotalMzn() : null,
                p.getCriadoEm(), p.getAtualizadoEm());
    }
}