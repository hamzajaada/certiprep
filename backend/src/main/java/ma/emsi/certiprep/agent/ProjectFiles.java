package ma.emsi.certiprep.agent;

import ma.emsi.certiprep.exception.ApiException;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Stream;

/** Seul accès de l'agent au disque : limite les dossiers et les types de fichiers qu'il peut lire ou écrire */
class ProjectFiles {

    private static final List<String> ROOTS = List.of("frontend/src/", "backend/src/main/java/");
    private static final List<String> EXTENSIONS = List.of(".js", ".jsx", ".css", ".json", ".java");
    /** L'agent ne doit pas pouvoir modifier la sécurité ni ses propres protections */
    private static final List<String> FORBIDDEN = List.of(
            "backend/src/main/java/ma/emsi/certiprep/security/",
            "backend/src/main/java/ma/emsi/certiprep/agent/");

    private final Path root;

    ProjectFiles(Path root) {
        this.root = root.toAbsolutePath().normalize();
    }

    List<String> list() {
        List<String> files = new ArrayList<>();
        for (String dir : ROOTS) {
            Path start = root.resolve(dir);
            if (!Files.isDirectory(start)) continue;
            try (Stream<Path> walk = Files.walk(start)) {
                walk.filter(p -> Files.isRegularFile(p, LinkOption.NOFOLLOW_LINKS))
                        .map(p -> root.relativize(p).toString().replace('\\', '/'))
                        .filter(ProjectFiles::isAllowed)
                        .sorted()
                        .forEach(files::add);
            } catch (IOException e) {
                throw ApiException.badRequest("Impossible de lire le projet.");
            }
        }
        return files;
    }

    static boolean isAllowed(String path) {
        if (path == null || path.contains("\\") || path.contains(":") || path.contains("..") || path.startsWith("/")) return false;
        String lower = path.toLowerCase();
        return ROOTS.stream().anyMatch(path::startsWith)
                && EXTENSIONS.stream().anyMatch(lower::endsWith)
                && FORBIDDEN.stream().noneMatch(f -> lower.startsWith(f.toLowerCase()));
    }

    private Path resolve(String path) {
        if (!isAllowed(path)) throw ApiException.badRequest("L'agent a demandé un fichier interdit.");
        Path target = root.resolve(path).normalize();
        // Refuse les liens symboliques qui sortiraient des dossiers autorisés
        for (Path p = target; p != null && !p.equals(root); p = p.getParent()) {
            if (Files.isSymbolicLink(p)) throw ApiException.badRequest("L'agent a demandé un fichier interdit.");
        }
        return target;
    }

    /** Contenu du fichier, ou null s'il n'existe pas */
    String read(String path) {
        Path target = resolve(path);
        try {
            return Files.exists(target) ? Files.readString(target, StandardCharsets.UTF_8) : null;
        } catch (IOException e) {
            throw ApiException.badRequest("Impossible de lire le projet.");
        }
    }

    /** Écrit le fichier ; un contenu null le supprime (annulation d'une création) */
    void write(String path, String content) {
        Path target = resolve(path);
        try {
            if (content == null) {
                Files.deleteIfExists(target);
            } else {
                Files.createDirectories(target.getParent());
                Files.writeString(target, content, StandardCharsets.UTF_8);
            }
        } catch (IOException e) {
            throw ApiException.badRequest("Impossible d'écrire dans le projet.");
        }
    }
}
