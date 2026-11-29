package br.com.servicosja.backend.controller;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import br.com.servicosja.backend.dto.ServicoResponse;
import br.com.servicosja.backend.service.CatalogoService;

@RestController
@RequestMapping("/catalogo/servicos")
public class CatalogoController {
    private final CatalogoService catalogo;

    public CatalogoController(CatalogoService catalogo) {
        this.catalogo = catalogo;
    }

    @GetMapping
    public List<ServicoResponse> listar() {
        return catalogo.listar();
    }
}
