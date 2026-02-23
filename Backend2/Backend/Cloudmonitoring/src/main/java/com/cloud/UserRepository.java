package com.cloud;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * Repository interface for User entity. Provides CRUD operations and custom queries.
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // Finds a user by their username. Used for login and registration checks.
    Optional<User> findByUsername(String username);

    // Finds a user by their email. Used for registration checks.
    Optional<User> findByEmail(String email);
}
