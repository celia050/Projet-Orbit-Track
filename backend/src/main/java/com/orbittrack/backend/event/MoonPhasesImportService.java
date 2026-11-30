
package com.orbittrack.backend.event;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.json.JsonMapper;

import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class MoonPhasesImportService {

    private static final Logger log =
            LoggerFactory.getLogger(MoonPhasesImportService.class);

    private static final String SOURCE = "MOONPHASES";

    private static final String API_URL =
            "https://moonphases.com/data/principal-phases.json";

    private final EventRepository repository;
    private final RestClient client;
    private final MoonPhasesCache cache;
    private final JsonMapper jsonMapper;

    public MoonPhasesImportService(
            EventRepository repository,
            RestClient.Builder builder,
            MoonPhasesCache cache,
            JsonMapper jsonMapper) {

        this.repository = repository;
        this.client = builder.build();
        this.cache = cache;
        this.jsonMapper = jsonMapper;
    }

    @Transactional
    public ImportResponse importYear(int year) {

        if (year < 2020 || year > 2035) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Année autorisée : 2020 à 2035"
            );
        }

        String json = cache.getFresh();
        List<Event> events = null;

        if (json != null) {
            try {
                events = normalize(json, year);
                log.info("MoonPhases : utilisation du cache Redis");
            } catch (RuntimeException ex) {
                log.warn("Cache récent invalide : {}",
                        ex.getMessage());
            }
        }

        if (events == null) {
            try {
                json = client.get()
                        .uri(API_URL)
                        .retrieve()
                        .body(String.class);

                events = normalize(json, year);
                cache.save(json);

                log.info("MoonPhases : données récupérées en ligne");

            } catch (Exception ex) {
                log.warn(
                        "Source MoonPhases indisponible : {}",
                        ex.getMessage()
                );

                String backup = cache.getBackup();

                if (backup == null) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_GATEWAY,
                            "Source indisponible et aucun cache de secours",
                            ex
                    );
                }

                try {
                    events = normalize(backup, year);
                    log.warn(
                            "MoonPhases : utilisation du cache de secours"
                    );
                } catch (RuntimeException fallbackError) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_GATEWAY,
                            "Source indisponible et cache inutilisable",
                            fallbackError
                    );
                }
            }
        }

        int created = 0;
        int skipped = 0;

        for (Event event : events) {

            boolean exists =
                    repository.existsBySourceNameAndSourceEventId(
                            SOURCE,
                            event.getSourceEventId()
                    );

            if (exists) {
                skipped++;
            } else {
                repository.save(event);
                created++;
            }
        }

        return new ImportResponse(
                SOURCE,
                year,
                created,
                skipped
        );
    }

    private List<Event> normalize(String json, int year) {

        if (json == null || json.isBlank()) {
            throw new IllegalArgumentException(
                    "Réponse JSON vide"
            );
        }

        Map<?, ?> data = jsonMapper.readValue(json, Map.class);

        if (data == null
                || !(data.get("events") instanceof List<?> phases)) {
            throw new IllegalArgumentException(
                    "Format MoonPhases invalide"
            );
        }

        List<Event> result = new ArrayList<>();

        for (Object item : phases) {
            if (!(item instanceof Map<?, ?> phase)) {
                throw new IllegalArgumentException(
                        "Événement invalide"
                );
            }

            Object phaseValue = phase.get("phase");
            Object dateValue = phase.get("date");

            if (!(phaseValue instanceof String phaseCode)
                    || !(dateValue instanceof String date)) {
                throw new IllegalArgumentException(
                        "Phase ou date manquante"
                );
            }

            String name = translate(phaseCode);
            Instant instant = Instant.parse(date);

            if (instant.atZone(ZoneOffset.UTC).getYear() != year) {
                continue;
            }

            String description =
                    "Phase lunaire calculée par MoonPhases.com. "
                    + "Date en UTC. "
                    + "Visibilité locale non déterminée.";

            if (Boolean.TRUE.equals(phase.get("supermoon"))) {
                description += " Superlune signalée par la source.";
            }

            result.add(Event.imported(
                    name,
                    description,
                    instant,
                    SOURCE,
                    API_URL,
                    phaseCode + "_" + date
            ));
        }

        if (result.isEmpty()) {
            throw new IllegalArgumentException(
                    "Aucune donnée pour l'année " + year
            );
        }

        return result;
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
