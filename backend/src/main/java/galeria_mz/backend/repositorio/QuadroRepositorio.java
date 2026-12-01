package galeria_mz.backend.repositorio;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import galeria_mz.backend.modelo.Quadro;
import galeria_mz.backend.modelo.Vendedor;


public interface QuadroRepositorio extends JpaRepository<Quadro, Long> {

    List<Quadro> findByVendedorIdOrderByCriadoEmDesc(Long vendedorId);
        List<Quadro> findByEstadoOrderByCriadoEmDesc(Quadro.Estado estado);

        @Query("""
            select q from Quadro q
            where q.estado in :estados
              and q.vendedor.estado = :estadoVendedor
              and (:categoriaId is null or q.categoria.id = :categoriaId)
              and (:vendedorId is null or q.vendedor.id = :vendedorId)
              and (:moeda is null or q.moeda = :moeda)
              and (:precoMin is null or q.preco >= :precoMin)
              and (:precoMax is null or q.preco <= :precoMax)
              and (:texto is null or lower(q.titulo) like lower(concat('%', :texto, '%')))
            """)
    Page<Quadro> pesquisar(@Param("estados") List<Quadro.Estado> estados,
                           @Param("estadoVendedor") Vendedor.Estado estadoVendedor,
                           @Param("categoriaId") Long categoriaId,
                           @Param("vendedorId") Long vendedorId,
                           @Param("moeda") String moeda,
                           @Param("precoMin") BigDecimal precoMin,
                           @Param("precoMax") BigDecimal precoMax,
                           @Param("texto") String texto,
                           Pageable pageable);
        @Modifying(flushAutomatically = true)
    @Query("update Quadro q set q.quantidadeDisponivel = q.quantidadeDisponivel - :qtd " +
           "where q.id = :id and q.quantidadeDisponivel >= :qtd")
    int descontarStock(@Param("id") Long id, @Param("qtd") int qtd);

    @Modifying(flushAutomatically = true)
    @Query("update Quadro q set q.quantidadeDisponivel = q.quantidadeDisponivel + :qtd where q.id = :id")
    int devolverStock(@Param("id") Long id, @Param("qtd") int qtd);

    @Modifying(flushAutomatically = true)
    @Query("update Quadro q set q.estado = :novo " +
           "where q.id = :id and q.estado = :atual and q.quantidadeDisponivel = 0")
    int esgotarSeSemStock(@Param("id") Long id, @Param("atual") Quadro.Estado atual, @Param("novo") Quadro.Estado novo);

    @Modifying(flushAutomatically = true)
    @Query("update Quadro q set q.estado = :novo " +
           "where q.id = :id and q.estado = :atual and q.quantidadeDisponivel > 0")
    int republicarSeHaStock(@Param("id") Long id, @Param("atual") Quadro.Estado atual, @Param("novo") Quadro.Estado novo);                       
      
}