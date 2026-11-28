
package com.orbittrack.backend.event;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

class MoonPhasesImportServiceTest {

    private static final String URL =
            "https://moonphases.com/data/principal-phases.json";

    private EventRepository repository;
    private MoonPhasesImportService service;
    private MockRestServiceServer server;

    @BeforeEach
    void setup() {
        repository = mock(EventRepository.class);

        RestClient.Builder builder = RestClient.builder();
        server = MockRestServiceServer.bindTo(builder).build();

        service = new MoonPhasesImportService(
                repository, builder
        );
    }

    @Test
    void importCreeLesEvenements() {
        mockResponse();

        ImportResponse result = service.importYear(2027);

        assertEquals("MOONPHASES", result.source());
        assertEquals(2027, result.year());
        assertEquals(2, result.created());
        assertEquals(0, result.skipped());

        verify(repository, times(2)).save(any(Event.class));
        server.verify();
    }

    @Test
    void importIgnoreLesDoublons() {
        mockResponse();

        when(repository.existsBySourceNameAndSourceEventId(
                eq("MOONPHASES"), any(String.class)
        )).thenReturn(true);

        ImportResponse result = service.importYear(2027);

        assertEquals(0, result.created());
        assertEquals(2, result.skipped());

        verify(repository, never()).save(any(Event.class));
        server.verify();
    }

    @Test
    void sourceIndisponibleRetourne502() {
        server.expect(requestTo(URL))
                .andRespond(withServerError());

        ResponseStatusException exception =
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.importYear(2027)
                );

        assertEquals(
                HttpStatus.BAD_GATEWAY,
                exception.getStatusCode()
        );

        server.verify();
    }

    @Test
    void anneeInvalideRetourne400() {
        ResponseStatusException exception =
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.importYear(2040)
                );

        assertEquals(
                HttpStatus.BAD_REQUEST,
                exception.getStatusCode()
        );

        verifyNoInteractions(repository);
    }

    @Test
    void reponseInvalideRetourne502() {
        server.expect(requestTo(URL))
                .andRespond(withSuccess(
                        "{\"events\":\"invalide\"}",
                        MediaType.APPLICATION_JSON
                ));

        ResponseStatusException exception =
                assertThrows(
                        ResponseStatusException.class,
                        () -> service.importYear(2027)
                );

        assertEquals(
                HttpStatus.BAD_GATEWAY,
                exception.getStatusCode()
        );

        verify(repository, never()).save(any(Event.class));
        server.verify();
    }

    private void mockResponse() {
        String json = """
            {
              "events": [
                {
                  "date": "2027-01-07T12:00:00Z",
                  "phase": "new-moon"
                },
                {
                  "date": "2027-01-15T12:00:00Z",
                  "phase": "first-quarter"
                },
                {
                  "date": "2026-12-20T12:00:00Z",
                  "phase": "full-moon"
                }
              ]
            }
            """;

        server.expect(requestTo(URL))
                .andRespond(withSuccess(
                        json,
                        MediaType.APPLICATION_JSON
                ));
    }
}
