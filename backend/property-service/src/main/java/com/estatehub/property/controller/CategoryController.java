package com.estatehub.property.controller;

import com.estatehub.property.model.PropertyCategory;
import com.estatehub.property.repository.PropertyCategoryRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.NoSuchElementException;

@RestController
public class CategoryController {

    private final PropertyCategoryRepository categoryRepository;

    public CategoryController(PropertyCategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public record CategoryRequest(
            @NotBlank @Size(max = 40) String code,
            @NotBlank @Size(max = 80) String name,
            @Size(max = 255) String description,
            Integer displayOrder,
            Boolean active
    ) {
    }

    @GetMapping("/api/categories")
    public ResponseEntity<List<PropertyCategory>> listPublicCategories() {
        return ResponseEntity.ok(categoryRepository.findByActiveTrueOrderByDisplayOrderAsc());
    }

    @GetMapping("/api/admin/categories")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<PropertyCategory>> listAdminCategories() {
        return ResponseEntity.ok(categoryRepository.findAllByOrderByDisplayOrderAscIdAsc());
    }

    @PostMapping("/api/admin/categories")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PropertyCategory> createCategory(@Valid @RequestBody CategoryRequest request) {
        String normalizedCode = request.code().trim().toUpperCase().replace(' ', '_');
        if (categoryRepository.findByCodeIgnoreCase(normalizedCode).isPresent()) {
            throw new IllegalArgumentException("Category code already exists: " + normalizedCode);
        }
        PropertyCategory category = new PropertyCategory();
        category.setCode(normalizedCode);
        category.setName(request.name().trim());
        category.setDescription(request.description() != null ? request.description().trim() : null);
        category.setDisplayOrder(request.displayOrder() != null ? request.displayOrder() : 10);
        category.setActive(request.active() == null || request.active());
        return ResponseEntity.status(HttpStatus.CREATED).body(categoryRepository.save(category));
    }

    @PutMapping("/api/admin/categories/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PropertyCategory> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody CategoryRequest request
    ) {
        PropertyCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Category not found."));
        category.setCode(request.code().trim().toUpperCase().replace(' ', '_'));
        category.setName(request.name().trim());
        category.setDescription(request.description() != null ? request.description().trim() : null);
        if (request.displayOrder() != null) {
            category.setDisplayOrder(request.displayOrder());
        }
        if (request.active() != null) {
            category.setActive(request.active());
        }
        return ResponseEntity.ok(categoryRepository.save(category));
    }

    @DeleteMapping("/api/admin/categories/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        PropertyCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Category not found."));
        categoryRepository.delete(category);
        return ResponseEntity.noContent().build();
    }
}
