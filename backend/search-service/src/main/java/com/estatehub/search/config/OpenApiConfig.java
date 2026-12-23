package com.estatehub.search.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI searchOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("EstateHub — Search Service API")
                        .description("Property search, filtering, sorting, and pagination service")
                        .version("v1"));
    }
}
