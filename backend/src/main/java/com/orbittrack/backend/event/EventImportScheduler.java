
package com.orbittrack.backend.event;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Year;
import java.time.ZoneOffset;

@Component
@EnableScheduling
public class EventImportScheduler {

    private static final Logger log =
            LoggerFactory.getLogger(EventImportScheduler.class);

    private final MoonPhasesImportService service;

    public EventImportScheduler(MoonPhasesImportService service) {
        this.service = service;
    }

    @Scheduled(cron = "0 0 6 * * *", zone = "UTC")
    public void synchronize() {

        int year = Year.now(ZoneOffset.UTC).getValue();

        for (int y = year; y <= Math.min(year + 1, 2035); y++) {
            try {
                ImportResponse result = service.importYear(y);

                log.info(
                        "MoonPhases {} : {} créés, {} ignorés",
                        y,
                        result.created(),
                        result.skipped()
                );
            } catch (Exception ex) {
                log.error(
                        "Échec import MoonPhases {} : {}",
                        y,
                        ex.getMessage()
                );
            }
        }
    }
}
