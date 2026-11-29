package br.com.servicosja.backend.config;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.Optional;

import br.com.servicosja.backend.model.Administrador;
import br.com.servicosja.backend.model.Usuario;
import br.com.servicosja.backend.model.enums.Perfil;
import br.com.servicosja.backend.repository.UsuarioRepository;

@ExtendWith(MockitoExtension.class)
public class AdminInicializadorTest {
	 @Mock
	    private UsuarioRepository usuarioRepository;

	    @Mock
	    private PasswordEncoder passwordEncoder;

	    private AdminInicializador inicializador;

	    @BeforeEach
	    void setUp() {
	        inicializador = new AdminInicializador(usuarioRepository, passwordEncoder,
	                " Admin@ServicoJa.com ", "senhaSegura1", "111.444.777-35");
	    }

	    @Test
	    @DisplayName("Cria o administrador quando ele ainda não existe")
	    void run_semAdmin_deveCriar() {
	        when(usuarioRepository.existsByEmail("admin@servicoja.com")).thenReturn(false);
	        when(passwordEncoder.encode("senhaSegura1")).thenReturn("hash-bcrypt");

	        inicializador.run();

	        ArgumentCaptor<Usuario> captor = ArgumentCaptor.forClass(Usuario.class);
	        verify(usuarioRepository).save(captor.capture());
	        Usuario admin = captor.getValue();

	        assertInstanceOf(Administrador.class, admin);
	        assertEquals(Perfil.ADMIN, admin.getPerfil());
	        assertEquals("admin@servicoja.com", admin.getEmail());
	        assertEquals("11144477735", admin.getCpf());
	        assertEquals("hash-bcrypt", admin.getSenhaHash());
	    }

	    @Test
	    @DisplayName("Não cria outro administrador se o e-mail já existe")
	    void run_comAdminExistente_naoDeveCriar() {
	        when(usuarioRepository.existsByEmail("admin@servicoja.com")).thenReturn(true);
        when(usuarioRepository.findByEmail("admin@servicoja.com"))
                .thenReturn(Optional.of(new Administrador()));

	        inicializador.run();

	        verify(usuarioRepository, never()).save(any());
	    }

    @Test
    void rejeitaConfiguracaoIncompletaSemGravarUsuario() {
        var invalido = new AdminInicializador(usuarioRepository, passwordEncoder, "", "", "");
        assertThrows(IllegalStateException.class, invalido::run);
        verify(usuarioRepository, never()).save(any());
    }

    @Test
    void naoTransformaClienteExistenteEmAdministrador() {
        when(usuarioRepository.existsByEmail("admin@servicoja.com")).thenReturn(true);
        when(usuarioRepository.findByEmail("admin@servicoja.com"))
                .thenReturn(Optional.of(new br.com.servicosja.backend.model.Cliente()));
        assertThrows(IllegalStateException.class, inicializador::run);
        verify(usuarioRepository, never()).save(any());
    }

    @Test
    void rejeitaCpfUtilizadoPorOutraConta() {
        when(usuarioRepository.existsByCpf("11144477735")).thenReturn(true);
        assertThrows(IllegalStateException.class, inicializador::run);
        verify(usuarioRepository, never()).save(any());
    }
	}
