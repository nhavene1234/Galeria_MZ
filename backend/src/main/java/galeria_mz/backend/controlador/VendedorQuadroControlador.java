package galeria_mz.backend.controlador;

import galeria_mz.backend.dto.EstadoRequest;
import galeria_mz.backend.dto.QuadroRequest;
import galeria_mz.backend.dto.QuadroResposta;
import galeria_mz.backend.servico.ServicoQuadro;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/vendedor/quadros")
@RequiredArgsConstructor
public class VendedorQuadroControlador {

    private final ServicoQuadro servico;

    @GetMapping
    public List<QuadroResposta> meus(Authentication auth) {
        return servico.meus(auth);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public QuadroResposta criar(Authentication auth,
                                @Valid @RequestPart("dados") QuadroRequest dados,
                                @RequestPart(value = "imagens", required = false) List<MultipartFile> imagens) {
        return servico.criar(auth, dados, imagens);
    }

    @PutMapping("/{id}")
    public QuadroResposta atualizar(Authentication auth, @PathVariable Long id,
                                    @Valid @RequestBody QuadroRequest dados) {
        return servico.atualizar(auth, id, dados);
    }

    @PatchMapping("/{id}/estado")
    public QuadroResposta mudarEstado(Authentication auth, @PathVariable Long id,
                                      @Valid @RequestBody EstadoRequest corpo) {
        return servico.mudarEstado(auth, id, corpo.estado());
    }

    @PostMapping(value = "/{id}/imagens", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public QuadroResposta adicionarImagens(Authentication auth, @PathVariable Long id,
                                           @RequestPart("imagens") List<MultipartFile> imagens) {
        return servico.adicionarImagens(auth, id, imagens);
    }

    @DeleteMapping("/{id}/imagens/{imagemId}")
    public QuadroResposta removerImagem(Authentication auth, @PathVariable Long id, @PathVariable Long imagemId) {
        return servico.removerImagem(auth, id, imagemId);
    }

    @PutMapping("/{id}/imagens/{imagemId}/principal")
    public QuadroResposta definirPrincipal(Authentication auth, @PathVariable Long id, @PathVariable Long imagemId) {
        return servico.definirPrincipal(auth, id, imagemId);
    }
}