package com.estatehub.property.model;

import jakarta.persistence.*;

import java.math.BigDecimal;

@Entity
@Table(name = "property_measurements")
public class PropertyMeasurement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id", nullable = false, unique = true)
    private Property property;

    @Column(name = "display_unit", nullable = false, length = 20)
    private String displayUnit = "SQ_FT";

    @Column(name = "carpet_area", precision = 12, scale = 2)
    private BigDecimal carpetArea;

    @Column(name = "built_up_area", precision = 12, scale = 2)
    private BigDecimal builtUpArea;

    @Column(name = "super_built_up_area", precision = 12, scale = 2)
    private BigDecimal superBuiltUpArea;

    @Column(name = "balcony_area", precision = 12, scale = 2)
    private BigDecimal balconyArea;

    @Column(name = "plot_area", precision = 12, scale = 2)
    private BigDecimal plotArea;

    @Column(name = "plot_length", precision = 10, scale = 2)
    private BigDecimal plotLength;

    @Column(name = "plot_width", precision = 10, scale = 2)
    private BigDecimal plotWidth;

    @Column(name = "normalized_sqft", precision = 14, scale = 2)
    private BigDecimal normalizedSqft;

    public Long getId() { return id; }
    public Property getProperty() { return property; }
    public void setProperty(Property property) { this.property = property; }
    public String getDisplayUnit() { return displayUnit; }
    public void setDisplayUnit(String displayUnit) { this.displayUnit = displayUnit; }
    public BigDecimal getCarpetArea() { return carpetArea; }
    public void setCarpetArea(BigDecimal carpetArea) { this.carpetArea = carpetArea; }
    public BigDecimal getBuiltUpArea() { return builtUpArea; }
    public void setBuiltUpArea(BigDecimal builtUpArea) { this.builtUpArea = builtUpArea; }
    public BigDecimal getSuperBuiltUpArea() { return superBuiltUpArea; }
    public void setSuperBuiltUpArea(BigDecimal superBuiltUpArea) { this.superBuiltUpArea = superBuiltUpArea; }
    public BigDecimal getBalconyArea() { return balconyArea; }
    public void setBalconyArea(BigDecimal balconyArea) { this.balconyArea = balconyArea; }
    public BigDecimal getPlotArea() { return plotArea; }
    public void setPlotArea(BigDecimal plotArea) { this.plotArea = plotArea; }
    public BigDecimal getPlotLength() { return plotLength; }
    public void setPlotLength(BigDecimal plotLength) { this.plotLength = plotLength; }
    public BigDecimal getPlotWidth() { return plotWidth; }
    public void setPlotWidth(BigDecimal plotWidth) { this.plotWidth = plotWidth; }
    public BigDecimal getNormalizedSqft() { return normalizedSqft; }
    public void setNormalizedSqft(BigDecimal normalizedSqft) { this.normalizedSqft = normalizedSqft; }
}
