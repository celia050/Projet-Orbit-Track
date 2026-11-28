
package com.orbittrack.backend.event;

public record ImportResponse(
        String source,
        int year,
        int created,
        int skipped
) {
}
