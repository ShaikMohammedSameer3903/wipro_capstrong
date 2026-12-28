# EstateHub — System Architecture

## 1. Architectural Pattern: Microservices + API Gateway + Service Discovery + Kafka

EstateHub follows a **Database-per-Service** microservice architecture behind **Spring Cloud Gateway** (`http://localhost:9000`) and **Netflix Eureka** (`http://localhost:8761`), with **Apache Kafka** (`localhost:9092`) for asynchronous notification events. The React SPA only interacts with the Gateway (`VITE_GATEWAY_URL=http://localhost:9000/api`), ensuring clean separation of concerns.

```mermaid
flowchart TB
    subgraph Client
        React["React 19 + Vite SPA :5174"]
    end

    subgraph Edge_And_Discovery
        GW["Spring Cloud API Gateway :9000"]
        EUREKA["Netflix Eureka Discovery :8761"]
    end

    subgraph Services
        Auth["auth-service :9001"]
        User["user-service :9002"]
        Prop["property-service :9003"]
        Search["search-service :9004"]
        Enq["enquiry-service :9005"]
        Visit["visit-service :9006"]
        Notif["notification-service :9007"]
    end

    subgraph Messaging
        Kafka["Apache Kafka :9092 (estatehub.notifications)"]
    end

    subgraph Data
        DB1[("wipro-db")]
        DB2[("estatehub_users")]
        DB3[("estatehub_properties")]
        DB4[("estatehub_search")]
        DB5[("estatehub_enquiries")]
        DB6[("estatehub_visits")]
        DB7[("estatehub_notifications")]
    end

    React --> GW
    GW -. "lb:// lookup" .-> EUREKA
    GW --> Auth --> DB1
    GW --> User --> DB2
    GW --> Prop --> DB3
    GW --> Search --> DB4
    GW --> Enq --> DB5
    GW --> Visit --> DB6
    GW --> Notif --> DB7
    Search -. "REST via DiscoveryClient" .-> Prop
    Enq -. "Kafka Event" .-> Kafka
    Visit -. "Kafka Event (REST Fallback)" .-> Kafka
    Kafka -. "@KafkaListener" .-> Notif
```

---

## 2. Security & Authentication Flow

1. **Passwords:** Hashed with **BCrypt** (`BCryptPasswordEncoder`) in `auth-service`.
2. **Tokens:** `auth-service` issues short-lived **HS256 JWT access tokens** (SHA-256 derived 256-bit secret) + HttpOnly `SameSite` refresh tokens with rotation and reuse revocation.
3. **Google OAuth 2.0:** Handled via Spring Security OAuth2 Client (`GoogleOAuth2SuccessHandler` + `GoogleOAuth2Service`), verifying Google-confirmed email ownership before safe local account linking and supporting role selection (`CUSTOMER` / `AGENT`).
4. **Stateless Validation Across Services:** `user-service`, `property-service`, `enquiry-service`, `visit-service`, and `notification-service` each verify incoming JWTs independently via `JwtAuthenticationFilter` + `@PreAuthorize` method security (`CUSTOMER`, `AGENT`, `ADMIN`).
5. **Cross-Service Agent Ownership Matching:** Because services own independent databases, seeded agents match their records by `agentId == principal.userId()` **or** `agentEmail.equalsIgnoreCase(principal.email())`.

---

## 3. Reliability & Data Consistency Patterns

- **Optimistic Locking (`@Version`):** Used on `Property` and `VisitAppointment` entities to guard concurrent updates.
- **Unique Slot Conflict Locks (`visit-service`):** Active site visits enforce uniqueness on `active_agent_slot_lock` and `active_property_slot_lock`, automatically freeing the lock columns when a visit transitions to `CANCELLED`, `REJECTED`, or `COMPLETED`.
- **Idempotency Keys:** Customer enquiry creation (`enquiry-service`), visit scheduling (`visit-service`), and notification dispatch (`notification-service`) support client/caller `idempotencyKey` deduplication.
- **Graceful Service Degradation:** `search-service` wraps downstream `property-service` calls to return HTTP `503` with a friendly retry UI; `visit-service` dispatches notifications with timeouts and retries so transient notification slowdowns never break appointment bookings.
