package io.github.theusdev.imageliteapi.modules.images.domain;

import io.github.theusdev.imageliteapi.modules.images.domain.ImageExtension;
import io.github.theusdev.imageliteapi.modules.users.domain.User;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table
@EntityListeners(AuditingEntityListener.class)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Image {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column
    private String name;

    @Column
    private Long size;

    @Column
    @Enumerated(EnumType.STRING)
    private ImageExtension extension;

    @Column
    @CreatedDate
    private LocalDateTime uploadDate;

    @Column
    private String tags;

    @Column
    @Lob
    private byte[] file;

    @Column(name = "uploaded_by_id")
    private String uploadedById;

    public String getFileName() {
        return getName().concat(".").concat(getExtension().name());
    }
}
