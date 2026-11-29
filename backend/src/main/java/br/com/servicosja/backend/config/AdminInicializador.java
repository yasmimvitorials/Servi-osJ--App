package br.com.servicosja.backend.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import br.com.servicosja.backend.model.Administrador;
import br.com.servicosja.backend.model.enums.Perfil;
import br.com.servicosja.backend.repository.UsuarioRepository;

@Component
@ConditionalOnProperty(name = "admin.enabled", havingValue = "true")

public class AdminInicializador implements CommandLineRunner {
	private static final Logger log = LoggerFactory.getLogger(AdminInicializador.class);

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final String email;
    private final String senha;
    private final String cpf;

    public AdminInicializador(UsuarioRepository usuarioRepository,
                              PasswordEncoder passwordEncoder,
                              @Value("${admin.email}") String email,
                              @Value("${admin.senha}") String senha,
                              @Value("${admin.cpf}") String cpf) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.email = email;
        this.senha = senha;
        this.cpf = cpf;
    }

    @Override
    public void run(String... args) {
        if (email == null || email.isBlank() || senha == null || senha.length() < 8
                || cpf == null || cpf.replaceAll("\\D", "").length() != 11) {
            throw new IllegalStateException("Configure ADMIN_EMAIL, ADMIN_SENHA (mínimo de 8 caracteres) e ADMIN_CPF (11 dígitos), ou desative ADMIN_ENABLED.");
        }
        String emailNormalizado = email.trim().toLowerCase(java.util.Locale.ROOT);
        if (usuarioRepository.existsByEmail(emailNormalizado)) {
            var existente = usuarioRepository.findByEmail(emailNormalizado)
                    .orElseThrow(() -> new IllegalStateException("Não foi possível consultar o administrador existente."));
            if (existente.getPerfil() != Perfil.ADMIN) {
                throw new IllegalStateException("ADMIN_EMAIL já pertence a uma conta que não é de administrador. Escolha outro e-mail.");
            }
            return;
        }

        if (usuarioRepository.existsByCpf(cpf.replaceAll("\\D", ""))) {
            throw new IllegalStateException("ADMIN_CPF já pertence a outra conta. Escolha um CPF de teste não utilizado.");
        }

        Administrador admin = new Administrador();
        admin.setNome("Administrador");
        admin.setEmail(emailNormalizado);
        admin.setCpf(cpf.replaceAll("\\D", ""));
        admin.setSenhaHash(passwordEncoder.encode(senha));
        usuarioRepository.save(admin);

        log.info("Administrador inicial criado: {}", emailNormalizado);
    }
}
