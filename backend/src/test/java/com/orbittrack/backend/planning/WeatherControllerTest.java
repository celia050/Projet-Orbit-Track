package com.orbittrack.backend.planning;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;

class WeatherControllerTest {

    private final StringRedisTemplate redis =
        mock(StringRedisTemplate.class);

    @SuppressWarnings("unchecked")
    private final ValueOperations<String, String> cache =
        mock(ValueOperations.class);

    private final RestClient client =
        mock(RestClient.class, RETURNS_DEEP_STUBS);

    private final RestClient.Builder builder =
        mock(RestClient.Builder.class);

    private WeatherController controller;

    private static final String KEY =
        "orbittrack:weather:48.800:2.300";

    private static final String FORECAST =
        "{\"hourly\":{\"cloud_cover\":[10]}}";

    @BeforeEach
    void setup() {
        when(builder.build()).thenReturn(client);
        when(redis.opsForValue()).thenReturn(cache);
        controller = new WeatherController(redis, builder);
    }

    private void mockForecast(String result) {
        when(client.get()
            .uri(anyString(), eq(48.8), eq(2.3))
            .retrieve().body(String.class))
            .thenReturn(result);
    }

    @Test
    void utiliseLesPrevisionsEnCache() {
        when(cache.get(KEY)).thenReturn(FORECAST);

        assertEquals(FORECAST, controller.forecast(48.8, 2.3));

        verifyNoInteractions(client);
    }

    @Test
    void recupereEtMetEnCacheLesPrevisions() {
        mockForecast(FORECAST);

        assertEquals(FORECAST, controller.forecast(48.8, 2.3));

        verify(cache).set(KEY, FORECAST, Duration.ofMinutes(30));
    }

    @Test
    void fonctionneSansRedis() {
        when(redis.opsForValue())
            .thenThrow(new IllegalStateException("Redis indisponible"));

        mockForecast(FORECAST);

        assertEquals(FORECAST, controller.forecast(48.8, 2.3));
    }

    @Test
    void refuseUneLatitudeInvalide() {
        var exception = assertThrows(
            ResponseStatusException.class,
            () -> controller.forecast(91, 2.3)
        );

        assertEquals(400, exception.getStatusCode().value());
    }

    @Test
    void refuseUneLongitudeInvalide() {
        var exception = assertThrows(
            ResponseStatusException.class,
            () -> controller.forecast(48.8, 181)
        );

        assertEquals(400, exception.getStatusCode().value());
    }

    @Test
    void refuseDesCoordonneesNonFinies() {
        var exception = assertThrows(
            ResponseStatusException.class,
            () -> controller.forecast(Double.NaN, 2.3)
        );

        assertEquals(400, exception.getStatusCode().value());
    }

    @Test
    void gereUneReponseMeteoVide() {
        mockForecast(null);

        var exception = assertThrows(
            ResponseStatusException.class,
            () -> controller.forecast(48.8, 2.3)
        );

        assertEquals(502, exception.getStatusCode().value());
    }

    @Test
    void rechercheUneAdresse() {
        String result = "{\"features\":[]}";

        when(client.get()
            .uri(anyString(), eq("Paris"))
            .retrieve().body(String.class))
            .thenReturn(result);

        assertEquals(result, controller.locations(" Paris "));
    }

    @Test
    void refuseUneRechercheTropCourte() {
        var exception = assertThrows(
            ResponseStatusException.class,
            () -> controller.locations("Pa")
        );

        assertEquals(400, exception.getStatusCode().value());
    }

    @Test
    void refuseUneRechercheTropLongue() {
        var exception = assertThrows(
            ResponseStatusException.class,
            () -> controller.locations("a".repeat(151))
        );

        assertEquals(400, exception.getStatusCode().value());
    }

    @Test
    void gereUneErreurDeGeocodage() {
        when(client.get()
            .uri(anyString(), eq("Paris"))
            .retrieve().body(String.class))
            .thenThrow(new IllegalStateException("API indisponible"));

        var exception = assertThrows(
            ResponseStatusException.class,
            () -> controller.locations("Paris")
        );

        assertEquals(502, exception.getStatusCode().value());
    }

    @Test
    void gereUneReponseDeGeocodageVide() {
        when(client.get()
            .uri(anyString(), eq("Paris"))
            .retrieve().body(String.class))
            .thenReturn(null);

        var exception = assertThrows(
            ResponseStatusException.class,
            () -> controller.locations("Paris")
        );

        assertEquals(502, exception.getStatusCode().value());
    }
}
