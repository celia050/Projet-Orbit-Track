
package com.orbittrack.backend.event;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

import java.time.Duration;

@Component
public class MoonPhasesCache {

    private static final Logger log =
            LoggerFactory.getLogger(MoonPhasesCache.class);

    private static final String FRESH =
            "orbittrack:moonphases:fresh";

    private static final String BACKUP =
            "orbittrack:moonphases:backup";

    private final StringRedisTemplate redis;

    public MoonPhasesCache(StringRedisTemplate redis) {
        this.redis = redis;
    }

    public String getFresh() {
        return read(FRESH);
    }

    public String getBackup() {
        return read(BACKUP);
    }

    public void save(String json) {
        try {
            redis.opsForValue().set(
                    BACKUP, json, Duration.ofDays(30)
            );
            redis.opsForValue().set(
                    FRESH, json, Duration.ofHours(12)
            );
        } catch (RuntimeException ex) {
            log.warn("Cache Redis indisponible : {}",
                    ex.getMessage());
        }
    }

    private String read(String key) {
        try {
            return redis.opsForValue().get(key);
        } catch (RuntimeException ex) {
            log.warn("Lecture Redis impossible : {}",
                    ex.getMessage());
            return null;
        }
    }
}
