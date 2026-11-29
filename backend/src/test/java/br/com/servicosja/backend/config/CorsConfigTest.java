package br.com.servicosja.backend.config;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

public class CorsConfigTest {
	private CorsConfiguration configuracao(String origens) {
        UrlBasedCorsConfigurationSource fonte =
                (UrlBasedCorsConfigurationSource) new CorsConfig(origens).corsConfigurationSource();
        return fonte.getCorsConfigurations().get("/**");
    }

    @Test
    @DisplayName("Separa a lista de origens por vírgula e ignora espaços")
    void origens_deveSepararPorVirgula() {
        CorsConfiguration c = configuracao(" http://localhost:5500 , http://127.0.0.1:5500 ,");

        assertEquals(2, c.getAllowedOrigins().size());
        assertTrue(c.getAllowedOrigins().contains("http://localhost:5500"));
        assertTrue(c.getAllowedOrigins().contains("http://127.0.0.1:5500"));
    }

    @Test
    @DisplayName("Permite os métodos e cabeçalhos usados pelo painel")
    void deveLiberarMetodosECabecalhos() {
        CorsConfiguration c = configuracao("http://localhost:5500");

        assertTrue(c.getAllowedMethods().containsAll(java.util.List.of("GET", "POST", "PUT", "DELETE", "OPTIONS")));
        assertTrue(c.getAllowedHeaders().contains("Authorization"));
        assertTrue(c.getAllowedHeaders().contains("Content-Type"));
    }

    @Test
    @DisplayName("Não usa cookies (o token vai no cabeçalho)")
    void naoDevePermitirCredenciais() {
        assertFalse(Boolean.TRUE.equals(configuracao("http://localhost:5500").getAllowCredentials()));
    }
}
