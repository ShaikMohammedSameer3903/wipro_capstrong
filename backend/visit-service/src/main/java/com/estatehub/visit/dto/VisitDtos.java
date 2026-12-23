package com.estatehub.visit.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public final class VisitDtos {

    private VisitDtos() {
    }

    public record ScheduleVisitRequest(
            @NotNull(message = "Property ID is required.")
            Long propertyId,

            @NotBlank(message = "Property code is required.")
            @Size(max = 40)
            String propertyCode,

            @NotBlank(message = "Property title is required.")
            @Size(max = 200)
            String propertyTitle,

            @Size(max = 100)
            String propertyCity,

            @Size(max = 150)
            String propertyLocality,

            @NotNull(message = "Agent ID is required.")
            Long agentId,

            @NotBlank(message = "Agent name is required.")
            @Size(max = 120)
            String agentName,

            @Size(max = 255)
            String agentEmail,

            @Size(max = 120)
            String customerName,

            @Size(max = 30)
            String customerPhone,

            @NotNull(message = "Visit date is required.")
            LocalDate visitDate,

            @NotNull(message = "Start time is required.")
            LocalTime slotStart,

            @Size(max = 500)
            String customerNotes,

            @Size(max = 120)
            String idempotencyKey
    ) {
    }

    public record UpdateVisitStatusRequest(
            @NotBlank(message = "Status is required.")
            String status,

            @Size(max = 500)
            String agentNotes
    ) {
    }

    public record RescheduleVisitRequest(
            @NotNull(message = "New visit date is required.")
            LocalDate visitDate,

            @NotNull(message = "New start time is required.")
            LocalTime slotStart,

            @Size(max = 500)
            String notes
    ) {
    }

    public record CancelVisitRequest(
            @Size(max = 500)
            String reason
    ) {
    }

    public record TimeSlotResponse(
            LocalTime startTime,
            LocalTime endTime,
            boolean available,
            String reason
    ) {
    }

    public record AvailabilityRuleDto(
            @NotNull @Min(1) @Max(7)
            Integer dayOfWeek,

            @NotNull
            LocalTime startTime,

            @NotNull
            LocalTime endTime,

            @NotNull @Min(30) @Max(120)
            Integer slotDurationMinutes,

            boolean available
    ) {
    }

    public record UpdateAvailabilityRequest(
            @NotEmpty(message = "At least one availability rule is required.")
            @Valid
            List<AvailabilityRuleDto> rules
    ) {
    }

    public record VisitResponse(
            Long id,
            Long propertyId,
            String propertyCode,
            String propertyTitle,
            String propertyCity,
            String propertyLocality,
            Long customerId,
            String customerName,
            String customerEmail,
            String customerPhone,
            Long agentId,
            String agentName,
            String agentEmail,
            LocalDate visitDate,
            LocalTime slotStart,
            LocalTime slotEnd,
            String status,
            String customerNotes,
            String agentNotes,
            String cancellationReason,
            Instant createdAt,
            Instant updatedAt
    ) {
    }
}
