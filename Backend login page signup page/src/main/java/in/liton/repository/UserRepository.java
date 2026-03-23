package in.liton.repository;

import in.liton.entity.User;
import in.liton.entity.AuthProvider;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {

    // Normal login
    boolean existsByEmail(String email);
    Optional<User> findByEmail(String email);

    // SSO login (Google / Microsoft)
    Optional<User> findByProviderAndProviderId(AuthProvider provider, String providerId);

    // Useful for linking accounts
    Optional<User> findByEmailAndProvider(String email, AuthProvider provider);
}