package galeria_mz.backend.dto;

import galeria_mz.backend.modelo.Vendedor;

public record VendedorPublicoResposta(Long id, String nomePublico, String tipo,
                                      String biografia, String cidade, String pais) {

    public static VendedorPublicoResposta de(Vendedor v) {
        return new VendedorPublicoResposta(v.getId(), v.getNomePublico(), v.getTipo().name(),
                v.getBiografia(), v.getCidade(), v.getPais());
    }
}