package com.orbittrack.backend.article;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.client.RestClientException;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;

@Service
public class ArticleGenerationService {

    private final ArticleEventRepository eventRepository;
    private final AstronomyFactService factService;
    private final ArticleService articleService;
    private final ArticleRepository articleRepository;
    private final ArticleAiService aiService;

    public ArticleGenerationService(
            ArticleEventRepository eventRepository,
            AstronomyFactService factService,
            ArticleService articleService,
            ArticleRepository articleRepository,
            ArticleAiService aiService) {
        this.eventRepository = eventRepository;
        this.factService = factService;
        this.articleService = articleService;
        this.articleRepository = articleRepository;
        this.aiService = aiService;
    }

    private record Subject(
            String title, String content, String source) {}

    @Transactional
    public synchronized Article generateDraft() {
        return generateDraft("random", "");
    }

    @Transactional
    public synchronized Article generateDraft(String mode, String topic) {
        String selectedMode = mode == null ? "random" : mode;
        String selectedTopic = topic == null ? "" : topic.strip();

        if (!List.of("random", "theme", "event", "custom")
                .contains(selectedMode)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Mode inconnu");
        }

        if (selectedTopic.length() > 200) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Sujet trop long");
        }

        List<Article> existing = articleRepository.findAll();
        List<Subject> subjects = new ArrayList<>();

        if (selectedMode.equals("custom")) {
            if (selectedTopic.isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Sujet obligatoire");
            }
            return generateCustom(selectedTopic);
        }

        if (selectedMode.equals("random") || selectedMode.equals("event")) {
            for (ArticleEvent event : eventRepository.findUpcomingEvents()) {
                String marker = "Référence événement : " + event.id();

                if (existing.stream().noneMatch(a ->
                        a.getContent().contains(marker + "\n"))) {
                    subjects.add(new Subject(
                            event.name(),
                            event.description() + "\nDate : "
                                    + event.startAt() + "\nZone : "
                                    + event.visibilityZone(),
                            marker + "\nSource : "
                                    + event.sourceName() + " - "
                                    + event.sourceUrl()));
                }
            }
        }

        if (selectedMode.equals("random") || selectedMode.equals("theme")) {
            for (AstronomyFact fact : factService.getFacts()) {
                if (selectedMode.equals("theme")
                        && !matchesTheme(fact, selectedTopic)) {
                    continue;
                }

                if (existing.stream().noneMatch(a ->
                        a.getContent().contains(fact.sourceUrl())
                                || a.getTitle().equals(fact.title()))) {
                    subjects.add(new Subject(
                            fact.title(),
                            fact.content(),
                            "Source : " + fact.sourceName()
                                    + " - " + fact.sourceUrl()));
                }
            }
        }

        if (subjects.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Aucun nouveau sujet disponible pour ce mode");
        }

        Collections.shuffle(subjects);
        Subject subject = subjects.getFirst();

        return generate(
                subject.title(), subject.content(), subject.source());
    }

    private boolean matchesTheme(AstronomyFact fact, String theme) {
        String text = (fact.title() + " " + fact.content())
                .toLowerCase(Locale.ROOT);

        String[] keywords = switch (theme) {
            case "planets" -> new String[]{
                    "planète", "vénus", "jupiter", "saturne", "mars", "neptune"};
            case "stars" -> new String[]{"étoile", "soleil", "constellation"};
            case "galaxies" -> new String[]{"galaxie", "nébuleuse"};
            case "blackholes" -> new String[]{"trou noir", "trous noirs"};
            case "moon" -> new String[]{"lune", "éclipse"};
            case "space" -> new String[]{"sonde", "mission", "télescope"};
            case "exo" -> new String[]{"exoplanète"};
            case "comets" -> new String[]{"comète", "météore", "astéroïde"};
            default -> new String[]{};
        };

        for (String keyword : keywords) {
            if (text.contains(keyword)) return true;
        }
        return false;
    }

    private Article generateCustom(String topic) {
        String result;
        try {
            result = aiService.generateCustomArticle(topic);
        } catch (RestClientException | IllegalStateException e) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "IA temporairement indisponible");
        }

        String[] parts = result.strip().split("\\R", 2);

        if (parts.length != 2 || parts[0].isBlank()
                || parts[1].isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY, "Réponse IA invalide");
        }

        return save(parts[0], parts[1]
                + "\n\nInformations générées par IA : vérification scientifique nécessaire.");
    }

    private Article generate(String title, String content, String source) {
        try {
            String[] parts = aiService.generateArticle(title + "\n" + content)
                    .strip().split("\\R", 2);

            if (parts.length == 2 && !parts[0].isBlank()
                    && parts[0].length() <= 200 && !parts[1].isBlank()) {
                title = parts[0].strip();
                content = parts[1].strip();
            }
        } catch (RestClientException | IllegalStateException ignored) {
            // Conserver les informations scientifiques disponibles.
        }

        return save(title, content + "\n\n" + source + "\n");
    }

    private Article save(String title, String content) {
        Article article = new Article();
        article.setArticleDate(LocalDate.now(ZoneId.of("Europe/Paris")));
        article.setTitle(title.length() > 200
                ? title.substring(0, 200) : title);
        article.setContent(content);
        return articleService.createDraft(article);
    }
}
