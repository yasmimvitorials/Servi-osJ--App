package br.com.servicosja.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Sort;
import br.com.servicosja.backend.model.Categoria;
import br.com.servicosja.backend.model.Servico;
import br.com.servicosja.backend.repository.ServicoRepository;

class CatalogoServiceTest {
    @Test
    void listaIdsPersistidosENomeDaCategoriaSemExporEntidades() {
        var repository = mock(ServicoRepository.class);
        var categoria = new Categoria();
        categoria.setId(20L);
        categoria.setNome("Reparos");
        var servico = new Servico();
        servico.setId(42L);
        servico.setNome("Eletricista");
        servico.setCategoria(categoria);
        when(repository.findAll(Sort.by("nome"))).thenReturn(List.of(servico));

        var response = new CatalogoService(repository).listar().get(0);
        assertEquals(42L, response.id());
        assertEquals(20L, response.categoriaId());
        assertEquals("Reparos", response.categoriaNome());
    }
}
