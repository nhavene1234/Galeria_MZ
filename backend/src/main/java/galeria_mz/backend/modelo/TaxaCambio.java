package galeria_mz.backend.modelo;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "taxa_cambio")
@Getter @Setter @NoArgsConstructor
public class TaxaCambio {

    @Id
    @Column(length = 3)
    private String moeda;

    /** Quanto vale 1 MT nessa moeda. */
    @Column(nullable = false, precision = 20, scale = 8)
    private BigDecimal taxa;

    private LocalDateTime atualizadoEm;
}