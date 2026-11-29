package br.com.servicosja.backend.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.fasterxml.jackson.databind.ObjectMapper;

import br.com.servicosja.backend.dto.CategoriaRequest;
import br.com.servicosja.backend.dto.CategoriaResponse;
import br.com.servicosja.backend.security.SecurityConfig;
import br.com.servicosja.backend.security.TokenService;
import br.com.servicosja.backend.security.UsuarioDetailsService;
import br.com.servicosja.backend.service.CatalogoService;

@WebMvcTest(AdminCatalogoController.class)
@Import(SecurityConfig.class)
public class AdminCatalogoControllerTest {
	@Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private CatalogoService catalogoService;

    // Dependências do SecurityConfig
    @MockitoBean
    private TokenService tokenService;

    @MockitoBean
    private UsuarioDetailsService usuarioDetailsService;

    private String json(String nome) throws Exception {
        return objectMapper.writeValueAsString(new CategoriaRequest(nome));
    }

    @Test
    @DisplayName("Sem login, criar categoria retorna 401")
    void criarCategoria_semLogin_deveRetornar401() throws Exception {
        mockMvc.perform(post("/admin/categorias")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("Pintura")))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "CLIENTE")
    @DisplayName("Cliente logado não pode criar categoria (403)")
    void criarCategoria_comoCliente_deveRetornar403() throws Exception {
        mockMvc.perform(post("/admin/categorias")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("Pintura")))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Admin cria categoria e recebe 201")
    void criarCategoria_comoAdmin_deveRetornar201() throws Exception {
        when(catalogoService.criarCategoria(any(CategoriaRequest.class)))
                .thenReturn(new CategoriaResponse(1L, "Pintura"));

        mockMvc.perform(post("/admin/categorias")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("Pintura")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.nome").value("Pintura"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Admin enviando nome em branco recebe 400")
    void criarCategoria_nomeEmBranco_deveRetornar400() throws Exception {
        mockMvc.perform(post("/admin/categorias")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").value("Dados inválidos."));
    }
}
