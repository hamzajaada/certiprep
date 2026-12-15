package ma.emsi.certiprep.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.Instant;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record AttemptDto(
        Long id,
        Long userId,
        String userName,
        String examCode,
        String examTitle,
        String mode,
        Instant startedAt,
        Instant finishedAt,
        int timeSpentSec,
        int passingScore,
        List<Long> questionOrder,
        List<AnswerDto> answers,
        int score,
        boolean passed,
        int correctCount,
        int total) {

    public record AnswerDto(Long questionId, List<String> selectedChoiceIds, boolean marked, boolean correct) {
    }
}
