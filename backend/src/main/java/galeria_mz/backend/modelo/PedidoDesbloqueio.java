package galeria_mz.backend.modelo;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "pedido_desbloqueio")
@Getter @Setter @NoArgsConstructor
public class PedidoDesbloqueio {

    public enum Estado { PENDENTE, RESOLVIDO }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "vendedor_id")
    private Vendedor vendedor;

    @Column(nullable = false, length = 1000)
    private String mensagem;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Estado estado = Estado.PENDENTE;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime criadoEm;

    private LocalDateTime resolvidoEm;
}