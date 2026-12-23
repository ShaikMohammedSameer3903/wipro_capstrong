package com.estatehub.property.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI propertyOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("EstateHub — Property Service API")
                        .description("Property listings, images, measurements, ownership history, and legal document service")
                        .version("v1"));
    }
}
