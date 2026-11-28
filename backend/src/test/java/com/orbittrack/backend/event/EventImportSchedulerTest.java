
package com.orbittrack.backend.event;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.mockito.Mockito.*;

class EventImportSchedulerTest {

    private MoonPhasesImportService service;
    private EventImportScheduler scheduler;

    @BeforeEach
    void setup() {
        service = mock(MoonPhasesImportService.class);
        scheduler = new EventImportScheduler(service);
    }

    @Test
    void synchroniseAnneeCouranteEtSuivante() {
        int year = java.time.Year.now(
                java.time.ZoneOffset.UTC
        ).getValue();

        when(service.importYear(anyInt()))
                .thenAnswer(invocation -> {
                    int requestedYear = invocation.getArgument(0);
                    return new ImportResponse(
                            "MOONPHASES", requestedYear, 0, 49
                    );
                });

        scheduler.synchronize();

        verify(service).importYear(year);

        if (year < 2035) {
            verify(service).importYear(year + 1);
        }

        verifyNoMoreInteractions(service);
    }

    @Test
    void pannePremiereAnneeNeBloquePasLaSuivante() {
        int year = java.time.Year.now(
                java.time.ZoneOffset.UTC
        ).getValue();

        doThrow(new RuntimeException("API indisponible"))
                .when(service).importYear(year);

        assertDoesNotThrow(() -> scheduler.synchronize());

        if (year < 2035) {
            verify(service).importYear(year + 1);
        }
    }
}
