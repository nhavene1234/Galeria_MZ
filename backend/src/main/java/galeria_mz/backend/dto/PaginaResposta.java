package galeria_mz.backend.dto;

import org.springframework.data.domain.Page;
import java.util.List;

public record PaginaResposta<T>(List<T> itens, int pagina, int tamanho, long total, int totalPaginas) {

    public static <T> PaginaResposta<T> de(Page<T> p) {
        return new PaginaResposta<>(p.getContent(), p.getNumber(), p.getSize(),
                p.getTotalElements(), p.getTotalPages());
    }
}