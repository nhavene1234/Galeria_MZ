package galeria_mz.backend.repositorio;

import galeria_mz.backend.modelo.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PedidoRepositorio extends JpaRepository<Pedido, Long> {
    List<Pedido> findAllByOrderByCriadoEmDesc();
    List<Pedido> findByEstadoOrderByCriadoEmDesc(Pedido.Estado estado);
    List<Pedido> findByQuadroVendedorIdOrderByCriadoEmDesc(Long vendedorId);
}