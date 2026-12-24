package ma.emsi.certiprep.service;

import ma.emsi.certiprep.entity.Choice;
import ma.emsi.certiprep.entity.Question;

import java.util.Collection;
import java.util.Set;
import java.util.stream.Collectors;

/** Règles de gestion du cahier des charges */
public final class ScoringRules {

    private ScoringRules() {
    }

    /**
     * RG1 : juste si l'ensemble des lettres cochées est exactement l'ensemble des bonnes réponses.
     * RG4 : une question sans réponse (liste vide) est donc fausse.
     */
    public static boolean isCorrect(Question question, Collection<String> selected) {
        Set<String> good = question.getChoices().stream()
                .filter(Choice::isCorrect)
                .map(Choice::getLetter)
                .collect(Collectors.toSet());
        Set<String> picked = selected.stream().map(String::toLowerCase).collect(Collectors.toSet());
        return !picked.isEmpty() && picked.equals(good);
    }

    /** RG2 : score = justes / total × 100, arrondi à l'entier */
    public static int score(int correct, int total) {
        return total == 0 ? 0 : (int) Math.round(correct * 100.0 / total);
    }
}
