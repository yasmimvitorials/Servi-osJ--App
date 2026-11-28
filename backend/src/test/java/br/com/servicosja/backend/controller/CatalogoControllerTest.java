package br.com.servicosja.backend.controller;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import br.com.servicosja.backend.dto.ServicoResponse;
import br.com.servicosja.backend.security.SecurityConfig;
import br.com.servicosja.backend.security.TokenService;
import br.com.servicosja.backend.security.UsuarioDetailsService;
import br.com.servicosja.backend.service.CatalogoService;

@WebMvcTest(CatalogoController.class)
@Import(SecurityConfig.class)
class CatalogoControllerTest {
    @Autowired private MockMvc mvc;
    @MockitoBean private CatalogoService catalogo;
    @MockitoBean private TokenService tokenService;
    @MockitoBean private UsuarioDetailsService usuarioDetailsService;

    @Test
    void exigeLogin() throws Exception {
        mvc.perform(get("/catalogo/servicos")).andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "CLIENTE")
    void retornaIdsDoCatalogoParaCriarPedido() throws Exception {
        when(catalogo.listar()).thenReturn(List.of(new ServicoResponse(7L, "Eletricista", "Instalações", 2L, "Elétrica")));
        mvc.perform(get("/catalogo/servicos")).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(7))
                .andExpect(jsonPath("$[0].categoriaNome").value("Elétrica"));
    }
}
