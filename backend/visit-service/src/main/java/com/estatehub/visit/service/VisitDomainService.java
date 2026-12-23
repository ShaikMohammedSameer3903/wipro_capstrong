package com.estatehub.visit.service;

import com.estatehub.visit.dto.VisitDtos.AvailabilityRuleDto;
import com.estatehub.visit.dto.VisitDtos.CancelVisitRequest;
import com.estatehub.visit.dto.VisitDtos.RescheduleVisitRequest;
import com.estatehub.visit.dto.VisitDtos.ScheduleVisitRequest;
import com.estatehub.visit.dto.VisitDtos.TimeSlotResponse;
import com.estatehub.visit.dto.VisitDtos.UpdateAvailabilityRequest;
import com.estatehub.visit.dto.VisitDtos.UpdateVisitStatusRequest;
import com.estatehub.visit.dto.VisitDtos.VisitResponse;
import com.estatehub.visit.model.AgentAvailability;
import com.estatehub.visit.model.VisitAppointment;
import com.estatehub.visit.repository.AgentAvailabilityRepository;
import com.estatehub.visit.repository.VisitAppointmentRepository;
import com.estatehub.visit.security.JwtAuthenticationFilter.AuthenticatedPrincipal;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class VisitDomainService {

    private static final Set<String> ACTIVE_SLOT_STATUSES = Set.of("REQUESTED", "CONFIRMED", "RESCHEDULED");
    private static final Set<String> AGENT_MUTABLE_STATUSES = Set.of("CONFIRMED", "REJECTED", "COMPLETED");

    private final VisitAppointmentRepository visitRepository;
    private final AgentAvailabilityRepository availabilityRepository;
    private final NotificationClient notificationClient;

    public VisitDomainService(
            VisitAppointmentRepository visitRepository,
            AgentAvailabilityRepository availabilityRepository,
            NotificationClient notificationClient
    ) {
        this.visitRepository = visitRepository;
        this.availabilityRepository = availabilityRepository;
        this.notificationClient = notificationClient;
    }

    @Transactional(readOnly = true)
    public List<TimeSlotResponse> getAvailableSlots(Long agentId, Long propertyId, LocalDate date) {
        if (date.isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("Appointments cannot be scheduled in the past.");
        }

        AvailabilityRuleDto rule = getEffectiveRule(agentId, date.getDayOfWeek().getValue());
        if (!rule.available()) {
            return List.of();
        }

        Set<LocalTime> agentBusyStarts = visitRepository
                .findByAgentIdAndVisitDateAndStatusIn(agentId, date, ACTIVE_SLOT_STATUSES)
                .stream()
                .map(VisitAppointment::getSlotStart)
                .collect(Collectors.toSet());

        Set<LocalTime> propertyBusyStarts = visitRepository
                .findByPropertyIdAndVisitDateAndStatusIn(propertyId, date, ACTIVE_SLOT_STATUSES)
                .stream()
                .map(VisitAppointment::getSlotStart)
                .collect(Collectors.toSet());

        LocalDate today = LocalDate.now();
        LocalTime now = LocalTime.now();
        int stepMinutes = rule.slotDurationMinutes();

        List<TimeSlotResponse> slots = new ArrayList<>();
        LocalTime cursor = rule.startTime();
        while (!cursor.plusMinutes(stepMinutes).isAfter(rule.endTime())) {
            LocalTime slotEnd = cursor.plusMinutes(stepMinutes);
            boolean available = true;
            String reason = null;

            if (date.equals(today) && !cursor.isAfter(now)) {
                available = false;
                reason = "Past time slot";
            } else if (agentBusyStarts.contains(cursor)) {
                available = false;
                reason = "Agent booked";
            } else if (propertyBusyStarts.contains(cursor)) {
                available = false;
                reason = "Property booked";
            }

            slots.add(new TimeSlotResponse(cursor, slotEnd, available, reason));
            cursor = slotEnd;
        }
        return slots;
    }

    @Transactional
    public VisitResponse scheduleVisit(AuthenticatedPrincipal principal, ScheduleVisitRequest request) {
        if (request.idempotencyKey() != null && !request.idempotencyKey().isBlank()) {
            var existing = visitRepository.findByIdempotencyKey(request.idempotencyKey().trim());
            if (existing.isPresent()) {
                return toResponse(existing.get());
            }
        }

        validateNotPast(request.visitDate(), request.slotStart());
        AvailabilityRuleDto rule = getEffectiveRule(request.agentId(), request.visitDate().getDayOfWeek().getValue());
        LocalTime slotEnd = validateWithinAvailabilityWindow(rule, request.slotStart());

        String agentLock = buildAgentLock(request.agentId(), request.visitDate(), request.slotStart());
        String propertyLock = buildPropertyLock(request.propertyId(), request.visitDate(), request.slotStart());

        ensureNoSlotConflict(agentLock, propertyLock, -1L);

        VisitAppointment visit = new VisitAppointment();
        visit.setPropertyId(request.propertyId());
        visit.setPropertyCode(request.propertyCode().trim());
        visit.setPropertyTitle(request.propertyTitle().trim());
        visit.setPropertyCity(blankToNull(request.propertyCity()));
        visit.setPropertyLocality(blankToNull(request.propertyLocality()));

        visit.setCustomerId(principal.userId());
        visit.setCustomerName(
                request.customerName() != null && !request.customerName().isBlank()
                        ? request.customerName().trim()
                        : fallbackName(principal)
        );
        visit.setCustomerEmail(principal.email() != null ? principal.email() : "customer@estatehub.local");
        visit.setCustomerPhone(blankToNull(request.customerPhone()));

        visit.setAgentId(request.agentId());
        visit.setAgentName(request.agentName().trim());
        visit.setAgentEmail(blankToNull(request.agentEmail()));

        visit.setVisitDate(request.visitDate());
        visit.setSlotStart(request.slotStart());
        visit.setSlotEnd(slotEnd);
        visit.setStatus("REQUESTED");
        visit.setCustomerNotes(blankToNull(request.customerNotes()));
        visit.setIdempotencyKey(blankToNull(request.idempotencyKey()));
        visit.setActiveAgentSlotLock(agentLock);
        visit.setActivePropertySlotLock(propertyLock);

        VisitAppointment saved = visitRepository.save(visit);

        notificationClient.sendVisitNotification(
                saved.getAgentId(),
                saved.getAgentEmail(),
                "AGENT",
                "VISIT_REQUEST",
                "New Site Visit Request: " + saved.getPropertyCode(),
                saved.getCustomerName() + " requested a visit for " + saved.getPropertyTitle()
                        + " on " + saved.getVisitDate() + " at " + saved.getSlotStart() + ".",
                saved.getId(),
                "/agent/visits",
                "visit-req-agent-" + saved.getId()
        );

        notificationClient.sendVisitNotification(
                saved.getCustomerId(),
                saved.getCustomerEmail(),
                "CUSTOMER",
                "VISIT_REQUEST",
                "Site Visit Requested: " + saved.getPropertyCode(),
                "Your request to visit " + saved.getPropertyTitle() + " on " + saved.getVisitDate()
                        + " at " + saved.getSlotStart() + " has been sent to " + saved.getAgentName() + ".",
                saved.getId(),
                "/customer/visits",
                "visit-req-cust-" + saved.getId()
        );

        return toResponse(saved);
    }

    @Transactional
    public VisitResponse updateStatus(Long id, AuthenticatedPrincipal principal, UpdateVisitStatusRequest request) {
        VisitAppointment visit = visitRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Visit appointment not found."));

        if (!isAssignedAgent(visit, principal) && !principal.hasRole("ADMIN")) {
            throw new AccessDeniedException("Only the assigned agent can confirm, reject, or complete this visit.");
        }

        String nextStatus = request.status().trim().toUpperCase();
        if (!AGENT_MUTABLE_STATUSES.contains(nextStatus)) {
            throw new IllegalArgumentException("Allowed statuses: CONFIRMED, REJECTED, COMPLETED.");
        }

        if ("CANCELLED".equals(visit.getStatus()) || "REJECTED".equals(visit.getStatus())) {
            throw new IllegalStateException("Cannot update a visit that is already cancelled or rejected.");
        }

        visit.setStatus(nextStatus);
        if (request.agentNotes() != null) {
            visit.setAgentNotes(blankToNull(request.agentNotes()));
        }

        if ("REJECTED".equals(nextStatus) || "COMPLETED".equals(nextStatus)) {
            visit.setActiveAgentSlotLock(null);
            visit.setActivePropertySlotLock(null);
        }

        VisitAppointment saved = visitRepository.save(visit);

        String category = switch (nextStatus) {
            case "CONFIRMED" -> "VISIT_CONFIRMATION";
            case "REJECTED" -> "VISIT_REJECTION";
            default -> "VISIT_REMINDER";
        };
        String title = switch (nextStatus) {
            case "CONFIRMED" -> "Site Visit Confirmed: " + saved.getPropertyCode();
            case "REJECTED" -> "Site Visit Declined: " + saved.getPropertyCode();
            default -> "Site Visit Completed: " + saved.getPropertyCode();
        };
        String message = switch (nextStatus) {
            case "CONFIRMED" -> saved.getAgentName() + " confirmed your site visit for "
                    + saved.getPropertyTitle() + " on " + saved.getVisitDate() + " at " + saved.getSlotStart() + ".";
            case "REJECTED" -> saved.getAgentName() + " could not accommodate the requested slot for "
                    + saved.getPropertyTitle() + "."
                    + (saved.getAgentNotes() != null ? " Note: " + saved.getAgentNotes() : "");
            default -> "Your site visit for " + saved.getPropertyTitle() + " is marked as completed.";
        };

        notificationClient.sendVisitNotification(
                saved.getCustomerId(),
                saved.getCustomerEmail(),
                "CUSTOMER",
                category,
                title,
                message,
                saved.getId(),
                "/customer/visits",
                "visit-status-" + saved.getId() + "-" + nextStatus + "-v" + saved.getVersion()
        );

        return toResponse(saved);
    }

    @Transactional
    public VisitResponse rescheduleVisit(Long id, AuthenticatedPrincipal principal, RescheduleVisitRequest request) {
        VisitAppointment visit = visitRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Visit appointment not found."));

        boolean isCustomerOwner = visit.getCustomerId().equals(principal.userId());
        boolean isAssignedAgent = isAssignedAgent(visit, principal);
        if (!isCustomerOwner && !isAssignedAgent && !principal.hasRole("ADMIN")) {
            throw new AccessDeniedException("You are not authorized to reschedule this visit.");
        }

        if ("CANCELLED".equals(visit.getStatus()) || "REJECTED".equals(visit.getStatus()) || "COMPLETED".equals(visit.getStatus())) {
            throw new IllegalStateException("Closed visits cannot be rescheduled.");
        }

        validateNotPast(request.visitDate(), request.slotStart());
        AvailabilityRuleDto rule = getEffectiveRule(visit.getAgentId(), request.visitDate().getDayOfWeek().getValue());
        LocalTime slotEnd = validateWithinAvailabilityWindow(rule, request.slotStart());

        String agentLock = buildAgentLock(visit.getAgentId(), request.visitDate(), request.slotStart());
        String propertyLock = buildPropertyLock(visit.getPropertyId(), request.visitDate(), request.slotStart());
        ensureNoSlotConflict(agentLock, propertyLock, visit.getId());

        visit.setVisitDate(request.visitDate());
        visit.setSlotStart(request.slotStart());
        visit.setSlotEnd(slotEnd);
        visit.setStatus("RESCHEDULED");
        visit.setActiveAgentSlotLock(agentLock);
        visit.setActivePropertySlotLock(propertyLock);

        if (request.notes() != null && !request.notes().isBlank()) {
            if (isAssignedAgent) {
                visit.setAgentNotes(request.notes().trim());
            } else {
                visit.setCustomerNotes(request.notes().trim());
            }
        }

        VisitAppointment saved = visitRepository.save(visit);

        Long targetUserId = isAssignedAgent ? saved.getCustomerId() : saved.getAgentId();
        String targetEmail = isAssignedAgent ? saved.getCustomerEmail() : saved.getAgentEmail();
        String targetRole = isAssignedAgent ? "CUSTOMER" : "AGENT";
        String targetUrl = isAssignedAgent ? "/customer/visits" : "/agent/visits";

        notificationClient.sendVisitNotification(
                targetUserId,
                targetEmail,
                targetRole,
                "VISIT_RESCHEDULE",
                "Site Visit Rescheduled: " + saved.getPropertyCode(),
                "Appointment for " + saved.getPropertyTitle() + " was rescheduled to "
                        + saved.getVisitDate() + " at " + saved.getSlotStart() + ".",
                saved.getId(),
                targetUrl,
                "visit-resched-" + saved.getId() + "-" + saved.getVisitDate() + "-" + saved.getSlotStart()
        );

        return toResponse(saved);
    }

    @Transactional
    public VisitResponse cancelVisit(Long id, AuthenticatedPrincipal principal, CancelVisitRequest request) {
        VisitAppointment visit = visitRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Visit appointment not found."));

        boolean isCustomerOwner = visit.getCustomerId().equals(principal.userId());
        boolean isAssignedAgent = isAssignedAgent(visit, principal);
        if (!isCustomerOwner && !isAssignedAgent && !principal.hasRole("ADMIN")) {
            throw new AccessDeniedException("You are not authorized to cancel this visit.");
        }

        if ("CANCELLED".equals(visit.getStatus()) || "REJECTED".equals(visit.getStatus()) || "COMPLETED".equals(visit.getStatus())) {
            throw new IllegalStateException("This visit is already closed.");
        }

        visit.setStatus("CANCELLED");
        visit.setCancellationReason(request != null ? blankToNull(request.reason()) : null);
        visit.setActiveAgentSlotLock(null);
        visit.setActivePropertySlotLock(null);

        VisitAppointment saved = visitRepository.save(visit);

        Long targetUserId = isAssignedAgent ? saved.getCustomerId() : saved.getAgentId();
        String targetEmail = isAssignedAgent ? saved.getCustomerEmail() : saved.getAgentEmail();
        String targetRole = isAssignedAgent ? "CUSTOMER" : "AGENT";
        String targetUrl = isAssignedAgent ? "/customer/visits" : "/agent/visits";

        notificationClient.sendVisitNotification(
                targetUserId,
                targetEmail,
                targetRole,
                "VISIT_CANCELLATION",
                "Site Visit Cancelled: " + saved.getPropertyCode(),
                "Site visit for " + saved.getPropertyTitle() + " on " + saved.getVisitDate()
                        + " at " + saved.getSlotStart() + " was cancelled.",
                saved.getId(),
                targetUrl,
                "visit-cancel-" + saved.getId()
        );

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<VisitResponse> getCustomerVisits(Long customerId) {
        return visitRepository.findByCustomerIdOrderByVisitDateDescSlotStartDesc(customerId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<VisitResponse> getAgentVisits(AuthenticatedPrincipal principal) {
        return visitRepository.findForAgent(principal.userId(), principal.email()).stream()
                .map(this::toResponse)
                .toList();
    }

    private boolean isAssignedAgent(VisitAppointment visit, AuthenticatedPrincipal principal) {
        if (visit.getAgentId().equals(principal.userId())) {
            return true;
        }
        return visit.getAgentEmail() != null
                && principal.email() != null
                && visit.getAgentEmail().equalsIgnoreCase(principal.email());
    }

    @Transactional(readOnly = true)
    public List<VisitResponse> getAllVisitsForAdmin() {
        return visitRepository.findAllByOrderByVisitDateDescSlotStartDesc().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AvailabilityRuleDto> getAgentAvailability(Long agentId) {
        Map<Integer, AgentAvailability> stored = availabilityRepository.findByAgentIdOrderByDayOfWeekAsc(agentId)
                .stream()
                .collect(Collectors.toMap(AgentAvailability::getDayOfWeek, a -> a));

        List<AvailabilityRuleDto> result = new ArrayList<>();
        for (int day = 1; day <= 7; day++) {
            AgentAvailability existing = stored.get(day);
            if (existing != null) {
                result.add(new AvailabilityRuleDto(
                        existing.getDayOfWeek(),
                        existing.getStartTime(),
                        existing.getEndTime(),
                        existing.getSlotDurationMinutes(),
                        existing.isAvailable()
                ));
            } else {
                result.add(defaultRuleForDay(day));
            }
        }
        return result;
    }

    @Transactional
    public List<AvailabilityRuleDto> updateAgentAvailability(Long agentId, UpdateAvailabilityRequest request) {
        for (AvailabilityRuleDto dto : request.rules()) {
            if (!dto.endTime().isAfter(dto.startTime())) {
                throw new IllegalArgumentException("End time must be after start time for day " + dto.dayOfWeek() + ".");
            }
            AgentAvailability entity = availabilityRepository.findByAgentIdAndDayOfWeek(agentId, dto.dayOfWeek())
                    .orElseGet(() -> {
                        AgentAvailability created = new AgentAvailability();
                        created.setAgentId(agentId);
                        created.setDayOfWeek(dto.dayOfWeek());
                        return created;
                    });
            entity.setStartTime(dto.startTime());
            entity.setEndTime(dto.endTime());
            entity.setSlotDurationMinutes(dto.slotDurationMinutes());
            entity.setAvailable(dto.available());
            availabilityRepository.save(entity);
        }
        return getAgentAvailability(agentId);
    }

    private AvailabilityRuleDto getEffectiveRule(Long agentId, int dayOfWeek) {
        return availabilityRepository.findByAgentIdAndDayOfWeek(agentId, dayOfWeek)
                .map(a -> new AvailabilityRuleDto(
                        a.getDayOfWeek(),
                        a.getStartTime(),
                        a.getEndTime(),
                        a.getSlotDurationMinutes(),
                        a.isAvailable()
                ))
                .orElseGet(() -> defaultRuleForDay(dayOfWeek));
    }

    private AvailabilityRuleDto defaultRuleForDay(int dayOfWeek) {
        if (dayOfWeek == 7) {
            return new AvailabilityRuleDto(7, LocalTime.of(10, 0), LocalTime.of(14, 0), 60, false);
        }
        if (dayOfWeek == 6) {
            return new AvailabilityRuleDto(6, LocalTime.of(9, 0), LocalTime.of(17, 0), 60, true);
        }
        return new AvailabilityRuleDto(dayOfWeek, LocalTime.of(9, 0), LocalTime.of(18, 0), 60, true);
    }

    private void validateNotPast(LocalDate date, LocalTime startTime) {
        LocalDate today = LocalDate.now();
        if (date.isBefore(today) || (date.equals(today) && !startTime.isAfter(LocalTime.now()))) {
            throw new IllegalArgumentException("Appointments cannot be scheduled in the past.");
        }
    }

    private LocalTime validateWithinAvailabilityWindow(AvailabilityRuleDto rule, LocalTime slotStart) {
        if (!rule.available()) {
            throw new IllegalArgumentException("The selected day is unavailable for site visits.");
        }
        LocalTime slotEnd = slotStart.plusMinutes(rule.slotDurationMinutes());
        if (slotStart.isBefore(rule.startTime()) || slotEnd.isAfter(rule.endTime())) {
            throw new IllegalArgumentException("Selected time slot falls outside the agent's working hours.");
        }
        return slotEnd;
    }

    private void ensureNoSlotConflict(String agentLock, String propertyLock, Long currentVisitId) {
        if (visitRepository.existsByActiveAgentSlotLockAndIdNot(agentLock, currentVisitId)) {
            throw new IllegalStateException("This agent already has another appointment scheduled in that time slot.");
        }
        if (visitRepository.existsByActivePropertySlotLockAndIdNot(propertyLock, currentVisitId)) {
            throw new IllegalStateException("Another visit is already scheduled for this property at the selected time.");
        }
    }

    private String buildAgentLock(Long agentId, LocalDate date, LocalTime slotStart) {
        return agentId + "|" + date + "|" + slotStart;
    }

    private String buildPropertyLock(Long propertyId, LocalDate date, LocalTime slotStart) {
        return propertyId + "|" + date + "|" + slotStart;
    }

    private VisitResponse toResponse(VisitAppointment v) {
        return new VisitResponse(
                v.getId(),
                v.getPropertyId(),
                v.getPropertyCode(),
                v.getPropertyTitle(),
                v.getPropertyCity(),
                v.getPropertyLocality(),
                v.getCustomerId(),
                v.getCustomerName(),
                v.getCustomerEmail(),
                v.getCustomerPhone(),
                v.getAgentId(),
                v.getAgentName(),
                v.getAgentEmail(),
                v.getVisitDate(),
                v.getSlotStart(),
                v.getSlotEnd(),
                v.getStatus(),
                v.getCustomerNotes(),
                v.getAgentNotes(),
                v.getCancellationReason(),
                v.getCreatedAt(),
                v.getUpdatedAt()
        );
    }

    private String fallbackName(AuthenticatedPrincipal principal) {
        return principal.username() != null && !principal.username().isBlank()
                ? principal.username()
                : "EstateHub Customer";
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
