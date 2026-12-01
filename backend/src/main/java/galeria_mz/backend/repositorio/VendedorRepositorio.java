package galeria_mz.backend.repositorio;

import galeria_mz.backend.modelo.Vendedor;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface VendedorRepositorio extends JpaRepository<Vendedor, Long> {
    Optional<Vendedor> findByUtilizadorId(Long utilizadorId);
    List<Vendedor> findByEstadoOrderByCriadoEmDesc(Vendedor.Estado estado);
}