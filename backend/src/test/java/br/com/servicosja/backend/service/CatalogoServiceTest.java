package br.com.servicosja.backend.service;


import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;

import br.com.servicosja.backend.dto.CategoriaRequest;
import br.com.servicosja.backend.dto.CategoriaResponse;
import br.com.servicosja.backend.dto.ServicoRequest;
import br.com.servicosja.backend.dto.ServicoResponse;
import br.com.servicosja.backend.exception.RecursoNaoEncontradoException;
import br.com.servicosja.backend.exception.RegraNegocioException;
import br.com.servicosja.backend.model.Categoria;
import br.com.servicosja.backend.model.Servico;
import br.com.servicosja.backend.repository.CategoriaRepository;
import br.com.servicosja.backend.repository.ServicoRepository;

@ExtendWith(MockitoExtension.class)
public class CatalogoServiceTest {
	 @Mock
	    private CategoriaRepository categoriaRepository;

	    @Mock
	    private ServicoRepository servicoRepository;

	    @InjectMocks
	    private CatalogoService catalogoService;

	    private Categoria categoria(Long id, String nome) {
	        Categoria c = new Categoria();
	        c.setId(id);
	        c.setNome(nome);
	        return c;
	    }

	    private Servico servico(Long id, String nome, Categoria categoria) {
	        Servico s = new Servico();
	        s.setId(id);
	        s.setNome(nome);
	        s.setDescricao("descricao");
	        s.setCategoria(categoria);
	        return s;
	    }

	    // ---------- categorias ----------

	    @Test
	    @DisplayName("Cria categoria removendo espaços do nome")
	    void criarCategoria_deveSalvar() {
	        when(categoriaRepository.existsByNomeIgnoreCase("Pintura")).thenReturn(false);
	        when(categoriaRepository.save(any(Categoria.class))).thenAnswer(inv -> {
	            Categoria c = inv.getArgument(0);
	            c.setId(1L);
	            return c;
	        });

	        CategoriaResponse resposta = catalogoService.criarCategoria(new CategoriaRequest("  Pintura  "));

	        assertEquals(1L, resposta.id());
	        assertEquals("Pintura", resposta.nome());
	    }

	    @Test
	    @DisplayName("Não cria categoria com nome repetido")
	    void criarCategoria_nomeRepetido_deveLancarExcecao() {
	        when(categoriaRepository.existsByNomeIgnoreCase("Pintura")).thenReturn(true);

	        assertThrows(RegraNegocioException.class,
	                () -> catalogoService.criarCategoria(new CategoriaRequest("Pintura")));
	        verify(categoriaRepository, never()).save(any());
	    }

	    @Test
	    @DisplayName("Atualizar categoria inexistente lança 'não encontrado'")
	    void atualizarCategoria_inexistente_deveLancarExcecao() {
	        when(categoriaRepository.findById(99L)).thenReturn(Optional.empty());

	        assertThrows(RecursoNaoEncontradoException.class,
	                () -> catalogoService.atualizarCategoria(99L, new CategoriaRequest("Elétrica")));
	    }

	    @Test
	    @DisplayName("Atualizar categoria mantendo o mesmo nome (só mudando maiúsculas) é permitido")
	    void atualizarCategoria_mesmoNome_devePermitir() {
	        when(categoriaRepository.findById(1L)).thenReturn(Optional.of(categoria(1L, "Pintura")));
	        when(categoriaRepository.save(any(Categoria.class))).thenAnswer(inv -> inv.getArgument(0));

	        CategoriaResponse resposta = catalogoService.atualizarCategoria(1L, new CategoriaRequest("PINTURA"));

	        assertEquals("PINTURA", resposta.nome());
	    }

	    @Test
	    @DisplayName("Atualizar categoria para um nome que já existe em outra é recusado")
	    void atualizarCategoria_nomeDeOutra_deveLancarExcecao() {
	        when(categoriaRepository.findById(1L)).thenReturn(Optional.of(categoria(1L, "Pintura")));
	        when(categoriaRepository.existsByNomeIgnoreCase("Elétrica")).thenReturn(true);

	        assertThrows(RegraNegocioException.class,
	                () -> catalogoService.atualizarCategoria(1L, new CategoriaRequest("Elétrica")));
	        verify(categoriaRepository, never()).save(any());
	    }

	    @Test
	    @DisplayName("Não exclui categoria que possui serviços")
	    void excluirCategoria_comServicos_deveLancarExcecao() {
	        Categoria c = categoria(1L, "Pintura");
	        when(categoriaRepository.findById(1L)).thenReturn(Optional.of(c));
	        when(servicoRepository.existsByCategoriaId(1L)).thenReturn(true);

	        assertThrows(RegraNegocioException.class, () -> catalogoService.excluirCategoria(1L));
	        verify(categoriaRepository, never()).delete(any());
	    }

	    @Test
	    @DisplayName("Exclui categoria sem serviços")
	    void excluirCategoria_semServicos_deveExcluir() {
	        Categoria c = categoria(1L, "Pintura");
	        when(categoriaRepository.findById(1L)).thenReturn(Optional.of(c));
	        when(servicoRepository.existsByCategoriaId(1L)).thenReturn(false);

	        catalogoService.excluirCategoria(1L);

	        verify(categoriaRepository).delete(c);
	    }

	    // ---------- serviços ----------

	    @Test
	    @DisplayName("Cria serviço dentro de uma categoria existente")
	    void criarServico_deveSalvar() {
	        Categoria pintura = categoria(1L, "Pintura");
	        when(categoriaRepository.findById(1L)).thenReturn(Optional.of(pintura));
	        when(servicoRepository.existsByNomeIgnoreCaseAndCategoriaId("Pintura de parede", 1L)).thenReturn(false);
	        when(servicoRepository.save(any(Servico.class))).thenAnswer(inv -> {
	            Servico s = inv.getArgument(0);
	            s.setId(10L);
	            return s;
	        });

	        ServicoResponse resposta = catalogoService
	                .criarServico(new ServicoRequest("Pintura de parede", "Interna ou externa", 1L));

	        assertEquals(10L, resposta.id());
	        assertEquals(1L, resposta.categoriaId());
	        assertEquals("Pintura", resposta.categoriaNome());
	    }

	    @Test
	    @DisplayName("Não cria serviço em categoria inexistente")
	    void criarServico_categoriaInexistente_deveLancarExcecao() {
	        when(categoriaRepository.findById(5L)).thenReturn(Optional.empty());

	        assertThrows(RecursoNaoEncontradoException.class,
	                () -> catalogoService.criarServico(new ServicoRequest("Qualquer", null, 5L)));
	        verify(servicoRepository, never()).save(any());
	    }

	    @Test
	    @DisplayName("Não cria serviço com nome repetido na mesma categoria")
	    void criarServico_nomeRepetido_deveLancarExcecao() {
	        when(categoriaRepository.findById(1L)).thenReturn(Optional.of(categoria(1L, "Pintura")));
	        when(servicoRepository.existsByNomeIgnoreCaseAndCategoriaId("Pintura de parede", 1L)).thenReturn(true);

	        assertThrows(RegraNegocioException.class,
	                () -> catalogoService.criarServico(new ServicoRequest("Pintura de parede", null, 1L)));
	        verify(servicoRepository, never()).save(any());
	    }

	    @Test
	    @DisplayName("Lista todos os serviços quando não há filtro de categoria")
	    void listarServicos_semFiltro_deveListarTodos() {
	        Categoria c = categoria(1L, "Pintura");
	        when(servicoRepository.findAll(any(Sort.class))).thenReturn(List.of(servico(10L, "Pintura de parede", c)));

	        List<ServicoResponse> resposta = catalogoService.listarServicos(null);

	        assertEquals(1, resposta.size());
	        assertEquals("Pintura de parede", resposta.get(0).nome());
	        verify(servicoRepository, never()).findByCategoriaIdOrderByNomeAsc(any());
	    }

	    @Test
	    @DisplayName("Filtra os serviços pela categoria informada")
	    void listarServicos_comFiltro_deveFiltrarPorCategoria() {
	        Categoria c = categoria(1L, "Pintura");
	        when(servicoRepository.findByCategoriaIdOrderByNomeAsc(1L))
	                .thenReturn(List.of(servico(10L, "Pintura de parede", c)));

	        List<ServicoResponse> resposta = catalogoService.listarServicos(1L);

	        assertEquals(1, resposta.size());
	        assertEquals(1L, resposta.get(0).categoriaId());
	    }

	    @Test
	    @DisplayName("Exclui serviço existente e força a validação no banco")
	    void excluirServico_deveExcluirEFazerFlush() {
	        Servico s = servico(10L, "Pintura de parede", categoria(1L, "Pintura"));
	        when(servicoRepository.findById(10L)).thenReturn(Optional.of(s));

	        catalogoService.excluirServico(10L);

	        verify(servicoRepository).delete(s);
	        verify(servicoRepository).flush();
	    }

	    @Test
	    @DisplayName("Excluir serviço inexistente lança 'não encontrado'")
	    void excluirServico_inexistente_deveLancarExcecao() {
	        when(servicoRepository.findById(99L)).thenReturn(Optional.empty());

	        assertThrows(RecursoNaoEncontradoException.class, () -> catalogoService.excluirServico(99L));
	    }
	}

