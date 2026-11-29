package br.com.servicosja.backend.service;

import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import br.com.servicosja.backend.dto.ServicoResponse;
import br.com.servicosja.backend.repository.ServicoRepository;

@Service
public class CatalogoService {
    private final ServicoRepository servicos;

    public CatalogoService(ServicoRepository servicos) {
        this.servicos = servicos;
    }

    @Transactional(readOnly = true)
    public List<ServicoResponse> listar() {
        return servicos.findAll(Sort.by("nome")).stream()
                .map(s -> new ServicoResponse(s.getId(), s.getNome(), s.getDescricao(),
                        s.getCategoria().getId(), s.getCategoria().getNome()))
                .toList();
    }
}
