package br.com.servicosja.backend.config;

import java.util.Arrays;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

/**
 * CORS: autoriza páginas web hospedadas em OUTRO endereço
 * a chamar a API pelo navegador. Sem isso, o navegador bloqueia a resposta mesmo que a API a envie.
 */
@Configuration
public class CorsConfig {
	 private final List<String> origensPermitidas;

	    public CorsConfig(@Value("${cors.allowed-origins:http://localhost:5500,http://127.0.0.1:5500}") String origens) {
	        this.origensPermitidas = Arrays.stream(origens.split(","))
	                .map(String::trim)
	                .filter(o -> !o.isEmpty())
	                .toList();
	    }

	    @Bean
	    public CorsConfigurationSource corsConfigurationSource() {
	        CorsConfiguration configuracao = new CorsConfiguration();
	        configuracao.setAllowedOrigins(origensPermitidas);
	        configuracao.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
	        configuracao.setAllowedHeaders(List.of("Authorization", "Content-Type", "Accept"));
	        configuracao.setAllowCredentials(false);   // o token vai no cabeçalho Authorization, não em cookie
	        configuracao.setMaxAge(3600L);              // o navegador pode guardar a autorização por 1 hora

	        UrlBasedCorsConfigurationSource fonte = new UrlBasedCorsConfigurationSource();
	        fonte.registerCorsConfiguration("/**", configuracao);
	        return fonte;
	    }
	}
