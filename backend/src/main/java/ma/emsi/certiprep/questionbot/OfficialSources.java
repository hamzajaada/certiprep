package ma.emsi.certiprep.questionbot;

import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Pages officielles de chaque fournisseur (identifiant du catalogue).
 * À chaque génération, elles sont testées une à une : la première accessible et lisible est utilisée.
 * Les domaines doivent figurer dans app.questionbot.allowed-hosts.
 */
final class OfficialSources {

    private static final Map<String, List<String>> BY_VENDOR = Map.of(
            "microsoft", List.of(
                    "https://learn.microsoft.com/en-us/credentials/certifications/",
                    "https://learn.microsoft.com/en-us/training/",
                    "https://learn.microsoft.com/en-us/azure/"),
            "amazon", List.of(
                    "https://aws.amazon.com/certification/",
                    "https://docs.aws.amazon.com/"),
            "google", List.of(
                    "https://cloud.google.com/certification",
                    "https://cloud.google.com/docs"),
            "cisco", List.of(
                    "https://www.cisco.com/c/en/us/training-events/training-certifications.html",
                    "https://www.cisco.com/c/en/us/products/index.html"),
            "comptia", List.of(
                    "https://www.comptia.org/certifications",
                    "https://www.comptia.org/training"),
            "oracle", List.of(
                    "https://education.oracle.com/",
                    "https://docs.oracle.com/"));

    private OfficialSources() {
    }

    static List<String> forVendor(String vendorId) {
        if (vendorId == null) return List.of();
        return BY_VENDOR.getOrDefault(vendorId.trim().toLowerCase(Locale.ROOT), List.of());
    }
}
