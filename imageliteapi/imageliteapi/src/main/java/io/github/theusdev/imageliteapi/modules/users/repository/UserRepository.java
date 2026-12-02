package io.github.theusdev.imageliteapi.modules.users.repository;

import io.github.theusdev.imageliteapi.modules.users.domain.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, String> {
    User findByEmail(String email);
}
