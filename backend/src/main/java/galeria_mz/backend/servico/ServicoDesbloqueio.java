package galeria_mz.backend.servico;

import galeria_mz.backend.dto.PedidoDesbloqueioRequest;
import galeria_mz.backend.modelo.PedidoDesbloqueio;
import galeria_mz.backend.modelo.Vendedor;
import galeria_mz.backend.repositorio.PedidoDesbloqueioRepositorio;
import galeria_mz.backend.repositorio.UtilizadorRepositorio;
import galeria_mz.backend.repositorio.VendedorRepositorio;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class ServicoDesbloqueio {

    private final UtilizadorRepositorio utilizadores;
    private final VendedorRepositorio vendedores;
    private final PedidoDesbloqueioRepositorio pedidos;
    private final PasswordEncoder encoder;

    @Transactional
    public void pedir(PedidoDesbloqueioRequest dados) {
        var utilizador = utilizadores.findByEmail(dados.email().trim().toLowerCase())
                .filter(u -> encoder.matches(dados.senha(), u.getSenhaHash()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email ou senha incorretos"));

        var vendedor = vendedores.findByUtilizadorId(utilizador.getId())
                .filter(v -> v.getEstado() == Vendedor.Estado.SUSPENSO)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "A sua conta não está bloqueada"));

        if (!pedidos.findByVendedorIdAndEstado(vendedor.getId(), PedidoDesbloqueio.Estado.PENDENTE).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Já enviou um pedido. Aguarde a resposta da administração.");
        }

        var pedido = new PedidoDesbloqueio();
        pedido.setVendedor(vendedor);
        pedido.setMensagem(dados.mensagem().trim());
        pedidos.save(pedido);
    }
}