package io.github.theusdev.imageliteapi.modules.images.service;

import io.github.theusdev.imageliteapi.modules.images.controller.ImageMapper;
import io.github.theusdev.imageliteapi.modules.images.domain.Image;
import io.github.theusdev.imageliteapi.modules.images.domain.ImageExtension;
import io.github.theusdev.imageliteapi.modules.images.domain.ImageService;
import io.github.theusdev.imageliteapi.modules.images.repository.ImageRepository;
import io.github.theusdev.imageliteapi.modules.users.domain.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

@RequiredArgsConstructor
@Service
public class ImageServiceImpl implements ImageService {

    private final ImageRepository imageRepository;
    private final ImageMapper imageMapper;

    @Override
    @Transactional
    public Image save(Image image) {
        return imageRepository.save(image);
    }

    @Override
    public Optional<Image> findById(String id) {
        return imageRepository.findById(id);
    }

    @Override
    public List<Image> search(ImageExtension extension, String query) {
        return imageRepository.findByExtensionAndNameOrTagsLike(extension, query);
    }

    @Override
    @Transactional
    public void deleteById(String id) {
        imageRepository.deleteById(id);
    }

    @Override
    @Transactional
    public void deleteAllByIds(List<String> ids) {
        imageRepository.deleteAllById(ids);
    }

    @Override
    @Transactional
    public Optional<Image> update(String id, String name, String tags) {
        return imageRepository.findById(id).map(image -> {
            image.setName(name);
            image.setTags(tags);
            return imageRepository.save(image);
        });
    }

    @Override
    @Transactional
    public Image salvar(MultipartFile file, String name, List<String> tags, User user) throws IOException {

        Image image = imageMapper.mapImageToImage(file, name, tags);
        image.setUploadedById(user.getId());
        imageRepository.save(image);

        return image;
    }
}
