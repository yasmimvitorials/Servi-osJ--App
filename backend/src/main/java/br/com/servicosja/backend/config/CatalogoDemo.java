package br.com.servicosja.backend.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import br.com.servicosja.backend.model.Categoria;
import br.com.servicosja.backend.model.Servico;
import br.com.servicosja.backend.repository.CatalogoRepository;
import br.com.servicosja.backend.repository.ServicoRepository;

/** Catálogo inicial opcional. Não cria contas nem substitui registros existentes. */
@Component
@ConditionalOnProperty(name = "catalogo.demo.enabled", havingValue = "true")
public class CatalogoDemo implements ApplicationRunner {
    private final CatalogoRepository categorias;
    private final ServicoRepository servicos;

    public CatalogoDemo(CatalogoRepository categorias, ServicoRepository servicos) {
        this.categorias = categorias;
        this.servicos = servicos;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        for (String nome : new String[] { "Chaveiro", "Eletricista", "Encanador", "Faxineiro(a)",
                "Jardineiro", "Marceneiro", "Montador de móveis", "Mudança", "Pedreiro", "Pintor" }) {
            Categoria categoria = categorias.findByNomeIgnoreCase(nome).orElseGet(() -> {
                Categoria nova = new Categoria();
                nova.setNome(nome);
                return categorias.save(nova);
            });
            if (!servicos.existsByNomeIgnoreCaseAndCategoriaId(nome, categoria.getId())) {
                Servico servico = new Servico();
                servico.setNome(nome);
                servico.setDescricao("Atendimento de " + nome);
                servico.setCategoria(categoria);
                servicos.save(servico);
            }
        }
    }
}
