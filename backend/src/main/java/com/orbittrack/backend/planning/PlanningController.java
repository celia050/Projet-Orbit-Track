package com.orbittrack.backend.planning;
import com.orbittrack.backend.security.CurrentUser;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/me/calendar")
public class PlanningController {
    private final JdbcTemplate db;
    public PlanningController(JdbcTemplate db) { this.db = db; }
    public record Entry(Long eventId, @NotBlank @Size(max=200) String title,
                        @NotNull LocalDate day, @NotNull @Size(max=4000) String notes) {}
    @GetMapping
    public List<Map<String,Object>> list(@AuthenticationPrincipal Jwt jwt) {
        long user = CurrentUser.id(jwt);
        return db.queryForList("""
            SELECT c.id,c.event_id,COALESCE(e.name,c.title) AS title,
              TO_CHAR(COALESCE((e.start_at AT TIME ZONE 'Europe/Paris')::date,c.day),'YYYY-MM-DD') AS day,
              c.notes,e.latitude,e.longitude,e.status,'PERSONAL' AS kind
            FROM personal_calendar c LEFT JOIN events e ON e.id=c.event_id WHERE c.user_id=?
            UNION ALL
            SELECT -p.id,e.id,e.name,TO_CHAR((e.start_at AT TIME ZONE 'Europe/Paris')::date,'YYYY-MM-DD'),
              '',e.latitude,e.longitude,e.status,'OUTING'
            FROM participation p JOIN events e ON e.id=p.event_id
            WHERE p.user_id=? AND p.status='ACTIVE' AND NOT EXISTS
              (SELECT 1 FROM personal_calendar c WHERE c.user_id=p.user_id AND c.event_id=e.id)
            ORDER BY day,id
            """,user,user);
    }
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public void create(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody Entry entry) {
        if (entry.eventId()!=null && Boolean.FALSE.equals(db.queryForObject(
            "SELECT EXISTS(SELECT 1 FROM events WHERE id=?)",Boolean.class,entry.eventId())))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Phénomène introuvable");
        db.update("INSERT INTO personal_calendar(user_id,event_id,title,day,notes) VALUES (?,?,?,?,?) ON CONFLICT(user_id,event_id) DO NOTHING",
            CurrentUser.id(jwt),entry.eventId(),entry.title(),entry.day(),entry.notes());
    }
    @PutMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void update(@AuthenticationPrincipal Jwt jwt,@PathVariable long id,@Valid @RequestBody Entry entry) {
        requireChanged(db.update("UPDATE personal_calendar SET title=?,day=?,notes=? WHERE id=? AND user_id=?",
            entry.title(),entry.day(),entry.notes(),id,CurrentUser.id(jwt)));
    }
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Jwt jwt,@PathVariable long id) {
        requireChanged(db.update("DELETE FROM personal_calendar WHERE id=? AND user_id=?",id,CurrentUser.id(jwt)));
    }
    private static void requireChanged(int count) {
        if(count==0) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Entrée introuvable");
    }
}
