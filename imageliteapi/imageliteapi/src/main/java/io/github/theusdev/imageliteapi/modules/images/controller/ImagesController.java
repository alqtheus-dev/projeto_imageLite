package io.github.theusdev.imageliteapi.modules.images.controller;

import io.github.theusdev.imageliteapi.modules.images.controller.dto.ImageDTO;
import io.github.theusdev.imageliteapi.modules.images.controller.dto.ImageUpdateRequest;

import io.github.theusdev.imageliteapi.modules.images.domain.Image;
import io.github.theusdev.imageliteapi.modules.images.domain.ImageExtension;
import io.github.theusdev.imageliteapi.modules.images.domain.ImageService;
import io.github.theusdev.imageliteapi.modules.users.domain.User;
import io.github.theusdev.imageliteapi.modules.users.domain.UserService;
import io.github.theusdev.imageliteapi.modules.users.service.UserServiceImpl;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.io.IOException;
import java.net.URI;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/v1/images")
@RequiredArgsConstructor
public class ImagesController {

    private final ImageService imageService;
    private final UserService userService;
    private final ImageMapper imageMapper;

    @PostMapping
    public ResponseEntity save(
            @RequestParam("file") MultipartFile file,
            @RequestParam("name") String name,
            @RequestParam("tags") List<String> tags,
            @AuthenticationPrincipal UserDetails currentUser) throws IOException {

        log.info("Imagem recebida: {}, size: {}", file.getOriginalFilename(), file.getSize());

        User user =  userService.getByEmail(currentUser.getUsername());
        Image imageSaved = imageService.salvar(file, name, tags, user);
        URI imageUri = buildImageUrl(imageSaved);

        return ResponseEntity.created(imageUri).build();
    }

    @GetMapping("{id}")
    public ResponseEntity<byte[]> getImage(@PathVariable String id){

        var possibleImage = imageService.findById(id);
        if(possibleImage.isEmpty()){
            return ResponseEntity.notFound().build();
        }

        var image = possibleImage.get();

        HttpHeaders  headers = new HttpHeaders();
        headers.setContentType(image.getExtension().getMediaType());
        headers.setContentLength(image.getSize());
        headers.setContentDispositionFormData("inline; filename=\""+ image.getFileName() + "\"", image.getFileName());

        return new ResponseEntity<>(image.getFile(), headers, HttpStatus.OK);
    }

    @GetMapping
    public ResponseEntity<List<ImageDTO>> search(@RequestParam(value = "extension", required = false, defaultValue = "") String extension,
                                                 @RequestParam(value = "query", required = false) String query) {

        var result = imageService.search(ImageExtension.ofName(extension), query);

        var images = result.stream().map(image ->{
            var url = buildImageUrl(image);
            return imageMapper.imageToImageDTO(image, url.toString());
        }).collect(Collectors.toList());

        return ResponseEntity.ok(images);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        imageService.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> deleteMany(@RequestBody List<String> ids) {
        if (ids == null || ids.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        imageService.deleteAllByIds(ids);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<Void> update(@PathVariable String id, @RequestBody ImageUpdateRequest request) {
        return imageService.update(id, request.name(), request.tags()).isPresent()
                ? ResponseEntity.noContent().build()
                : ResponseEntity.notFound().build();
    }

    public URI buildImageUrl(Image  image)  {
        String imagePath = "/"+ image.getId();
        return ServletUriComponentsBuilder
                .fromCurrentRequestUri()
                .path(imagePath)
                .build()
                .toUri();
    }

}
