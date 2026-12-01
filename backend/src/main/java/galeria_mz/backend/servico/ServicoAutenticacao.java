package galeria_mz.backend.servico;

import galeria_mz.backend.dto.LoginRequest;
import galeria_mz.backend.dto.RegistoRequest;
import galeria_mz.backend.dto.TokenResposta;
import galeria_mz.backend.modelo.Utilizador;
import galeria_mz.backend.modelo.Vendedor;
import galeria_mz.backend.repositorio.UtilizadorRepositorio;
import galeria_mz.backend.repositorio.VendedorRepositorio;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
@RequiredArgsConstructor
public class ServicoAutenticacao {

    private final UtilizadorRepositorio utilizadores;
    private final VendedorRepositorio vendedores;
    private final PasswordEncoder encoder;
    private final JwtEncoder jwtEncoder;

    @Value("${app.jwt.expiracao-horas}")
    private long horas;

    @Transactional
    public TokenResposta registar(RegistoRequest dados) {
        String email = dados.email().trim().toLowerCase();
        if (utilizadores.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Este email já está registado");
        }

        var utilizador = new Utilizador();
        utilizador.setNome(dados.nome().trim());
        utilizador.setEmail(email);
        utilizador.setSenhaHash(encoder.encode(dados.senha()));
        utilizador.setPerfil(Utilizador.Perfil.VENDEDOR);
        utilizadores.save(utilizador);

        var vendedor = new Vendedor();
        vendedor.setUtilizador(utilizador);
        vendedor.setTipo(dados.tipo());
        vendedor.setNomePublico(dados.nomePublico().trim());
        vendedor.setWhatsapp(dados.whatsapp().trim());
        vendedor.setCidade(dados.cidade());
        if (dados.pais() != null && !dados.pais().isBlank()) vendedor.setPais(dados.pais());
        vendedor.setBiografia(dados.biografia());
        vendedor.setTermosAceitesEm(java.time.LocalDateTime.now());
        vendedores.save(vendedor);

        return gerarToken(utilizador);
    }

        public TokenResposta login(LoginRequest dados) {
        var utilizador = utilizadores.findByEmail(dados.email().trim().toLowerCase())
                .filter(u -> encoder.matches(dados.senha(), u.getSenhaHash()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email ou senha incorretos"));

        if (!utilizador.isAtivo()) {
            String motivo = vendedores.findByUtilizadorId(utilizador.getId())
                    .map(Vendedor::getMotivoBloqueio)
                    .orElse(null);
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "A sua conta está bloqueada" + (motivo == null ? "." : ". Motivo: " + motivo));
        }
        return gerarToken(utilizador);
    }

    private TokenResposta gerarToken(Utilizador u) {
        Instant agora = Instant.now();
        var claims = JwtClaimsSet.builder()
                .issuer("galeria-mz")
                .issuedAt(agora)
                .expiresAt(agora.plus(horas, ChronoUnit.HOURS))
                .subject(u.getId().toString())
                .claim("perfil", u.getPerfil().name())
                .claim("nome", u.getNome())
                .build();
        var cabecalho = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = jwtEncoder.encode(JwtEncoderParameters.from(cabecalho, claims)).getTokenValue();
        return new TokenResposta(token, u.getPerfil().name(), u.getNome());
    }
}