package ma.emsi.certiprep.service;

import ma.emsi.certiprep.dto.ExamDto;
import ma.emsi.certiprep.entity.Exam;
import ma.emsi.certiprep.entity.User;
import ma.emsi.certiprep.exception.ApiException;
import ma.emsi.certiprep.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

/** BF12 : favoris */
@Service
public class FavoriteService {

    private final UserRepository userRepository;
    private final CatalogService catalogService;
    private final Mapper mapper;

    public FavoriteService(UserRepository userRepository, CatalogService catalogService, Mapper mapper) {
        this.userRepository = userRepository;
        this.catalogService = catalogService;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<ExamDto> list(Long userId) {
        return find(userId).getFavorites().stream()
                .sorted(Comparator.comparing(Exam::getCode))
                .map(e -> mapper.exam(e, true)).toList();
    }

    @Transactional
    public List<String> add(Long userId, String code) {
        User user = find(userId);
        user.getFavorites().add(catalogService.findExam(code));
        return codes(user);
    }

    @Transactional
    public List<String> remove(Long userId, String code) {
        User user = find(userId);
        user.getFavorites().removeIf(e -> e.getCode().equalsIgnoreCase(code));
        return codes(user);
    }

    private List<String> codes(User user) {
        return user.getFavorites().stream().map(Exam::getCode).sorted().toList();
    }

    private User find(Long id) {
        return userRepository.findById(id).orElseThrow(() -> ApiException.notFound("Utilisateur introuvable."));
    }
}
