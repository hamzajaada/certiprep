package ma.emsi.certiprep.agent;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AgentMessageRepository extends JpaRepository<AgentMessage, Long> {
    List<AgentMessage> findByConversationIdOrderById(Long conversationId);

    void deleteByConversationId(Long conversationId);
}
