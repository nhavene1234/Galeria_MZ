package galeria_mz.backend.dto;

import galeria_mz.backend.modelo.Quadro;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record QuadroResposta(
        Long id, String titulo, String descricao, String historia,
        BigDecimal preco, String moeda,
        BigDecimal larguraCm, BigDecimal alturaCm, BigDecimal profundidadeCm, BigDecimal pesoKg,
        String materiais, String tecnica, Short anoCriacao, String videoUrl,
        int quantidadeDisponivel, Quadro.Estado estado, String motivoRemocao,
        Long categoriaId, String categoria,
        VendedorResumo vendedor, List<ImagemResposta> imagens, LocalDateTime criadoEm) {

    public record VendedorResumo(Long id, String nomePublico, String tipo, String cidade, String pais) {
    }

    public record ImagemResposta(Long id, String caminho, boolean principal) {
    }

    public static QuadroResposta de(Quadro q) {
        var v = q.getVendedor();
        var c = q.getCategoria();
        return new QuadroResposta(
                q.getId(), q.getTitulo(), q.getDescricao(), q.getHistoria(),
                q.getPreco(), q.getMoeda(),
                q.getLarguraCm(), q.getAlturaCm(), q.getProfundidadeCm(), q.getPesoKg(),
                q.getMateriais(), q.getTecnica(), q.getAnoCriacao(), q.getVideoUrl(),
                q.getQuantidadeDisponivel(), q.getEstado(), q.getMotivoRemocao(),
                c == null ? null : c.getId(), c == null ? null : c.getNome(),
                new VendedorResumo(v.getId(), v.getNomePublico(), v.getTipo().name(), v.getCidade(), v.getPais()),
                q.getImagens().stream()
                        .map(i -> new ImagemResposta(i.getId(), i.getCaminho(), i.isPrincipal()))
                        .toList(),
                q.getCriadoEm());
    }
}