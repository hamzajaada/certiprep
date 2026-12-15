package ma.emsi.certiprep.dto;

import java.util.List;

public record QuestionDto(
        Long id,
        String examCode,
        String text,
        String type,
        List<ChoiceDto> choices,
        String explanation,
        int position) {
}
