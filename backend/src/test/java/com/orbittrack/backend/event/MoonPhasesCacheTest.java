
package com.orbittrack.backend.event;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;

import java.time.Duration;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class MoonPhasesCacheTest {

    private StringRedisTemplate redis;
    private ValueOperations<String, String> operations;
    private MoonPhasesCache cache;

    @BeforeEach
    void setup() {
        redis = mock(StringRedisTemplate.class);

        @SuppressWarnings("unchecked")
        ValueOperations<String, String> mockOperations =
                mock(ValueOperations.class);

        operations = mockOperations;

        when(redis.opsForValue()).thenReturn(operations);

        cache = new MoonPhasesCache(redis);
    }

    @Test
    void cacheRecentRetourneLesDonnees() {
        when(operations.get("orbittrack:moonphases:fresh"))
                .thenReturn("{\"events\":[]}");

        assertEquals(
                "{\"events\":[]}",
                cache.getFresh()
        );
    }

    @Test
    void cacheSecoursRetourneLesDonnees() {
        when(operations.get("orbittrack:moonphases:backup"))
                .thenReturn("donnees-secours");

        assertEquals(
                "donnees-secours",
                cache.getBackup()
        );
    }

    @Test
    void cacheAbsentRetourneNull() {
        assertNull(cache.getFresh());
        assertNull(cache.getBackup());
    }

    @Test
    void sauvegardeLesDeuxCaches() {
        cache.save("json-test");

        verify(operations).set(
                "orbittrack:moonphases:fresh",
                "json-test",
                Duration.ofHours(12)
        );

        verify(operations).set(
                "orbittrack:moonphases:backup",
                "json-test",
                Duration.ofDays(30)
        );
    }

    @Test
    void erreurLectureRedisNeBloquePas() {
        when(operations.get("orbittrack:moonphases:fresh"))
                .thenThrow(new RuntimeException("Redis inaccessible"));

        assertNull(cache.getFresh());
    }

    @Test
    void erreurLectureSecoursNeBloquePas() {
        when(operations.get("orbittrack:moonphases:backup"))
                .thenThrow(new RuntimeException("Redis inaccessible"));

        assertNull(cache.getBackup());
    }

    @Test
    void erreurEcritureRedisNeBloquePas() {
        doThrow(new RuntimeException("Redis inaccessible"))
                .when(operations)
                .set(
                        "orbittrack:moonphases:backup",
                        "json-test",
                        Duration.ofDays(30)
                );

        assertDoesNotThrow(() -> cache.save("json-test"));
    }
}
