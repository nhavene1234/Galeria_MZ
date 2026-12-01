package galeria_mz.backend.modelo;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "vendedor")
@Getter @Setter @NoArgsConstructor
public class Vendedor {

    public enum Tipo { ARTISTA, EMPRESA }
    public enum Estado { PENDENTE, APROVADO, SUSPENSO }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "utilizador_id", nullable = false, unique = true)
    private Utilizador utilizador;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Tipo tipo;

    @Column(nullable = false, length = 150)
    private String nomePublico;

    @Column(columnDefinition = "TEXT")
    private String biografia;

    @Column(length = 100)
    private String cidade;

    @Column(nullable = false, length = 100)
    private String pais = "Moçambique";

    @Column(nullable = false, length = 30)
    private String whatsapp;

    private String fotoCaminho;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Estado estado = Estado.PENDENTE;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime criadoEm;
    private LocalDateTime termosAceitesEm;
    
        @Column(length = 300)
    private String motivoBloqueio;
}