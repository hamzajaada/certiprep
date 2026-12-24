package ma.emsi.certiprep.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

/** Fournisseur. certifications et exams ne sont remplis que pour la page détail. */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record VendorDto(
        String id,
        String name,
        @JsonProperty("short") String shortName,
        String color,
        String description,
        Long certificationCount,
        Long examCount,
        List<CertificationDto> certifications,
        List<ExamDto> exams) {
}
