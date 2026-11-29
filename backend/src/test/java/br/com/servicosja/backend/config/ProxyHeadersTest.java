package br.com.servicosja.backend.config;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.filter.CorsFilter;
import org.springframework.web.filter.ForwardedHeaderFilter;
import br.com.servicosja.backend.controller.CatalogoController;
import br.com.servicosja.backend.service.CatalogoService;

class ProxyHeadersTest {
    @Test
    void origemHttpsDoTunelPermaneceMesmaOrigemAposProxy() throws Exception {
        var catalogo = mock(CatalogoService.class);
        when(catalogo.listarServicos(null)).thenReturn(List.of());
        var mvc = MockMvcBuilders.standaloneSetup(new CatalogoController(catalogo))
                .addFilters(new ForwardedHeaderFilter(),
                        new CorsFilter(new CorsConfig("http://localhost:5500").corsConfigurationSource()))
                .build();
        mvc.perform(get("/servicos")
                .header("Host", "backend:8080")
                .header("Origin", "https://demo.trycloudflare.com")
                .header("X-Forwarded-Host", "demo.trycloudflare.com")
                .header("X-Forwarded-Proto", "https"))
                .andExpect(status().isOk());
    }

    @Test
    void origemExternaNaoAutorizadaContinuaBloqueada() throws Exception {
        var mvc = MockMvcBuilders.standaloneSetup(new CatalogoController(mock(CatalogoService.class)))
                .addFilters(new ForwardedHeaderFilter(),
                        new CorsFilter(new CorsConfig("http://localhost:5500").corsConfigurationSource()))
                .build();
        mvc.perform(get("/servicos")
                .header("Origin", "https://outro.example.com")
                .header("X-Forwarded-Host", "demo.trycloudflare.com")
                .header("X-Forwarded-Proto", "https"))
                .andExpect(status().isForbidden());
    }
}
