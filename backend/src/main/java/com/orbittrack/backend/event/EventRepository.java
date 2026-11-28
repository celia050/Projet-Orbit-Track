
package com.orbittrack.backend.event;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface EventRepository extends
        JpaRepository<Event, Long>,
        JpaSpecificationExecutor<Event> {

    boolean existsBySourceNameAndSourceEventId(
            String sourceName,
            String sourceEventId
    );
}
