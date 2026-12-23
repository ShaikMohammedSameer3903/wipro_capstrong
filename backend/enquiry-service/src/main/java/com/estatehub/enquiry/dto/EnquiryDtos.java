package com.estatehub.enquiry.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.util.List;

public record EnquiryDtos() {

    public record CreateEnquiryRequest(
            @NotNull(message = "Property ID is required") Long propertyId,
            @NotBlank(message = "Property code is required") String propertyCode,
            @NotBlank(message = "Property title is required") String propertyTitle,
            @NotNull(message = "Agent ID is required") Long agentId,
            @NotBlank(message = "Agent name is required") String agentName,
            String agentEmail,
            @NotBlank(message = "Your name is required") String customerName,
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email") String customerEmail,
            @NotBlank(message = "Phone number is required") String customerPhone,
            @NotBlank(message = "Enquiry message is required") String message,
            String idempotencyKey
    ) {}

    public record EnquiryResponseDto(
            Long id,
            Long responderId,
            String responderName,
            String responderRole,
            String responseText,
            Instant createdAt
    ) {}

    public record EnquiryDto(
            Long id,
            Long propertyId,
            String propertyCode,
            String propertyTitle,
            Long customerId,
            String customerName,
            String customerEmail,
            String customerPhone,
            Long agentId,
            String agentName,
            String message,
            String status,
            Instant createdAt,
            Instant updatedAt,
            List<EnquiryResponseDto> responses
    ) {}

    public record UpdateEnquiryStatusRequest(
            @NotBlank(message = "Status is required") String status,
            String responseText
    ) {}

    public record CreateReplyRequest(
            @NotBlank(message = "Message is required") String responseText
    ) {}
}
