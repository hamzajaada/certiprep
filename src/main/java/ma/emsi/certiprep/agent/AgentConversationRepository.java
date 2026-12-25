package ma.emsi.certiprep.agent;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AgentConversationRepository extends JpaRepository<AgentConversation, Long> {
    List<AgentConversation> findByUserIdOrderByUpdatedAtDesc(Long userId);

    Optional<AgentConversation> findByIdAndUserId(Long id, Long userId);
}
