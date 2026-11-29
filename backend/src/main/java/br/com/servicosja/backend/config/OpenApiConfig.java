package br.com.servicosja.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;

@Configuration
public class OpenApiConfig {
	 private static final String ESQUEMA_JWT = "bearerAuth";

	    @Bean
	    public OpenAPI openAPI() {
	        return new OpenAPI()
	                .info(new Info()
	                        .title("ServiçoJá API")
	                        .description("API do aplicativo de contratação de serviços")
	                        .version("0.0.1"))
	                .addSecurityItem(new SecurityRequirement().addList(ESQUEMA_JWT))
	                .components(new Components().addSecuritySchemes(ESQUEMA_JWT,
	                        new SecurityScheme()
	                                .name(ESQUEMA_JWT)
	                                .type(SecurityScheme.Type.HTTP)
	                                .scheme("bearer")
	                                .bearerFormat("JWT")));
	    }
	}