package in.liton.security;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Component
public class JwtUtil {

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.expirationMs}")
    private long jwtExpirationMs;

    private Key getSigningKey() {
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    // ================= CREATE TOKEN =================
    public String generateToken(String email, String provider) {

        Date now = new Date();
        Date expiry = new Date(now.getTime() + jwtExpirationMs);

        return Jwts.builder()
                .setSubject(email)
                .addClaims(Map.of(
                        "provider", provider,
                        "type", "ACCESS"
                ))
                .setIssuedAt(now)
                .setExpiration(expiry)
                .signWith(getSigningKey())
                .compact();
    }

    // ================= VALIDATE =================
    public boolean validateToken(String token) {
        try {
            getClaims(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    // ================= CLAIMS =================
    public Claims getClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    public String getEmail(String token) {
        return getClaims(token).getSubject();
    }

    public String getProvider(String token) {
        return (String) getClaims(token).get("provider");
    }

    public Date getExpiration(String token) {
        return getClaims(token).getExpiration();
    }

    public long getExpirationMs() {
        return jwtExpirationMs;
    }
 // ===== Compatibility for old classes =====

 // used by JwtFilter
 public String getUsernameFromToken(String token) {
     return getEmail(token);
 }

 // used by normal login (LOCAL provider)
 public String generateToken(String email) {
     return generateToken(email, "LOCAL");
 }

 // optional but recommended
 public String getProviderFromToken(String token) {
     return getProvider(token);
 }
}