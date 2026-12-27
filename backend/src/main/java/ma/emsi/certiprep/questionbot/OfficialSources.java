package ma.emsi.certiprep.questionbot;

import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Pages officielles de contenu (cours, documentation) pour chaque fournisseur.
 * La première accessible et lisible est utilisée.
 * Les domaines doivent figurer dans app.questionbot.allowed-hosts.
 */
final class OfficialSources {

    private static final Map<String, List<String>> BY_VENDOR = Map.of(
            "microsoft", List.of(
                    "https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/overview",
                    "https://learn.microsoft.com/en-us/azure/virtual-machines/overview",
                    "https://learn.microsoft.com/en-us/azure/"),
            "amazon", List.of(
                    "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/what-is-cloud-computing.html",
                    "https://aws.amazon.com/what-is-cloud-computing/",
                    "https://docs.aws.amazon.com/"),
            "google", List.of(
                    "https://cloud.google.com/docs/overview",
                    "https://cloud.google.com/compute/docs/overview",
                    "https://cloud.google.com/docs"),
            "cisco", List.of(
                    "https://www.cisco.com/c/en/us/training-events/training-certifications.html",
                    "https://www.cisco.com/c/en/us/products/index.html"),
            "comptia", List.of(
                    "https://www.comptia.org/certifications",
                    "https://www.comptia.org/training"),
            "oracle", List.of(
                    "https://docs.oracle.com/en/java/javase/17/language/records.html",
                    "https://docs.oracle.com/",
                    "https://education.oracle.com/"));

    private OfficialSources() {
    }

    static List<String> forVendor(String vendorId) {
        if (vendorId == null) return List.of();
        return BY_VENDOR.getOrDefault(vendorId.trim().toLowerCase(Locale.ROOT), List.of());
    }
}