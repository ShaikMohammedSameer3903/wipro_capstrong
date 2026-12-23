package com.estatehub.visit.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI visitOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("EstateHub — Visit Service API")
                        .description("Site visit appointment scheduling, slot management, and agent availability service")
                        .version("v1"));
    }
}
