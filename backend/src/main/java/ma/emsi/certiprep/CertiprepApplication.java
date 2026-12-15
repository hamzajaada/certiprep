package ma.emsi.certiprep;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;

// Pas de compte en mémoire par défaut : l'authentification passe par JWT et la table users
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class CertiprepApplication {
    public static void main(String[] args) {
        SpringApplication.run(CertiprepApplication.class, args);
    }
}
