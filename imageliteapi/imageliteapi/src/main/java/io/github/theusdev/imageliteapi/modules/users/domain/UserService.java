package io.github.theusdev.imageliteapi.modules.users.domain;

import io.github.theusdev.imageliteapi.modules.images.domain.Image;
import io.github.theusdev.imageliteapi.modules.users.domain.AccessToken;
import io.github.theusdev.imageliteapi.modules.users.domain.User;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface UserService {
    User getByEmail(String email);
    User save(User user);
    AccessToken authenticate(String email, String password);
}
