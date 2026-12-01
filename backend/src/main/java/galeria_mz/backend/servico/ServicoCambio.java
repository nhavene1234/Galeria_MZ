package galeria_mz.backend.servico;

import galeria_mz.backend.dto.CambioResposta;
import galeria_mz.backend.modelo.TaxaCambio;
import galeria_mz.backend.repositorio.TaxaCambioRepositorio;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.net.http.HttpClient;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class ServicoCambio {

    /** Moedas oferecidas aos clientes, além do metical. */
    public static final List<String> MOEDAS = List.of("USD", "EUR", "GBP", "ZAR", "BRL");
    private static final String URL_TAXAS = "https://open.er-api.com/v6/latest/MZN";

    private final TaxaCambioRepositorio taxas;

    @Value("${app.preco.comissao-percentagem:0}")
    private BigDecimal comissaoPercentagem;

    @Value("${app.preco.margem-cambio-percentagem:0}")
    private BigDecimal margemCambioPercentagem;

    public BigDecimal fatorComissao() {
        return fator(comissaoPercentagem);
    }

    public BigDecimal fatorCambio() {
        return fator(margemCambioPercentagem);
    }

    private BigDecimal fator(BigDecimal percentagem) {
        return BigDecimal.ONE.add(percentagem.divide(BigDecimal.valueOf(100), 6, RoundingMode.HALF_UP));
    }

    public CambioResposta obter() {
        Map<String, BigDecimal> mapa = new LinkedHashMap<>();
        LocalDateTime ultima = null;
        for (String moeda : MOEDAS) {
            var registo = taxas.findById(moeda);
            if (registo.isPresent()) {
                mapa.put(moeda, registo.get().getTaxa());
                var data = registo.get().getAtualizadoEm();
                if (data != null && (ultima == null || data.isAfter(ultima))) ultima = data;
            }
        }
        return new CambioResposta("MZN", ultima, fatorComissao(), fatorCambio(), mapa);
    }

    /** Quanto vale 1 MT na moeda indicada. */
    public BigDecimal taxa(String moeda) {
        if ("MZN".equals(moeda)) return BigDecimal.ONE;
        return taxas.findById(moeda)
                .filter(t -> MOEDAS.contains(moeda))
                .map(TaxaCambio::getTaxa)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "A moeda " + moeda + " não está disponível"));
    }

    @EventListener(ApplicationReadyEvent.class)
    public void aoArrancar() {
        var todas = taxas.findAll();
        boolean desatualizado = todas.size() < MOEDAS.size() || todas.stream()
                .anyMatch(t -> t.getAtualizadoEm() == null
                        || t.getAtualizadoEm().isBefore(LocalDateTime.now().minusHours(24)));
        if (desatualizado) atualizar();
    }

    @Scheduled(cron = "0 15 3 * * *", zone = "Africa/Maputo")
    public void atualizarDiariamente() {
        atualizar();
    }

    /** Vai buscar as taxas ao serviço externo. Se falhar, mantém as últimas taxas guardadas. */
    public boolean atualizar() {
        try {
            var fabrica = new JdkClientHttpRequestFactory(
                    HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build());
            fabrica.setReadTimeout(Duration.ofSeconds(10));

            Map<String, Object> resposta = RestClient.builder().requestFactory(fabrica).build()
                    .get().uri(URL_TAXAS).retrieve()
                    .body(new ParameterizedTypeReference<Map<String, Object>>() {});

            if (resposta == null || !"success".equals(resposta.get("result"))
                    || !(resposta.get("rates") instanceof Map<?, ?> recebidas)) {
                log.warn("Resposta inesperada do serviço de câmbio");
                return false;
            }

            int atualizadas = 0;
            for (String moeda : MOEDAS) {
                Object valor = recebidas.get(moeda);
                if (valor == null) continue;
                var registo = taxas.findById(moeda).orElseGet(TaxaCambio::new);
                registo.setMoeda(moeda);
                registo.setTaxa(new BigDecimal(valor.toString()));
                registo.setAtualizadoEm(LocalDateTime.now());
                taxas.save(registo);
                atualizadas++;
            }
            log.info("Taxas de câmbio atualizadas ({} moedas)", atualizadas);
            return atualizadas > 0;
        } catch (Exception e) {
            log.warn("Não foi possível atualizar as taxas de câmbio: {}", e.getMessage());
            return false;
        }
    }
}