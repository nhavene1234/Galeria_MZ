package galeria_mz.backend.modelo;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "quadro_imagem")
@Getter @Setter @NoArgsConstructor
public class QuadroImagem {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "quadro_id")
    private Quadro quadro;

    @Column(nullable = false)
    private String caminho;

    @Column(nullable = false)
    private int ordem = 0;

    @Column(nullable = false)
    private boolean principal = false;
}