
package com.orbittrack.backend.event;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class MoonPhasesImportService {

    private static final String SOURCE = "MOONPHASES";

    private static final String API_URL =
            "https://moonphases.com/data/principal-phases.json";

    private final EventRepository repository;
    private final RestClient client;

    public MoonPhasesImportService(
            EventRepository repository,
            RestClient.Builder builder) {
        this.repository = repository;
        this.client = builder.build();
    }

    public ImportResponse importYear(int year) {

        if (year < 2020 || year > 2035) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Année autorisée : 2020 à 2035"
            );
        }

        Map<?, ?> data;

        try {
            data = client.get()
                    .uri(API_URL)
                    .retrieve()
                    .body(Map.class);
        } catch (Exception ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Source MoonPhases indisponible",
                    ex
            );
        }

        if (data == null
                || !(data.get("events") instanceof List<?> events)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Réponse MoonPhases invalide"
            );
        }

        List<Event> normalized = new ArrayList<>();

        try {
            for (Object item : events) {
                if (!(item instanceof Map<?, ?> phase)) {
                    throw new IllegalArgumentException(
                            "Événement invalide"
                    );
                }

                String phaseCode = (String) phase.get("phase");
                String date = (String) phase.get("date");

                Instant instant = Instant.parse(date);

                if (instant.atZone(ZoneOffset.UTC).getYear() != year) {
                    continue;
                }

                String name = translate(phaseCode);

                String description =
                        "Phase lunaire calculée par MoonPhases.com. "
                        + "Date en UTC. "
                        + "Visibilité locale non déterminée.";

                if (phase.get("supermoon") instanceof Boolean flag
                        && flag) {
                    description += " Superlune signalée par la source.";
                }

                String sourceId = phaseCode + "_" + date;

                normalized.add(Event.imported(
                        name,
                        description,
                        instant,
                        SOURCE,
                        API_URL,
                        sourceId
                ));
            }
        } catch (RuntimeException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Données MoonPhases incorrectes",
                    ex
            );
        }

        if (normalized.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Aucune donnée pour l'année demandée"
            );
        }

        int created = 0;
        int skipped = 0;

        for (Event event : normalized) {
            if (repository.existsBySourceNameAndSourceEventId(
                    SOURCE, event.getSourceEventId())) {
                skipped++;
            } else {
                repository.save(event);
                created++;
            }
        }

        return new ImportResponse(SOURCE, year, created, skipped);
    }

    private String translate(String phase) {
        return switch (phase) {
            case "new-moon" -> "Nouvelle Lune";
            case "first-quarter" -> "Premier quartier de Lune";
            case "full-moon" -> "Pleine Lune";
            case "last-quarter" -> "Dernier quartier de Lune";
            default -> throw new IllegalArgumentException(
                    "Phase inconnue : " + phase
            );
        };
    }
}
