package ma.emsi.certiprep.questionbot;

import ma.emsi.certiprep.dto.ChoiceDto;

import java.util.List;

public record QuestionDraftDto(
        Long id,
        String examCode,
        String text,
        String explanation,
        List<ChoiceDto> choices,
        String sourceUrl) {
}
