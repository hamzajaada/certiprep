package ma.emsi.certiprep.dto;

public record UserStatsDto(int count, int average, int best, int passRate, long timeSpent, int examsTried) {
}
