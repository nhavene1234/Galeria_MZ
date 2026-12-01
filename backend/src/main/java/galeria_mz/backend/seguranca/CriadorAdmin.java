package galeria_mz.backend.seguranca;

import galeria_mz.backend.modelo.Utilizador;
import galeria_mz.backend.repositorio.UtilizadorRepositorio;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CriadorAdmin implements CommandLineRunner {

    private final UtilizadorRepositorio utilizadores;
    private final PasswordEncoder encoder;

    @Value("${app.admin.email}")
    private String email;

    @Value("${app.admin.senha}")
    private String senha;

    @Override
    public void run(String... args) {
        if (utilizadores.existsByEmail(email)) return;
        var admin = new Utilizador();
        admin.setNome("Administrador");
        admin.setEmail(email);
        admin.setSenhaHash(encoder.encode(senha));
        admin.setPerfil(Utilizador.Perfil.ADMIN);
        utilizadores.save(admin);
    }
}