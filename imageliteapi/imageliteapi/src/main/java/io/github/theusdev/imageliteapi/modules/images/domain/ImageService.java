package io.github.theusdev.imageliteapi.modules.images.domain;

import io.github.theusdev.imageliteapi.modules.images.domain.Image;
import io.github.theusdev.imageliteapi.modules.images.domain.ImageExtension;
import io.github.theusdev.imageliteapi.modules.users.domain.User;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

public interface ImageService {
    Image save(Image image);

    Optional<Image> findById(String id);

    List<Image> search(ImageExtension extension, String query);

    void deleteById(String id);

    void deleteAllByIds(List<String> ids);

    Optional<Image> update(String id, String name, String tags);

    Image salvar(MultipartFile file, String name, List<String> tags, User user) throws IOException;
}
