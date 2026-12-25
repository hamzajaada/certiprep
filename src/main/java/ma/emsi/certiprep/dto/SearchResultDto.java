package ma.emsi.certiprep.dto;

import java.util.List;

public record SearchResultDto(List<ExamDto> exams, List<CertificationDto> certifications) {
}
