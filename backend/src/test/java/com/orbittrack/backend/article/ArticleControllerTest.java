package com.orbittrack.backend.article;

import org.junit.jupiter.api.Test;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ArticleControllerTest {

    private final ArticleService articles =
        mock(ArticleService.class);

    private final ArticleGenerationService generation =
        mock(ArticleGenerationService.class);

    private final ArticleController controller =
        new ArticleController(articles, generation);

    private final Article article = new Article();

    @Test
    void genereSansParametres() {
        when(generation.generateDraft()).thenReturn(article);

        assertSame(article, controller.generateArticle(null));
    }

    @Test
    void genereAvecUneThematique() {
        when(generation.generateDraft("theme", "moon"))
            .thenReturn(article);

        assertSame(article, controller.generateArticle(
            new ArticleController.GenerationRequest("theme", "moon")
        ));
    }

    @Test
    void consulteLesArticlesPublies() {
        when(articles.getPublishedArticles())
            .thenReturn(List.of(article));

        assertEquals(List.of(article),
            controller.getPublishedArticles());
    }

    @Test
    void consulteTousLesArticles() {
        when(articles.getAllArticles())
            .thenReturn(List.of(article));

        assertEquals(List.of(article), controller.getAllArticles());
    }

    @Test
    void consulteLesBrouillons() {
        when(articles.getDraftArticles())
            .thenReturn(List.of(article));

        assertEquals(List.of(article), controller.getDraftArticles());
    }

    @Test
    void consulteLArticleDuJour() {
        when(articles.getTodayArticle()).thenReturn(article);

        assertSame(article, controller.getTodayArticle());
    }

    @Test
    void creeUnBrouillon() {
        when(articles.createDraft(article)).thenReturn(article);

        assertSame(article, controller.createDraft(article));
    }

    @Test
    void modifieUnBrouillon() {
        when(articles.updateDraft(1L, article)).thenReturn(article);

        assertSame(article, controller.updateDraft(1L, article));
    }

    @Test
    void publieUnArticle() {
        when(articles.publishArticle(1L)).thenReturn(article);

        assertSame(article, controller.publishArticle(1L));
    }

    @Test
    void rejetteUnArticle() {
        when(articles.rejectArticle(1L)).thenReturn(article);

        assertSame(article, controller.rejectArticle(1L));
    }
}
