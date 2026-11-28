package com.orbittrack.backend.planning;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.web.client.RestClient;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.time.Duration;
import java.util.Locale;

@RestController
public class WeatherController {
    private final StringRedisTemplate redis;
    private final RestClient client;
    public WeatherController(StringRedisTemplate redis, RestClient.Builder builder) {
        this.redis=redis; this.client=builder.build();
    }
    @GetMapping(value="/api/weather/locations", produces="application/json")
    public String locations(@RequestParam String q) {
        String query = q.strip();
        if (query.length() < 3 || query.length() > 150)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Recherche invalide");
        try {
            String result = client.get().uri("https://data.geopf.fr/geocodage/search?q={q}&limit=6&index=address", query)
                    .retrieve().body(String.class);
            if (result == null) throw new IllegalStateException("Réponse vide");
            return result;
        } catch (RuntimeException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Recherche de lieux indisponible", ex);
        }
    }

    @GetMapping(value="/api/weather",produces="application/json")
    public String forecast(@RequestParam double lat,@RequestParam double lon) {
        if(!Double.isFinite(lat)||!Double.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Coordonnées invalides");
        String key=String.format(Locale.ROOT,"orbittrack:weather:%.3f:%.3f",lat,lon);
        try { String cached=redis.opsForValue().get(key); if(cached!=null) return cached; }
        catch(RuntimeException ignored) { /* Le service reste utilisable sans cache. */ }
        String result;
        try {
            result=client.get().uri("https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&hourly=temperature_2m,relative_humidity_2m,precipitation,cloud_cover,wind_speed_10m,is_day&timezone=Europe/Paris&forecast_days=7",lat,lon)
                .retrieve().body(String.class);
            if(result==null) throw new IllegalStateException("Réponse vide");
        } catch(RuntimeException ex) { throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,"Prévisions indisponibles",ex); }
        try { redis.opsForValue().set(key,result,Duration.ofMinutes(30)); }
        catch(RuntimeException ignored) { /* Cache facultatif. */ }
        return result;
    }
}
