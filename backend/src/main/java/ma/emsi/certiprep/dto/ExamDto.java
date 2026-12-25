package ma.emsi.certiprep.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.LocalDate;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record ExamDto(
        String code,
        String vendorId,
        String family,
        String title,
        int durationMinutes,
        int passingScore,
        LocalDate updatedAt,
        boolean popular,
        long questionCount,
        VendorDto vendor,
        List<CertificationDto> certifications) {
}
