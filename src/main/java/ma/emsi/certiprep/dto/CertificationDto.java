package ma.emsi.certiprep.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record CertificationDto(
        String id,
        String vendorId,
        String name,
        String level,
        String description,
        List<String> examCodes,
        VendorDto vendor,
        List<ExamDto> exams) {
}
