package com.wipro.auth.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "system_settings")
public class SystemSetting {

    @Id
    private Long id = 1L;

    @Column(name = "site_name", nullable = false, length = 120)
    private String siteName = "EstateHub — Real Estate Property Management";

    @Column(name = "support_email", nullable = false, length = 160)
    private String supportEmail = "support@estatehub.example.com";

    @Column(name = "require_property_approval", nullable = false)
    private boolean requirePropertyApproval = true;

    @Column(name = "max_images_per_property", nullable = false)
    private int maxImagesPerProperty = 10;

    @Column(name = "allow_agent_registration", nullable = false)
    private boolean allowAgentRegistration = true;

    @Column(name = "maintenance_mode", nullable = false)
    private boolean maintenanceMode = false;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getSiteName() { return siteName; }
    public void setSiteName(String siteName) { this.siteName = siteName; }
    public String getSupportEmail() { return supportEmail; }
    public void setSupportEmail(String supportEmail) { this.supportEmail = supportEmail; }
    public boolean isRequirePropertyApproval() { return requirePropertyApproval; }
    public void setRequirePropertyApproval(boolean requirePropertyApproval) { this.requirePropertyApproval = requirePropertyApproval; }
    public int getMaxImagesPerProperty() { return maxImagesPerProperty; }
    public void setMaxImagesPerProperty(int maxImagesPerProperty) { this.maxImagesPerProperty = maxImagesPerProperty; }
    public boolean isAllowAgentRegistration() { return allowAgentRegistration; }
    public void setAllowAgentRegistration(boolean allowAgentRegistration) { this.allowAgentRegistration = allowAgentRegistration; }
    public boolean isMaintenanceMode() { return maintenanceMode; }
    public void setMaintenanceMode(boolean maintenanceMode) { this.maintenanceMode = maintenanceMode; }
    public Instant getUpdatedAt() { return updatedAt; }
}
