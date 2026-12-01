package galeria_mz.backend.servico;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

@Service
public class ServicoArmazenamento {

    private final Path raiz;

    public ServicoArmazenamento(@Value("${app.uploads.pasta}") String pasta) throws IOException {
        this.raiz = Path.of(pasta).toAbsolutePath().normalize();
        Files.createDirectories(raiz);
    }

        private String extensao(MultipartFile ficheiro) {
        byte[] c = new byte[12];
        int lidos;
        try (var entrada = ficheiro.getInputStream()) {
            lidos = entrada.readNBytes(c, 0, c.length);
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Não foi possível ler a imagem");
        }

        if (lidos >= 3 && (c[0] & 0xFF) == 0xFF && (c[1] & 0xFF) == 0xD8 && (c[2] & 0xFF) == 0xFF) {
            return ".jpg";
        }
        if (lidos >= 8 && (c[0] & 0xFF) == 0x89 && c[1] == 'P' && c[2] == 'N' && c[3] == 'G') {
            return ".png";
        }
        if (lidos >= 12 && c[0] == 'R' && c[1] == 'I' && c[2] == 'F' && c[3] == 'F'
                && c[8] == 'W' && c[9] == 'E' && c[10] == 'B' && c[11] == 'P') {
            return ".webp";
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "O ficheiro \"" + ficheiro.getOriginalFilename() + "\" não é uma imagem JPG, PNG ou WEBP válida");
    }

    public void validar(MultipartFile ficheiro) {
        extensao(ficheiro);
    }

    public String guardar(MultipartFile ficheiro, String subpasta) {
        String ext = extensao(ficheiro);
        try {
            Path pasta = raiz.resolve(subpasta).normalize();
            Files.createDirectories(pasta);
            String nome = UUID.randomUUID() + ext;
            try (var entrada = ficheiro.getInputStream()) {
                Files.copy(entrada, pasta.resolve(nome));
            }
            return "/uploads/" + subpasta + "/" + nome;
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Não foi possível guardar a imagem");
        }
    }

    public void apagar(String caminho) {
        try {
            Path ficheiro = raiz.resolve(caminho.replaceFirst("^/uploads/", "")).normalize();
            if (ficheiro.startsWith(raiz)) Files.deleteIfExists(ficheiro);
        } catch (IOException ignorado) {
            // ficheiro órfão não impede a operação
        }
    }
}