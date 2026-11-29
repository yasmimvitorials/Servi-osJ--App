package br.com.servicosja.backend.service;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

/** Catálogo de categorias e serviços (o administrador cria; clientes e prestadores consultam). */
@Service
public class CatalogoService {
	private final CategoriaRepository categoriaRepository;
    private final ServicoRepository servicoRepository;

    public CatalogoService(CategoriaRepository categoriaRepository, ServicoRepository servicoRepository) {
        this.categoriaRepository = categoriaRepository;
        this.servicoRepository = servicoRepository;
    }

    // ---------------- Categorias ----------------

    @Transactional(readOnly = true)
    public List<CategoriaResponse> listarCategorias() {
        return categoriaRepository.findAll(Sort.by("nome")).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public CategoriaResponse criarCategoria(CategoriaRequest request) {
        String nome = request.nome().trim();
        if (categoriaRepository.existsByNomeIgnoreCase(nome)) {
            throw new RegraNegocioException("Já existe uma categoria com esse nome.");
        }
        Categoria categoria = new Categoria();
        categoria.setNome(nome);
        return toResponse(categoriaRepository.save(categoria));
    }

    @Transactional
    public CategoriaResponse atualizarCategoria(Long id, CategoriaRequest request) {
        Categoria categoria = buscarCategoria(id);
        String nome = request.nome().trim();
        if (!categoria.getNome().equalsIgnoreCase(nome) && categoriaRepository.existsByNomeIgnoreCase(nome)) {
            throw new RegraNegocioException("Já existe uma categoria com esse nome.");
        }
        categoria.setNome(nome);
        return toResponse(categoriaRepository.save(categoria));
    }

    @Transactional
    public void excluirCategoria(Long id) {
        Categoria categoria = buscarCategoria(id);
        if (servicoRepository.existsByCategoriaId(id)) {
            throw new RegraNegocioException("Não é possível excluir uma categoria que possui serviços.");
        }
        categoriaRepository.delete(categoria);
    }

    // ---------------- Serviços ----------------

    /** Lista todos os serviços ou, se categoriaId for informado, só os daquela categoria. */
    @Transactional(readOnly = true)
    public List<ServicoResponse> listarServicos(Long categoriaId) {
        List<Servico> servicos = (categoriaId == null)
                ? servicoRepository.findAll(Sort.by("nome"))
                : servicoRepository.findByCategoriaIdOrderByNomeAsc(categoriaId);
        return servicos.stream().map(this::toResponse).toList();
    }

    @Transactional
    public ServicoResponse criarServico(ServicoRequest request) {
        Categoria categoria = buscarCategoria(request.categoriaId());
        String nome = request.nome().trim();
        if (servicoRepository.existsByNomeIgnoreCaseAndCategoriaId(nome, categoria.getId())) {
            throw new RegraNegocioException("Já existe um serviço com esse nome nesta categoria.");
        }
        Servico servico = new Servico();
        servico.setNome(nome);
        servico.setDescricao(request.descricao());
        servico.setCategoria(categoria);
        return toResponse(servicoRepository.save(servico));
    }

    @Transactional
    public ServicoResponse atualizarServico(Long id, ServicoRequest request) {
        Servico servico = buscarServico(id);
        Categoria categoria = buscarCategoria(request.categoriaId());
        String nome = request.nome().trim();

        boolean mudouNomeOuCategoria = !servico.getNome().equalsIgnoreCase(nome)
                || !servico.getCategoria().getId().equals(categoria.getId());
        if (mudouNomeOuCategoria
                && servicoRepository.existsByNomeIgnoreCaseAndCategoriaId(nome, categoria.getId())) {
            throw new RegraNegocioException("Já existe um serviço com esse nome nesta categoria.");
        }
        servico.setNome(nome);
        servico.setDescricao(request.descricao());
        servico.setCategoria(categoria);
        return toResponse(servicoRepository.save(servico));
    }

    @Transactional
    public void excluirServico(Long id) {
        Servico servico = buscarServico(id);
        servicoRepository.delete(servico);
        // flush força o banco a validar agora (se o serviço estiver em uso, o erro sai aqui e vira HTTP 409)
        servicoRepository.flush();
    }

    // ---------------- Auxiliares ----------------

    private Categoria buscarCategoria(Long id) {
        return categoriaRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Categoria não encontrada."));
    }

    private Servico buscarServico(Long id) {
        return servicoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Serviço não encontrado."));
    }

    private CategoriaResponse toResponse(Categoria categoria) {
        return new CategoriaResponse(categoria.getId(), categoria.getNome());
    }

    private ServicoResponse toResponse(Servico servico) {
        Categoria categoria = servico.getCategoria();
        return new ServicoResponse(servico.getId(), servico.getNome(), servico.getDescricao(),
                categoria.getId(), categoria.getNome());
    }
}