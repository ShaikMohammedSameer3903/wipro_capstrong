package com.estatehub.enquiry.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI enquiryOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("EstateHub — Enquiry Service API")
                        .description("Customer property enquiry submission, assignment, and status tracking service")
                        .version("v1"));
    }
}
