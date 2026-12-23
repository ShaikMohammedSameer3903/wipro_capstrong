package com.estatehub.notification.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI notificationOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("EstateHub — Notification Service API")
                        .description("Email alerts, in-app notifications, and real-time WebSocket delivery service")
                        .version("v1"));
    }
}
