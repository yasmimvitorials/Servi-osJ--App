package br.com.servicosja.backend.dto;

public record ServicoResponse(Long id, String nome, String descricao, Long categoriaId, String categoriaNome) {
}
