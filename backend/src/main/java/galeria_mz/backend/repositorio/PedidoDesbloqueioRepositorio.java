package galeria_mz.backend.repositorio;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import galeria_mz.backend.modelo.PedidoDesbloqueio;

public interface PedidoDesbloqueioRepositorio extends JpaRepository<PedidoDesbloqueio, Long> {
    List<PedidoDesbloqueio> findByEstadoOrderByCriadoEmAsc(PedidoDesbloqueio.Estado estado);
    List<PedidoDesbloqueio> findByVendedorIdAndEstado(Long vendedorId, PedidoDesbloqueio.Estado estado);
}
