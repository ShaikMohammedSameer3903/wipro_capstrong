package com.estatehub.property.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

/**
 * Validates and stores uploaded property images locally under ./uploads/properties/{propertyId}/.
 * Can be swapped cleanly for Cloudinary/S3 in production.
 */
@Service
public class ImageStorageService {

    public static final long MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp"
    );

    private final Path uploadRoot;

    public ImageStorageService(@Value("${estatehub.storage.upload-dir:uploads}") String uploadDir) {
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    public record StoredImage(String fileName, String contentType, long sizeBytes, String publicUrl) {
    }

    public StoredImage storePropertyImage(Long propertyId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Image file must not be empty.");
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new IllegalArgumentException("Image exceeds maximum allowed size of 5 MB.");
        }
        String contentType = file.getContentType() != null ? file.getContentType().toLowerCase() : "";
        if (!ALLOWED_CONTENT_TYPES.contains(contentType)) {
            throw new IllegalArgumentException("Only JPEG, PNG, and WebP images are supported.");
        }

        String extension = switch (contentType) {
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> ".jpg";
        };

        String safeFileName = UUID.randomUUID() + extension;
        Path propDir = uploadRoot.resolve("properties").resolve(String.valueOf(propertyId)).normalize();
        if (!propDir.startsWith(uploadRoot)) {
            throw new IllegalArgumentException("Invalid storage path.");
        }

        try {
            Files.createDirectories(propDir);
            Path target = propDir.resolve(safeFileName).normalize();
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            String url = "/api/properties/uploads/" + propertyId + "/" + safeFileName;
            return new StoredImage(safeFileName, contentType, file.getSize(), url);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store uploaded image.", ex);
        }
    }

    public Resource loadPropertyImage(Long propertyId, String fileName) {
        Path filePath = uploadRoot.resolve("properties")
                .resolve(String.valueOf(propertyId))
                .resolve(fileName)
                .normalize();

        if (!filePath.startsWith(uploadRoot) || !Files.exists(filePath)) {
            throw new IllegalArgumentException("Image not found.");
        }
        try {
            return new UrlResource(filePath.toUri());
        } catch (MalformedURLException ex) {
            throw new IllegalArgumentException("Invalid image path.", ex);
        }
    }
}
