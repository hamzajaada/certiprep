package ma.emsi.certiprep.dto;

import java.util.List;

public record AdminStatsDto(
        long users,
        long admins,
        long vendors,
        long certifications,
        long exams,
        long questions,
        long attempts,
        int averageScore,
        int passRate,
        List<AttemptDto> recentAttempts) {
}
