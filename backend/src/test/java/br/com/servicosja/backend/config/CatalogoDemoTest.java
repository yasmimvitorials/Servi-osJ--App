package br.com.servicosja.backend.config;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import br.com.servicosja.backend.model.Categoria;
import br.com.servicosja.backend.model.Servico;
import br.com.servicosja.backend.repository.CatalogoRepository;
import br.com.servicosja.backend.repository.ServicoRepository;

class CatalogoDemoTest {
    @Test
    void naoDuplicaNemSubstituiCatalogoExistenteAoReiniciar() {
        var categorias = mock(CatalogoRepository.class);
        var servicos = mock(ServicoRepository.class);
        var categoria = new Categoria();
        categoria.setId(10L);
        when(categorias.findByNomeIgnoreCase(anyString())).thenReturn(Optional.of(categoria));
        when(servicos.existsByNomeIgnoreCaseAndCategoriaId(anyString(), eq(10L))).thenReturn(true);
        var demo = new CatalogoDemo(categorias, servicos);
        demo.run(null);
        demo.run(null);
        verify(categorias, never()).save(any(Categoria.class));
        verify(servicos, never()).save(any(Servico.class));
    }
}
