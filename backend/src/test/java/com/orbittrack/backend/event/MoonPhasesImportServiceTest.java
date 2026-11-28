
package com.orbittrack.backend.event;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.json.JsonMapper;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

class MoonPhasesImportServiceTest {

    private static final String URL =
            "https://moonphases.com/data/principal-phases.json";

    private static final String JSON = """
        {
          "events": [
            {"date":"2027-01-07T12:00:00Z","phase":"new-moon"},
            {"date":"2027-01-15T12:00:00Z","phase":"first-quarter"},
            {"date":"2026-12-20T12:00:00Z","phase":"full-moon"}
          ]
        }
        """;

    private EventRepository repository;
    private MoonPhasesCache cache;
    private MoonPhasesImportService service;
    private MockRestServiceServer server;

    @BeforeEach
    void setup() {
        repository = mock(EventRepository.class);
        cache = mock(MoonPhasesCache.class);

        RestClient.Builder builder = RestClient.builder();
        server = MockRestServiceServer.bindTo(builder).build();

        service = new MoonPhasesImportService(
                repository,
                builder,
                cache,
                JsonMapper.builder().build()
        );
    }

    @Test
    void importCreeLesEvenements() {
        server.expect(requestTo(URL))
                .andRespond(withSuccess(JSON, MediaType.APPLICATION_JSON));

        ImportResponse result = service.importYear(2027);

        assertEquals(2, result.created());
        assertEquals(0, result.skipped());
        verify(repository, times(2)).save(any(Event.class));
        verify(cache).save(JSON);
        server.verify();
    }

    @Test
    void importIgnoreLesDoublons() {
        when(cache.getFresh()).thenReturn(JSON);
        when(repository.existsBySourceNameAndSourceEventId(
                eq("MOONPHASES"), anyString()
        )).thenReturn(true);

        ImportResponse result = service.importYear(2027);

        assertEquals(0, result.created());
        assertEquals(2, result.skipped());
        verify(repository, never()).save(any(Event.class));
        verify(cache, never()).save(anyString());
        server.verify();
    }

    @Test
    void cacheRecentEviteAppelHttp() {
        when(cache.getFresh()).thenReturn(JSON);

        ImportResponse result = service.importYear(2027);

        assertEquals(2, result.created());
        verify(cache, never()).save(anyString());
        server.verify();
    }

    @Test
    void panneApiUtiliseCacheSecours() {
        when(cache.getBackup()).thenReturn(JSON);

        server.expect(requestTo(URL))
                .andRespond(withServerError());

        ImportResponse result = service.importYear(2027);

        assertEquals(2, result.created());
        assertEquals(0, result.skipped());
        server.verify();
    }

    @Test
    void panneSansCacheRetourne502() {
        server.expect(requestTo(URL))
                .andRespond(withServerError());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> service.importYear(2027)
        );

        assertEquals(HttpStatus.BAD_GATEWAY, ex.getStatusCode());
        verify(repository, never()).save(any(Event.class));
        server.verify();
    }

    @Test
    void anneeInvalideRetourne400() {
        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> service.importYear(2040)
        );

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        verifyNoInteractions(repository, cache);
    }

    @Test
    void reponseInvalideRetourne502() {
        server.expect(requestTo(URL))
                .andRespond(withSuccess(
                        "{\"events\":\"invalide\"}",
                        MediaType.APPLICATION_JSON
                ));

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> service.importYear(2027)
        );

        assertEquals(HttpStatus.BAD_GATEWAY, ex.getStatusCode());
        verify(repository, never()).save(any(Event.class));
        server.verify();
    }
}
