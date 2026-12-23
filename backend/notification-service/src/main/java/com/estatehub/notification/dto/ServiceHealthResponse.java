package com.estatehub.notification.dto;

import java.time.Instant;

public record ServiceHealthResponse(
        String service,
        String status,
        String database,
        Instant timestamp
) {
}
