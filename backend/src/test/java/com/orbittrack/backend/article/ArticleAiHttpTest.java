package com.orbittrack.backend.article;

import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.io.IOException;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.*;

class ArticleAiHttpTest {

    private HttpServer server;
    private ArticleAiService service;

    private final AtomicReference<String> request =
        new AtomicReference<>();

    private String response;

    @BeforeEach
    void setup() throws IOException {
        server = HttpServer.create(
            new InetSocketAddress("127.0.0.1", 0), 0
        );

        response = "{\"response\":\"Titre\\nContenu\"}";

        server.createContext("/api/generate", exchange -> {
            request.set(new String(
                exchange.getRequestBody().readAllBytes(),
                StandardCharsets.UTF_8
            ));

            byte[] bytes = response.getBytes(StandardCharsets.UTF_8);

            exchange.getResponseHeaders().set(
                "Content-Type", "application/json"
            );

            exchange.sendResponseHeaders(200, bytes.length);

            try (var output = exchange.getResponseBody()) {
                output.write(bytes);
            }
        });

        server.start();

        service = new ArticleAiService(
            "http://127.0.0.1:" + server.getAddress().getPort(),
            "qwen2.5:3b"
        );
    }

    @AfterEach
    void cleanup() {
        server.stop(0);
    }

    @Test
    void genereUnArticleAvecLesFaitsFournis() {
        assertEquals("Titre\nContenu",
            service.generateArticle("Observation de Mars"));

        assertTrue(request.get().contains("qwen2.5:3b"));
        assertTrue(request.get().contains("Observation de Mars"));
        assertTrue(request.get().contains("350"));
    }

    @Test
    void genereUnArticlePersonnalise() {
        assertEquals("Titre\nContenu",
            service.generateCustomArticle("Les aurores"));

        assertTrue(request.get().contains("Les aurores"));
    }

    @Test
    void refuseUneReponseVide() {
        response = "{\"response\":\" \"}";

        assertThrows(IllegalStateException.class,
            () -> service.generateArticle("Mars"));
    }

    @Test
    void refuseUnContenuNull() {
        response = "{\"response\":null}";

        assertThrows(IllegalStateException.class,
            () -> service.generateArticle("Mars"));
    }

    @Test
    void refuseUneReponseNull() {
        response = "null";

        assertThrows(IllegalStateException.class,
            () -> service.generateArticle("Mars"));
    }
}
