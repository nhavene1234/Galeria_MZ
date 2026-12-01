package galeria_mz.backend.modelo;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "pedido")
@Getter @Setter @NoArgsConstructor
public class Pedido {

    public enum Estado { AGUARDA_PAGAMENTO, PAGO, ENVIADO, ENTREGUE, CANCELADO }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "quadro_id")
    private Quadro quadro;

    @Column(nullable = false)
    private int quantidade = 1;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal precoUnitario;

    @Column(nullable = false, length = 3)
    private String moeda;

    @Column(length = 150)
    private String nomeCliente;

    @Column(length = 100)
    private String contactoCliente;

    @Column(length = 100)
    private String paisCliente;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Estado estado = Estado.AGUARDA_PAGAMENTO;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime criadoEm;

    @UpdateTimestamp
    private LocalDateTime atualizadoEm;
    
        @Column(length = 3)
    private String moedaCliente;

    @Column(precision = 20, scale = 8)
    private BigDecimal taxaCambio;

    @Column(precision = 10, scale = 6)
    private BigDecimal fatorComissao;

    @Column(precision = 10, scale = 6)
    private BigDecimal fatorCambio;

    @Column(precision = 14, scale = 2)
    private BigDecimal totalMzn;

    @Column(precision = 14, scale = 2)
    private BigDecimal totalCliente;
}