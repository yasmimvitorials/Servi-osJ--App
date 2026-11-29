package br.com.servicosja.backend.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import br.com.servicosja.backend.repository.UsuarioRepository;

class AdminConfiguracaoTest {
    private final ApplicationContextRunner runner = new ApplicationContextRunner()
            .withBean(UsuarioRepository.class, () -> mock(UsuarioRepository.class))
            .withBean(PasswordEncoder.class, () -> mock(PasswordEncoder.class))
            .withUserConfiguration(AdminInicializador.class);

    @Test
    void desativadoNaoExigeCredenciaisNemCriaInicializador() {
        runner.run(context -> {
            assertThat(context).hasNotFailed();
            assertThat(context).doesNotHaveBean(AdminInicializador.class);
        });
    }

    @Test
    void ativoRecebeCredenciaisDoAmbiente() {
        runner.withPropertyValues("admin.enabled=true", "admin.email=admin@example.com",
                "admin.senha=senha-de-teste", "admin.cpf=11144477735").run(context -> {
            assertThat(context).hasNotFailed();
            assertThat(context).hasSingleBean(AdminInicializador.class);
        });
    }
}
