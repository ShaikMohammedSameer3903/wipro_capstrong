package com.estatehub.property.model;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "properties")
public class Property {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "property_code", nullable = false, unique = true, length = 32)
    private String propertyCode;

    @Column(name = "agent_id", nullable = false)
    private Long agentId;

    @Column(name = "agent_name", nullable = false, length = 120)
    private String agentName;

    @Column(name = "agent_email", nullable = false, length = 180)
    private String agentEmail;

    @Column(name = "agent_verified", nullable = false)
    private boolean agentVerified = false;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, length = 40)
    private String category;

    @Column(name = "transaction_type", nullable = false, length = 20)
    private String transactionType;

    @Column(nullable = false, length = 32)
    private String status = "PENDING_APPROVAL";

    @Column(name = "verification_status", nullable = false, length = 32)
    private String verificationStatus = "PENDING_VERIFICATION";

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal price;

    @Column(nullable = false)
    private boolean negotiable = false;

    @Column(name = "property_condition", length = 40)
    private String propertyCondition;

    @Column(name = "furnishing_status", length = 40)
    private String furnishingStatus;

    @Column(name = "state_name", nullable = false, length = 80)
    private String stateName = "Andhra Pradesh";

    @Column(nullable = false, length = 80)
    private String district = "NTR";

    @Column(nullable = false, length = 80)
    private String city;

    @Column(nullable = false, length = 120)
    private String locality;

    @Column(name = "full_address", nullable = false, length = 500)
    private String fullAddress;

    @Column(name = "pin_code", nullable = false, length = 12)
    private String pinCode;

    @Column(precision = 10, scale = 7)
    private BigDecimal latitude;

    @Column(precision = 10, scale = 7)
    private BigDecimal longitude;

    private Integer bedrooms;
    private Integer bathrooms;
    private Integer balconies;

    @Column(name = "floor_number")
    private Integer floorNumber;

    @Column(name = "total_floors")
    private Integer totalFloors;

    @Column(length = 60)
    private String parking;

    @Column(name = "facing_direction", length = 30)
    private String facingDirection;

    @Column(name = "property_age", length = 40)
    private String propertyAge;

    @Column(name = "society_name", length = 160)
    private String societyName;

    @Column(name = "maintenance_charges", precision = 12, scale = 2)
    private BigDecimal maintenanceCharges;

    @Column(name = "monthly_rent", precision = 12, scale = 2)
    private BigDecimal monthlyRent;

    @Column(name = "security_deposit", precision = 15, scale = 2)
    private BigDecimal securityDeposit;

    @Column(name = "lease_duration_months")
    private Integer leaseDurationMonths;

    @Column(name = "available_from")
    private LocalDate availableFrom;

    @Column(name = "lift_available", nullable = false)
    private boolean liftAvailable = false;

    @Column(name = "water_supply", length = 80)
    private String waterSupply;

    @Column(name = "security_available", nullable = false)
    private boolean securityAvailable = false;

    @Column(name = "survey_number", length = 80)
    private String surveyNumber;

    @Column(name = "land_classification", length = 80)
    private String landClassification;

    @Column(name = "road_access", length = 80)
    private String roadAccess;

    @Column(name = "road_width_ft", precision = 8, scale = 2)
    private BigDecimal roadWidthFt;

    @Column(name = "land_use", length = 80)
    private String landUse;

    @Column(name = "boundary_details", length = 255)
    private String boundaryDetails;

    @Column(name = "nearby_infrastructure", length = 500)
    private String nearbyInfrastructure;

    @Column(name = "nearby_schools", length = 300)
    private String nearbySchools;

    @Column(name = "nearby_hospitals", length = 300)
    private String nearbyHospitals;

    @Column(name = "nearby_transport", length = 300)
    private String nearbyTransport;

    @Column(name = "nearby_shopping", length = 300)
    private String nearbyShopping;

    @Column(name = "is_featured", nullable = false)
    private boolean featured = false;

    @Column(nullable = false)
    private boolean archived = false;

    @Version
    @Column(nullable = false)
    private Long version = 0L;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @OneToMany(mappedBy = "property", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("displayOrder ASC, id ASC")
    private List<PropertyImage> images = new ArrayList<>();

    @OneToMany(mappedBy = "property", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PropertyAmenity> amenities = new ArrayList<>();

    @OneToOne(mappedBy = "property", cascade = CascadeType.ALL, orphanRemoval = true)
    private PropertyMeasurement measurement;

    @OneToMany(mappedBy = "property", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PropertyDocument> documents = new ArrayList<>();

    @OneToOne(mappedBy = "property", cascade = CascadeType.ALL, orphanRemoval = true)
    private OwnershipRecord ownershipRecord;

    @PreUpdate
    public void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getPropertyCode() { return propertyCode; }
    public void setPropertyCode(String propertyCode) { this.propertyCode = propertyCode; }
    public Long getAgentId() { return agentId; }
    public void setAgentId(Long agentId) { this.agentId = agentId; }
    public String getAgentName() { return agentName; }
    public void setAgentName(String agentName) { this.agentName = agentName; }
    public String getAgentEmail() { return agentEmail; }
    public void setAgentEmail(String agentEmail) { this.agentEmail = agentEmail; }
    public boolean isAgentVerified() { return agentVerified; }
    public void setAgentVerified(boolean agentVerified) { this.agentVerified = agentVerified; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getTransactionType() { return transactionType; }
    public void setTransactionType(String transactionType) { this.transactionType = transactionType; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(String verificationStatus) { this.verificationStatus = verificationStatus; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public boolean isNegotiable() { return negotiable; }
    public void setNegotiable(boolean negotiable) { this.negotiable = negotiable; }
    public String getPropertyCondition() { return propertyCondition; }
    public void setPropertyCondition(String propertyCondition) { this.propertyCondition = propertyCondition; }
    public String getFurnishingStatus() { return furnishingStatus; }
    public void setFurnishingStatus(String furnishingStatus) { this.furnishingStatus = furnishingStatus; }
    public String getStateName() { return stateName; }
    public void setStateName(String stateName) { this.stateName = stateName; }
    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getLocality() { return locality; }
    public void setLocality(String locality) { this.locality = locality; }
    public String getFullAddress() { return fullAddress; }
    public void setFullAddress(String fullAddress) { this.fullAddress = fullAddress; }
    public String getPinCode() { return pinCode; }
    public void setPinCode(String pinCode) { this.pinCode = pinCode; }
    public BigDecimal getLatitude() { return latitude; }
    public void setLatitude(BigDecimal latitude) { this.latitude = latitude; }
    public BigDecimal getLongitude() { return longitude; }
    public void setLongitude(BigDecimal longitude) { this.longitude = longitude; }
    public Integer getBedrooms() { return bedrooms; }
    public void setBedrooms(Integer bedrooms) { this.bedrooms = bedrooms; }
    public Integer getBathrooms() { return bathrooms; }
    public void setBathrooms(Integer bathrooms) { this.bathrooms = bathrooms; }
    public Integer getBalconies() { return balconies; }
    public void setBalconies(Integer balconies) { this.balconies = balconies; }
    public Integer getFloorNumber() { return floorNumber; }
    public void setFloorNumber(Integer floorNumber) { this.floorNumber = floorNumber; }
    public Integer getTotalFloors() { return totalFloors; }
    public void setTotalFloors(Integer totalFloors) { this.totalFloors = totalFloors; }
    public String getParking() { return parking; }
    public void setParking(String parking) { this.parking = parking; }
    public String getFacingDirection() { return facingDirection; }
    public void setFacingDirection(String facingDirection) { this.facingDirection = facingDirection; }
    public String getPropertyAge() { return propertyAge; }
    public void setPropertyAge(String propertyAge) { this.propertyAge = propertyAge; }
    public String getSocietyName() { return societyName; }
    public void setSocietyName(String societyName) { this.societyName = societyName; }
    public BigDecimal getMaintenanceCharges() { return maintenanceCharges; }
    public void setMaintenanceCharges(BigDecimal maintenanceCharges) { this.maintenanceCharges = maintenanceCharges; }
    public BigDecimal getMonthlyRent() { return monthlyRent; }
    public void setMonthlyRent(BigDecimal monthlyRent) { this.monthlyRent = monthlyRent; }
    public BigDecimal getSecurityDeposit() { return securityDeposit; }
    public void setSecurityDeposit(BigDecimal securityDeposit) { this.securityDeposit = securityDeposit; }
    public Integer getLeaseDurationMonths() { return leaseDurationMonths; }
    public void setLeaseDurationMonths(Integer leaseDurationMonths) { this.leaseDurationMonths = leaseDurationMonths; }
    public LocalDate getAvailableFrom() { return availableFrom; }
    public void setAvailableFrom(LocalDate availableFrom) { this.availableFrom = availableFrom; }
    public boolean isLiftAvailable() { return liftAvailable; }
    public void setLiftAvailable(boolean liftAvailable) { this.liftAvailable = liftAvailable; }
    public String getWaterSupply() { return waterSupply; }
    public void setWaterSupply(String waterSupply) { this.waterSupply = waterSupply; }
    public boolean isSecurityAvailable() { return securityAvailable; }
    public void setSecurityAvailable(boolean securityAvailable) { this.securityAvailable = securityAvailable; }
    public String getSurveyNumber() { return surveyNumber; }
    public void setSurveyNumber(String surveyNumber) { this.surveyNumber = surveyNumber; }
    public String getLandClassification() { return landClassification; }
    public void setLandClassification(String landClassification) { this.landClassification = landClassification; }
    public String getRoadAccess() { return roadAccess; }
    public void setRoadAccess(String roadAccess) { this.roadAccess = roadAccess; }
    public BigDecimal getRoadWidthFt() { return roadWidthFt; }
    public void setRoadWidthFt(BigDecimal roadWidthFt) { this.roadWidthFt = roadWidthFt; }
    public String getLandUse() { return landUse; }
    public void setLandUse(String landUse) { this.landUse = landUse; }
    public String getBoundaryDetails() { return boundaryDetails; }
    public void setBoundaryDetails(String boundaryDetails) { this.boundaryDetails = boundaryDetails; }
    public String getNearbyInfrastructure() { return nearbyInfrastructure; }
    public void setNearbyInfrastructure(String nearbyInfrastructure) { this.nearbyInfrastructure = nearbyInfrastructure; }
    public String getNearbySchools() { return nearbySchools; }
    public void setNearbySchools(String nearbySchools) { this.nearbySchools = nearbySchools; }
    public String getNearbyHospitals() { return nearbyHospitals; }
    public void setNearbyHospitals(String nearbyHospitals) { this.nearbyHospitals = nearbyHospitals; }
    public String getNearbyTransport() { return nearbyTransport; }
    public void setNearbyTransport(String nearbyTransport) { this.nearbyTransport = nearbyTransport; }
    public String getNearbyShopping() { return nearbyShopping; }
    public void setNearbyShopping(String nearbyShopping) { this.nearbyShopping = nearbyShopping; }
    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }
    public boolean isArchived() { return archived; }
    public void setArchived(boolean archived) { this.archived = archived; }
    public Long getVersion() { return version; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public List<PropertyImage> getImages() { return images; }
    public List<PropertyAmenity> getAmenities() { return amenities; }
    public PropertyMeasurement getMeasurement() { return measurement; }
    public void setMeasurement(PropertyMeasurement measurement) { this.measurement = measurement; }
    public List<PropertyDocument> getDocuments() { return documents; }
    public OwnershipRecord getOwnershipRecord() { return ownershipRecord; }
    public void setOwnershipRecord(OwnershipRecord ownershipRecord) { this.ownershipRecord = ownershipRecord; }
}
