package galeria_mz.backend.modelo;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "quadro")
@Getter @Setter @NoArgsConstructor
public class Quadro {

    public enum Estado { RASCUNHO, PENDENTE, PUBLICADO, ESGOTADO, OCULTO, REMOVIDO }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "vendedor_id")
    private Vendedor vendedor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "categoria_id")
    private Categoria categoria;

    @Column(nullable = false, length = 160)
    private String titulo;

    @Column(columnDefinition = "TEXT")
    private String descricao;

    @Column(columnDefinition = "TEXT")
    private String historia;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal preco;

    @Column(nullable = false, columnDefinition = "CHAR(3)")
    private String moeda = "MZN";

    @Column(precision = 7, scale = 2)
    private BigDecimal larguraCm;

    @Column(precision = 7, scale = 2)
    private BigDecimal alturaCm;

    @Column(precision = 7, scale = 2)
    private BigDecimal profundidadeCm;

    @Column(precision = 7, scale = 2)
    private BigDecimal pesoKg;

    private String materiais;

    @Column(length = 120)
    private String tecnica;

    private Short anoCriacao;

    @Column(length = 300)
    private String videoUrl;

    @Column(nullable = false)
    private int quantidadeDisponivel = 1;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Estado estado = Estado.PUBLICADO;

    @Column(length = 300)
    private String motivoRemocao;

    @OneToMany(mappedBy = "quadro", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("ordem ASC")
    private List<QuadroImagem> imagens = new ArrayList<>();

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime criadoEm;

    @UpdateTimestamp
    private LocalDateTime atualizadoEm;
}