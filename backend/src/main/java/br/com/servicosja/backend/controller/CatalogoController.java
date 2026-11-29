package br.com.servicosja.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import br.com.servicosja.backend.dto.CategoriaResponse;
import br.com.servicosja.backend.dto.ServicoResponse;
import br.com.servicosja.backend.service.CatalogoService;

/** Consulta do catálogo: qualquer usuário logado (cliente, prestador ou admin). */
@RestController

public class CatalogoController {
	private final CatalogoService catalogoService;

    public CatalogoController(CatalogoService catalogoService) {
        this.catalogoService = catalogoService;
    }

    @GetMapping("/categorias")
    public List<CategoriaResponse> listarCategorias() {
        return catalogoService.listarCategorias();
    }

    @GetMapping("/servicos")
    public List<ServicoResponse> listarServicos(@RequestParam(required = false) Long categoriaId) {
        return catalogoService.listarServicos(categoriaId);
    }
}
