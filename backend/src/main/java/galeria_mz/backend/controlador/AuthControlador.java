package galeria_mz.backend.controlador;

import galeria_mz.backend.dto.LoginRequest;
import galeria_mz.backend.dto.PedidoDesbloqueioRequest;
import galeria_mz.backend.dto.RegistoRequest;
import galeria_mz.backend.dto.TokenResposta;
import galeria_mz.backend.servico.ServicoAutenticacao;
import galeria_mz.backend.servico.ServicoDesbloqueio;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AuthControlador {

    private final ServicoAutenticacao servico;
    private final ServicoDesbloqueio desbloqueio;

    @PostMapping("/auth/registar")
    @ResponseStatus(HttpStatus.CREATED)
    public TokenResposta registar(@Valid @RequestBody RegistoRequest dados) {
        return servico.registar(dados);
    }

    @PostMapping("/auth/login")
    public TokenResposta login(@Valid @RequestBody LoginRequest dados) {
        return servico.login(dados);
    }

    @PostMapping("/auth/pedir-desbloqueio")
    @ResponseStatus(HttpStatus.CREATED)
    public void pedirDesbloqueio(@Valid @RequestBody PedidoDesbloqueioRequest dados) {
        desbloqueio.pedir(dados);
    }

    // Rota de teste: só funciona com token válido
    @GetMapping("/eu")
    public Map<String, Object> eu(Authentication autenticacao) {
        return Map.of("id", autenticacao.getName(), "perfis", autenticacao.getAuthorities().toString());
    }
}