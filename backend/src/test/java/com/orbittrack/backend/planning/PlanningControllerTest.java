package com.orbittrack.backend.planning;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;

class PlanningControllerTest {

    private final JdbcTemplate db = mock(JdbcTemplate.class);
    private final Jwt jwt = mock(Jwt.class);
    private final PlanningController controller = new PlanningController(db);
    private final LocalDate day = LocalDate.of(2026, 11, 28);

    @BeforeEach
    void setup() {
        when(jwt.getSubject()).thenReturn("1");
    }

    @Test
    void consulteLeCalendrierPersonnel() {
        List<Map<String, Object>> entries = List.of(
            Map.of("id", 1L, "title", "Observation")
        );

        when(db.queryForList(anyString(), eq(1L), eq(1L)))
            .thenReturn(entries);

        assertEquals(entries, controller.list(jwt));
    }

    @Test
    void ajouteUneNotePersonnelle() {
        var entry = new PlanningController.Entry(
            null, "Observation", day, "Préparer les jumelles"
        );

        controller.create(jwt, entry);

        verify(db).update(
            contains("INSERT INTO personal_calendar"),
            eq(1L), isNull(), eq("Observation"),
            eq(day), eq("Préparer les jumelles")
        );
    }

    @Test
    void ajouteUnEvenementExistant() {
        when(db.queryForObject(
            anyString(), eq(Boolean.class), eq(5L)
        )).thenReturn(true);

        var entry = new PlanningController.Entry(
            5L, "Mars", day, ""
        );

        controller.create(jwt, entry);

        verify(db).update(
            contains("INSERT INTO personal_calendar"),
            eq(1L), eq(5L), eq("Mars"), eq(day), eq("")
        );
    }

    @Test
    void refuseUnEvenementInexistant() {
        when(db.queryForObject(
            anyString(), eq(Boolean.class), eq(999L)
        )).thenReturn(false);

        var entry = new PlanningController.Entry(
            999L, "Inconnu", day, ""
        );

        var exception = assertThrows(
            ResponseStatusException.class,
            () -> controller.create(jwt, entry)
        );

        assertEquals(404, exception.getStatusCode().value());
    }

    @Test
    void modifieUneEntreePersonnelle() {
        when(db.update(
            anyString(), eq("Nouveau titre"),
            eq(day), eq("Notes"), eq(10L), eq(1L)
        )).thenReturn(1);

        controller.update(jwt, 10L,
            new PlanningController.Entry(
                null, "Nouveau titre", day, "Notes"
            )
        );

        verify(db).update(
            contains("WHERE id=? AND user_id=?"),
            eq("Nouveau titre"), eq(day),
            eq("Notes"), eq(10L), eq(1L)
        );
    }

    @Test
    void refuseLaModificationDuneEntreeInaccessible() {
        var entry = new PlanningController.Entry(
            null, "Modification", day, ""
        );

        var exception = assertThrows(
            ResponseStatusException.class,
            () -> controller.update(jwt, 999L, entry)
        );

        assertEquals(404, exception.getStatusCode().value());
    }

    @Test
    void supprimeUneEntreePersonnelle() {
        when(db.update(anyString(), eq(10L), eq(1L)))
            .thenReturn(1);

        controller.delete(jwt, 10L);

        verify(db).update(
            contains("WHERE id=? AND user_id=?"),
            eq(10L), eq(1L)
        );
    }

    @Test
    void refuseLaSuppressionDuneEntreeInaccessible() {
        var exception = assertThrows(
            ResponseStatusException.class,
            () -> controller.delete(jwt, 999L)
        );

        assertEquals(404, exception.getStatusCode().value());
    }
}
