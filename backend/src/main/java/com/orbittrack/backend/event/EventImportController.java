
package com.orbittrack.backend.event;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/events/import")
public class EventImportController {

    private final MoonPhasesImportService service;

    public EventImportController(MoonPhasesImportService service) {
        this.service = service;
    }

    @PostMapping("/moonphases")
    public ImportResponse importMoonPhases(
            @RequestParam int year) {
        return service.importYear(year);
    }
}
