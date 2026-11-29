package br.com.servicosja.backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.servicosja.backend.dto.CategoriaRequest;
import br.com.servicosja.backend.dto.CategoriaResponse;
import br.com.servicosja.backend.dto.ServicoRequest;
import br.com.servicosja.backend.dto.ServicoResponse;
import br.com.servicosja.backend.service.CatalogoService;
import jakarta.validation.Valid;

/** Gerenciamento do catálogo: somente ADMIN (regra definida no SecurityConfig para /admin/**). */
@RestController
@RequestMapping("/admin")
public class AdminCatalogoController {
	private final CatalogoService catalogoService;

    public AdminCatalogoController(CatalogoService catalogoService) {
        this.catalogoService = catalogoService;
    }

    // ----- categorias -----

    @PostMapping("/categorias")
    public ResponseEntity<CategoriaResponse> criarCategoria(@Valid @RequestBody CategoriaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(catalogoService.criarCategoria(request));
    }

    @PutMapping("/categorias/{id}")
    public CategoriaResponse atualizarCategoria(@PathVariable Long id, @Valid @RequestBody CategoriaRequest request) {
        return catalogoService.atualizarCategoria(id, request);
    }

    @DeleteMapping("/categorias/{id}")
    public ResponseEntity<Void> excluirCategoria(@PathVariable Long id) {
        catalogoService.excluirCategoria(id);
        return ResponseEntity.noContent().build();
    }

    // ----- serviços -----

    @PostMapping("/servicos")
    public ResponseEntity<ServicoResponse> criarServico(@Valid @RequestBody ServicoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(catalogoService.criarServico(request));
    }

    @PutMapping("/servicos/{id}")
    public ServicoResponse atualizarServico(@PathVariable Long id, @Valid @RequestBody ServicoRequest request) {
        return catalogoService.atualizarServico(id, request);
    }

    @DeleteMapping("/servicos/{id}")
    public ResponseEntity<Void> excluirServico(@PathVariable Long id) {
        catalogoService.excluirServico(id);
        return ResponseEntity.noContent().build();
    }
}