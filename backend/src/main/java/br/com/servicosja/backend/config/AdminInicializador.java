package br.com.servicosja.backend.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import br.com.servicosja.backend.model.Administrador;
import br.com.servicosja.backend.repository.UsuarioRepository;

@Component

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
        String emailNormalizado = email.trim().toLowerCase();
        if (usuarioRepository.existsByEmail(emailNormalizado)) {
            return;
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
