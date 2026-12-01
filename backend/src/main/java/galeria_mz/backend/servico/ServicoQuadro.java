package galeria_mz.backend.servico;
import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import galeria_mz.backend.dto.PaginaResposta;
import galeria_mz.backend.dto.QuadroRequest;
import galeria_mz.backend.dto.QuadroResposta;
import galeria_mz.backend.dto.VendedorAdminResposta;
import galeria_mz.backend.dto.VendedorPublicoResposta;
import galeria_mz.backend.modelo.Categoria;
import galeria_mz.backend.modelo.Quadro;
import galeria_mz.backend.modelo.QuadroImagem;
import galeria_mz.backend.modelo.Vendedor;
import galeria_mz.backend.repositorio.CategoriaRepositorio;
import galeria_mz.backend.repositorio.QuadroRepositorio;
import galeria_mz.backend.repositorio.VendedorRepositorio;
import lombok.RequiredArgsConstructor;


@Service
@RequiredArgsConstructor
public class ServicoQuadro {

    private static final int MAX_IMAGENS = 8;
    private static final List<Quadro.Estado> VISIVEIS = List.of(Quadro.Estado.PUBLICADO, Quadro.Estado.ESGOTADO);

    private final QuadroRepositorio quadros;
    private final VendedorRepositorio vendedores;
    private final CategoriaRepositorio categorias;
    private final ServicoArmazenamento armazenamento;

    // ===================== VENDEDOR =====================

    @Transactional(readOnly = true)
    public List<QuadroResposta> meus(Authentication auth) {
        var v = vendedorDe(auth);
        return quadros.findByVendedorIdOrderByCriadoEmDesc(v.getId()).stream().map(QuadroResposta::de).toList();
    }

    @Transactional
    public QuadroResposta criar(Authentication auth, QuadroRequest dados, List<MultipartFile> ficheiros) {
        var v = vendedorAprovado(auth);
        var fotos = ficheirosValidos(ficheiros);
        if (fotos.isEmpty()) throw pedidoInvalido("Envie pelo menos uma imagem do quadro");
        if (fotos.size() > MAX_IMAGENS) throw pedidoInvalido("Cada quadro pode ter no máximo " + MAX_IMAGENS + " imagens");

        var q = new Quadro();
        q.setVendedor(v);
        aplicar(q, dados);
        acertarEstado(q);
        int ordem = 0;
        for (var f : fotos) {
            juntarImagem(q, f, ordem, ordem == 0);
            ordem++;
        }
        return QuadroResposta.de(quadros.saveAndFlush(q));
    }

    @Transactional
    public QuadroResposta atualizar(Authentication auth, Long id, QuadroRequest dados) {
        var q = doVendedor(id, vendedorAprovado(auth));
        aplicar(q, dados);
        acertarEstado(q);
        return QuadroResposta.de(quadros.saveAndFlush(q));
    }

    @Transactional
    public QuadroResposta mudarEstado(Authentication auth, Long id, Quadro.Estado estado) {
        var q = doVendedor(id, vendedorAprovado(auth));
        if (estado == Quadro.Estado.OCULTO) {
            q.setEstado(Quadro.Estado.OCULTO);
        } else if (estado == Quadro.Estado.PUBLICADO) {
            q.setEstado(Quadro.Estado.PUBLICADO);
            acertarEstado(q);
        } else {
            throw pedidoInvalido("O estado só pode ser PUBLICADO ou OCULTO");
        }
        return QuadroResposta.de(quadros.saveAndFlush(q));
    }

    @Transactional
    public QuadroResposta adicionarImagens(Authentication auth, Long id, List<MultipartFile> ficheiros) {
        var q = doVendedor(id, vendedorAprovado(auth));
        var fotos = ficheirosValidos(ficheiros);
        if (fotos.isEmpty()) throw pedidoInvalido("Envie pelo menos uma imagem");
        if (q.getImagens().size() + fotos.size() > MAX_IMAGENS) {
            throw pedidoInvalido("Cada quadro pode ter no máximo " + MAX_IMAGENS + " imagens");
        }
        int ordem = q.getImagens().stream().mapToInt(QuadroImagem::getOrdem).max().orElse(-1) + 1;
        for (var f : fotos) {
            juntarImagem(q, f, ordem++, false);
        }
        return QuadroResposta.de(quadros.saveAndFlush(q));
    }

    @Transactional
    public QuadroResposta removerImagem(Authentication auth, Long id, Long imagemId) {
        var q = doVendedor(id, vendedorAprovado(auth));
        var imagem = imagemDe(q, imagemId);
        if (q.getImagens().size() == 1) throw pedidoInvalido("O quadro precisa de pelo menos uma imagem");
        q.getImagens().remove(imagem);
        if (imagem.isPrincipal()) q.getImagens().get(0).setPrincipal(true);
        var resposta = QuadroResposta.de(quadros.saveAndFlush(q));
        armazenamento.apagar(imagem.getCaminho());
        return resposta;
    }

    @Transactional
    public QuadroResposta definirPrincipal(Authentication auth, Long id, Long imagemId) {
        var q = doVendedor(id, vendedorAprovado(auth));
        imagemDe(q, imagemId);
        q.getImagens().forEach(i -> i.setPrincipal(i.getId().equals(imagemId)));
        return QuadroResposta.de(quadros.saveAndFlush(q));
    }

    // ===================== PÚBLICO =====================

        @Transactional(readOnly = true)
    public PaginaResposta<QuadroResposta> listar(Long categoriaId, Long vendedorId, BigDecimal precoMin,
                                                 BigDecimal precoMax, String moeda, String texto,
                                                 String ordem, int pagina, int tamanho) {
        String busca = (texto == null || texto.isBlank()) ? null : texto.trim();
        String moedaFiltro = (moeda == null || moeda.isBlank()) ? null : moeda.trim().toUpperCase();

        Sort sort = switch (ordem == null ? "" : ordem) {
            case "preco_asc" -> Sort.by(Sort.Direction.ASC, "preco");
            case "preco_desc" -> Sort.by(Sort.Direction.DESC, "preco");
            default -> Sort.by(Sort.Direction.DESC, "criadoEm");
        };
        var pedido = PageRequest.of(Math.max(pagina, 0), Math.min(Math.max(tamanho, 1), 48),
                sort.and(Sort.by(Sort.Direction.DESC, "id")));

        var resultado = quadros.pesquisar(VISIVEIS, Vendedor.Estado.APROVADO,
                categoriaId, vendedorId, moedaFiltro, precoMin, precoMax, busca, pedido);
        return PaginaResposta.de(resultado.map(QuadroResposta::de));
    }

    @Transactional(readOnly = true)
    public VendedorPublicoResposta vendedorPublico(Long id) {
        return vendedores.findById(id)
                .filter(v -> v.getEstado() == Vendedor.Estado.APROVADO)
                .map(VendedorPublicoResposta::de)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Artista não encontrado"));
    }

    @Transactional(readOnly = true)
    public QuadroResposta detalhe(Long id) {
        return quadros.findById(id)
                .filter(q -> VISIVEIS.contains(q.getEstado()) && q.getVendedor().getEstado() == Vendedor.Estado.APROVADO)
                .map(QuadroResposta::de)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Quadro não encontrado"));
    }

    @Transactional(readOnly = true)
    public List<Categoria> categorias() {
        return categorias.findAll(Sort.by("nome"));
    }

    // ===================== AUXILIARES =====================

    private Vendedor vendedorDe(Authentication auth) {
        return vendedores.findByUtilizadorId(Long.parseLong(auth.getName()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Perfil de vendedor não encontrado"));
    }

    private Vendedor vendedorAprovado(Authentication auth) {
        var v = vendedorDe(auth);
        if (v.getEstado() == Vendedor.Estado.PENDENTE) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "A sua conta ainda aguarda aprovação");
        }
        if (v.getEstado() == Vendedor.Estado.SUSPENSO) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "A sua conta está bloqueada");
        }
        return v;
    }

    private Quadro doVendedor(Long id, Vendedor v) {
        var q = quadros.findById(id)
                .filter(x -> x.getVendedor().getId().equals(v.getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Quadro não encontrado"));
        if (q.getEstado() == Quadro.Estado.REMOVIDO) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Este anúncio foi removido pela administração");
        }
        return q;
    }

    private QuadroImagem imagemDe(Quadro q, Long imagemId) {
        return q.getImagens().stream()
                .filter(i -> i.getId().equals(imagemId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Imagem não encontrada"));
    }

    private List<MultipartFile> ficheirosValidos(List<MultipartFile> ficheiros) {
        if (ficheiros == null) return List.of();
        var fotos = ficheiros.stream().filter(f -> !f.isEmpty()).toList();
        fotos.forEach(armazenamento::validar);
        return fotos;
    }

    private void juntarImagem(Quadro q, MultipartFile ficheiro, int ordem, boolean principal) {
        var imagem = new QuadroImagem();
        imagem.setQuadro(q);
        imagem.setCaminho(armazenamento.guardar(ficheiro, "quadros/" + q.getVendedor().getId()));
        imagem.setOrdem(ordem);
        imagem.setPrincipal(principal);
        q.getImagens().add(imagem);
    }

    private void aplicar(Quadro q, QuadroRequest d) {
        q.setTitulo(d.titulo().trim());
        q.setDescricao(d.descricao());
        q.setHistoria(d.historia());
        q.setPreco(d.preco());
        q.setMoeda("MZN");
        q.setLarguraCm(d.larguraCm());
        q.setAlturaCm(d.alturaCm());
        q.setProfundidadeCm(d.profundidadeCm());
        q.setPesoKg(d.pesoKg());
        q.setMateriais(d.materiais());
        q.setTecnica(d.tecnica());
        q.setAnoCriacao(d.anoCriacao());
        q.setVideoUrl(d.videoUrl());
        q.setQuantidadeDisponivel(d.quantidadeDisponivel());
        q.setCategoria(d.categoriaId() == null ? null : categorias.findById(d.categoriaId())
                .orElseThrow(() -> pedidoInvalido("Categoria inválida")));
    }

    /** Publicado se há stock, esgotado se não há. Não mexe em OCULTO nem REMOVIDO. */
    private void acertarEstado(Quadro q) {
        if (q.getEstado() == Quadro.Estado.OCULTO || q.getEstado() == Quadro.Estado.REMOVIDO) return;
        q.setEstado(q.getQuantidadeDisponivel() == 0 ? Quadro.Estado.ESGOTADO : Quadro.Estado.PUBLICADO);
    }

    private ResponseStatusException pedidoInvalido(String mensagem) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, mensagem);
    }
        @Transactional(readOnly = true)
    public VendedorAdminResposta perfil(Authentication auth) {
        return VendedorAdminResposta.de(vendedorDe(auth));
    }
}