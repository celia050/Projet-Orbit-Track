package com.orbittrack.backend.article;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.client.RestClientException;

import java.time.OffsetDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ArticleGenerationServiceTest {

    private final ArticleEventRepository events =
        mock(ArticleEventRepository.class);

    private final AstronomyFactService facts =
        mock(AstronomyFactService.class);

    private final ArticleService articles =
        mock(ArticleService.class);

    private final ArticleRepository repository =
        mock(ArticleRepository.class);

    private final ArticleAiService ai =
        mock(ArticleAiService.class);

    private final ArticleGenerationService service =
        new ArticleGenerationService(
            events, facts, articles, repository, ai
        );

    private final AstronomyFact fact = new AstronomyFact(
        "Les trous noirs",
        "La lumière ne peut pas s'échapper d'un trou noir.",
        "NASA",
        "https://science.nasa.gov/universe/black-holes/"
    );

    @BeforeEach
    void setup() {
        when(repository.findAll()).thenReturn(List.of());
        when(events.findUpcomingEvents()).thenReturn(List.of());
        when(facts.getFacts()).thenReturn(List.of(fact));

        when(articles.createDraft(any(Article.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

        when(ai.generateArticle(anyString()))
            .thenReturn("Titre généré\nContenu scientifique");
    }

    @Test
    void genereUnArticleAleatoire() {
        Article article = service.generateDraft();

        assertEquals("Titre généré", article.getTitle());
        assertTrue(article.getContent().contains("Contenu scientifique"));
        assertTrue(article.getContent().contains(fact.sourceUrl()));
        assertNotNull(article.getArticleDate());
    }

    @Test
    void accepteLesParametresParDefaut() {
        assertNotNull(service.generateDraft(null, null));
    }

    @Test
    void genereUnArticleParThematique() {
        Article article = service.generateDraft("theme", "blackholes");

        assertTrue(article.getContent().contains(fact.sourceUrl()));
        verifyNoInteractions(events);
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "planets", "stars", "galaxies", "blackholes",
        "moon", "space", "exo", "comets"
    })
    void reconnaitLesThematiques(String theme) {
        when(facts.getFacts())
            .thenReturn(new AstronomyFactService().getFacts());

        assertNotNull(service.generateDraft("theme", theme));
    }

    @Test
    void genereUnArticleSurUnEvenement() {
        OffsetDateTime start = OffsetDateTime.now().plusDays(1);

        ArticleEvent event = new ArticleEvent(
            5L, "Observation de Mars",
            "PLANET_OBSERVATION",
            "Observation astronomique",
            start, start.plusHours(2),
            "France", "NASA",
            "https://science.nasa.gov/mars/"
        );

        when(events.findUpcomingEvents())
            .thenReturn(List.of(event));

        Article article = service.generateDraft("event", "");

        assertTrue(article.getContent()
            .contains("Référence événement : 5"));

        assertTrue(article.getContent()
            .contains(event.sourceUrl()));

        verifyNoInteractions(facts);
    }

    @Test
    void genereUnArticlePersonnalise() {
        when(ai.generateCustomArticle("Les aurores"))
            .thenReturn("Les aurores boréales\nExplication scientifique");

        Article article =
            service.generateDraft("custom", " Les aurores ");

        assertEquals("Les aurores boréales", article.getTitle());
        assertTrue(article.getContent()
            .contains("vérification scientifique nécessaire"));
    }

    @Test
    void refuseUnModeInconnu() {
        assertStatus(400,
            () -> service.generateDraft("inconnu", ""));
    }

    @Test
    void refuseUnSujetTropLong() {
        assertStatus(400,
            () -> service.generateDraft("custom", "a".repeat(201)));
    }

    @Test
    void refuseUnSujetPersonnaliseVide() {
        assertStatus(400,
            () -> service.generateDraft("custom", " "));
    }

    @Test
    void refuseUneThematiqueInconnue() {
        assertStatus(409,
            () -> service.generateDraft("theme", "inconnu"));
    }

    @Test
    void gereUneAbsenceDEvenements() {
        assertStatus(409,
            () -> service.generateDraft("event", ""));
    }

    @Test
    void eviteLesDoublonsParSource() {
        Article existing = new Article();
        existing.setTitle("Autre titre");
        existing.setContent("Source : " + fact.sourceUrl());

        when(repository.findAll())
            .thenReturn(List.of(existing));

        assertStatus(409,
            () -> service.generateDraft("theme", "blackholes"));
    }

    @Test
    void eviteLesDoublonsParTitre() {
        Article existing = new Article();
        existing.setTitle(fact.title());
        existing.setContent("Ancien contenu");

        when(repository.findAll())
            .thenReturn(List.of(existing));

        assertStatus(409,
            () -> service.generateDraft("theme", "blackholes"));
    }

    @Test
    void eviteLesDoublonsDEvenements() {
        OffsetDateTime start = OffsetDateTime.now().plusDays(1);

        when(events.findUpcomingEvents()).thenReturn(List.of(
            new ArticleEvent(
                5L, "Mars", "PLANET_OBSERVATION",
                "Observation", start, start.plusHours(1),
                "France", "NASA", "https://science.nasa.gov/mars/"
            )
        ));

        Article existing = new Article();
        existing.setTitle("Mars");
        existing.setContent("Référence événement : 5\n");

        when(repository.findAll()).thenReturn(List.of(existing));

        assertStatus(409,
            () -> service.generateDraft("event", ""));
    }

    @Test
    void conserveLesFaitsSiOllamaEstIndisponible() {
        when(ai.generateArticle(anyString()))
            .thenThrow(new RestClientException("Ollama indisponible"));

        Article article = service.generateDraft();

        assertEquals(fact.title(), article.getTitle());
        assertTrue(article.getContent().contains(fact.content()));
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "Titre seul", "Titre\n   "})
    void conserveLesFaitsSiLaReponseEstInvalide(String result) {
        when(ai.generateArticle(anyString())).thenReturn(result);

        Article article = service.generateDraft();

        assertEquals(fact.title(), article.getTitle());
        assertTrue(article.getContent().contains(fact.content()));
    }

    @Test
    void conserveLesFaitsSiLeTitreEstTropLong() {
        when(ai.generateArticle(anyString()))
            .thenReturn("a".repeat(201) + "\nContenu");

        assertEquals(fact.title(), service.generateDraft().getTitle());
    }

    @Test
    void gereUneErreurIAPourUnSujetPersonnalise() {
        when(ai.generateCustomArticle(anyString()))
            .thenThrow(new IllegalStateException("IA indisponible"));

        assertStatus(503,
            () -> service.generateDraft("custom", "Les aurores"));
    }

    @Test
    void refuseUneReponsePersonnaliseeInvalide() {
        when(ai.generateCustomArticle(anyString()))
            .thenReturn("Titre seul");

        assertStatus(502,
            () -> service.generateDraft("custom", "Les aurores"));
    }

    @Test
    void limiteLaLongueurDuTitrePersonnalise() {
        when(ai.generateCustomArticle(anyString()))
            .thenReturn("a".repeat(250) + "\nContenu");

        Article article =
            service.generateDraft("custom", "Les aurores");

        assertEquals(200, article.getTitle().length());
    }

    private void assertStatus(int status, Runnable action) {
        var exception = assertThrows(
            ResponseStatusException.class, action::run
        );

        assertEquals(status, exception.getStatusCode().value());
    }
}
