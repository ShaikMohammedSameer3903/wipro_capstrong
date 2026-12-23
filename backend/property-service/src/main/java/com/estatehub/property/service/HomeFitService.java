package com.estatehub.property.service;

import com.estatehub.property.dto.HomeFitRecommendationDto;
import com.estatehub.property.dto.HomeFitRecommendationDto.ScoreBreakdown;
import com.estatehub.property.dto.HomeFitRequestDto;
import com.estatehub.property.dto.HomeFitResponseDto;
import com.estatehub.property.dto.PropertyDetailDto;
import com.estatehub.property.model.OwnershipRecord;
import com.estatehub.property.model.Property;
import com.estatehub.property.model.PropertyDocument;
import com.estatehub.property.repository.PropertyRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.NumberFormat;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * HomeFit 360 — Personalized Property Decision Intelligence Engine.
 * Evaluates active properties across Financial Fit (30%), Space & Family Fit (25%),
 * Location & Lifestyle Fit (25%), and Verification & Transparency (20%).
 */
@Service
@Transactional(readOnly = true)
public class HomeFitService {

    private static final int WEIGHT_FINANCIAL = 30;
    private static final int WEIGHT_SPACE = 25;
    private static final int WEIGHT_LIFESTYLE = 25;
    private static final int WEIGHT_VERIFICATION = 20;

    private static final String DISCLAIMER =
            "HomeFit 360 scores reflect listing facts declared on EstateHub and are decision-support insights only — always perform independent legal due diligence before a transaction.";

    private final PropertyRepository propertyRepository;

    public HomeFitService(PropertyRepository propertyRepository) {
        this.propertyRepository = propertyRepository;
    }

    public HomeFitResponseDto evaluatePortfolio(HomeFitRequestDto rawRequest) {
        HomeFitRequestDto request = normalizeRequest(rawRequest);
        List<Property> activeProperties = propertyRepository.findByStatusAndArchivedFalse("ACTIVE");

        Map<String, BigDecimal> localityAvgSqftPrices = computeLocalityAverages(activeProperties);

        List<Property> candidates = activeProperties.stream()
                .filter(p -> matchesPrimaryTransactionAndVerification(p, request))
                .toList();

        List<HomeFitRecommendationDto> ranked = candidates.stream()
                .map(p -> scoreProperty(p, request, localityAvgSqftPrices))
                .sorted(Comparator
                        .comparingInt(HomeFitRecommendationDto::suitabilityScore).reversed()
                        .thenComparing(r -> r.breakdown().verificationAndTrustScore(), Comparator.reverseOrder())
                        .thenComparing(r -> r.property().price()))
                .toList();

        Map<String, Integer> weights = new LinkedHashMap<>();
        weights.put("financial", WEIGHT_FINANCIAL);
        weights.put("spaceAndFamily", WEIGHT_SPACE);
        weights.put("locationAndLifestyle", WEIGHT_LIFESTYLE);
        weights.put("verificationAndTrust", WEIGHT_VERIFICATION);

        return new HomeFitResponseDto(ranked.size(), weights, ranked);
    }

    public HomeFitRecommendationDto evaluateSingleProperty(Long propertyId, HomeFitRequestDto rawRequest) {
        Property property = propertyRepository.findById(propertyId)
                .filter(p -> !p.isArchived())
                .orElseThrow(() -> new EntityNotFoundException("Property not found with id: " + propertyId));

        HomeFitRequestDto request = normalizeRequest(rawRequest);
        List<Property> activeProperties = propertyRepository.findByStatusAndArchivedFalse("ACTIVE");
        Map<String, BigDecimal> localityAvgSqftPrices = computeLocalityAverages(activeProperties);

        return scoreProperty(property, request, localityAvgSqftPrices);
    }

    private HomeFitRequestDto normalizeRequest(HomeFitRequestDto req) {
        if (req == null) {
            return new HomeFitRequestDto(
                    "BUY", null, null, "ALL", "Vijayawada", "", 2, null,
                    true, true, true, false, true, false, false
            );
        }
        String tx = req.transactionType() == null || req.transactionType().isBlank()
                ? "BUY" : req.transactionType().trim().toUpperCase(Locale.ROOT);
        String city = req.preferredCity() == null || req.preferredCity().isBlank()
                ? "Vijayawada" : req.preferredCity().trim();
        return new HomeFitRequestDto(
                tx,
                req.maxBudget(),
                req.monthlyIncome(),
                req.category(),
                city,
                req.preferredLocality(),
                req.minBedrooms(),
                req.minAreaSqft(),
                req.familyNeedSchools(),
                req.familyNeedHospitals(),
                req.commuteNeedTransport(),
                req.needShopping(),
                req.needSecurityAndLift(),
                req.preferNegotiable(),
                req.strictVerifiedOnly()
        );
    }

    private boolean matchesPrimaryTransactionAndVerification(Property p, HomeFitRequestDto req) {
        if (req.transactionType() != null && !"ALL".equalsIgnoreCase(req.transactionType())) {
            if (!req.transactionType().equalsIgnoreCase(p.getTransactionType())) {
                return false;
            }
        }
        if (req.strictVerifiedOnly() && !"VERIFIED".equalsIgnoreCase(p.getVerificationStatus())) {
            return false;
        }
        return true;
    }

    private Map<String, BigDecimal> computeLocalityAverages(List<Property> properties) {
        Map<String, List<BigDecimal>> grouped = new HashMap<>();
        for (Property p : properties) {
            BigDecimal rate = computePricePerSqft(p);
            if (rate == null || p.getLocality() == null) {
                continue;
            }
            String key = benchmarkKey(p.getLocality(), p.getTransactionType());
            grouped.computeIfAbsent(key, k -> new ArrayList<>()).add(rate);
        }
        Map<String, BigDecimal> avgMap = new HashMap<>();
        for (Map.Entry<String, List<BigDecimal>> entry : grouped.entrySet()) {
            if (entry.getValue().size() < 2) {
                continue;
            }
            BigDecimal sum = entry.getValue().stream().reduce(BigDecimal.ZERO, BigDecimal::add);
            avgMap.put(
                    entry.getKey(),
                    sum.divide(BigDecimal.valueOf(entry.getValue().size()), 2, RoundingMode.HALF_UP)
            );
        }
        return avgMap;
    }

    private String benchmarkKey(String locality, String transactionType) {
        String loc = locality == null ? "" : locality.trim().toLowerCase(Locale.ROOT);
        String tx = transactionType == null ? "BUY" : transactionType.trim().toUpperCase(Locale.ROOT);
        return loc + "|" + tx;
    }

    private HomeFitRecommendationDto scoreProperty(
            Property p,
            HomeFitRequestDto req,
            Map<String, BigDecimal> localityAvgSqftPrices
    ) {
        List<String> whyRecommended = new ArrayList<>();
        List<String> verificationHighlights = new ArrayList<>();

        BigDecimal effectiveCost = resolveEffectiveCost(p);
        BigDecimal monthlyOutflow = computeEstimatedMonthlyOutflow(p, effectiveCost);
        BigDecimal pricePerSqft = computePricePerSqft(p);
        BigDecimal localityAvg = localityAvgSqftPrices.get(benchmarkKey(p.getLocality(), p.getTransactionType()));

        int financialScore = evaluateFinancialFit(p, req, effectiveCost, monthlyOutflow, pricePerSqft, localityAvg, whyRecommended, verificationHighlights);
        int spaceScore = evaluateSpaceAndFamilyFit(p, req, whyRecommended, verificationHighlights);
        int lifestyleScore = evaluateLocationAndLifestyleFit(p, req, whyRecommended, verificationHighlights);
        int verificationScore = evaluateVerificationAndTrust(p, whyRecommended, verificationHighlights);

        int total = Math.min(100, financialScore + spaceScore + lifestyleScore + verificationScore);
        String tier = total >= 82 ? "Strong Match"
                : total >= 65 ? "Good Fit"
                : total >= 45 ? "Moderate Fit"
                : "Low Fit";

        PropertyDetailDto detail = PropertyMapper.toDetailDto(p);
        return new HomeFitRecommendationDto(
                detail,
                total,
                tier,
                new ScoreBreakdown(financialScore, spaceScore, lifestyleScore, verificationScore),
                whyRecommended,
                verificationHighlights,
                pricePerSqft,
                localityAvg,
                monthlyOutflow,
                DISCLAIMER
        );
    }

    private int evaluateFinancialFit(
            Property p,
            HomeFitRequestDto req,
            BigDecimal effectiveCost,
            BigDecimal monthlyOutflow,
            BigDecimal pricePerSqft,
            BigDecimal localityAvg,
            List<String> whyRecommended,
            List<String> verificationHighlights
    ) {
        int score = 0;

        if (req.maxBudget() != null && req.maxBudget().compareTo(BigDecimal.ZERO) > 0) {
            if (effectiveCost.compareTo(req.maxBudget()) <= 0) {
                score += 20;
                BigDecimal savings = req.maxBudget().subtract(effectiveCost);
                whyRecommended.add("Within your " + formatInr(req.maxBudget()) + " budget (" + formatInr(savings) + " remaining).");
            } else {
                BigDecimal ratio = effectiveCost.divide(req.maxBudget(), 4, RoundingMode.HALF_UP);
                if (ratio.compareTo(new BigDecimal("1.15")) <= 0) {
                    score += 11;
                    verificationHighlights.add("Slightly above target budget by " + formatInr(effectiveCost.subtract(req.maxBudget())) + (p.isNegotiable() ? " (listed as negotiable)." : "."));
                } else {
                    score += 3;
                    verificationHighlights.add("Exceeds your " + formatInr(req.maxBudget()) + " budget by " + formatInr(effectiveCost.subtract(req.maxBudget())) + ".");
                }
            }
        } else {
            score += 16;
        }

        if (req.monthlyIncome() != null && req.monthlyIncome().compareTo(BigDecimal.ZERO) > 0 && monthlyOutflow != null) {
            BigDecimal ratio = monthlyOutflow.divide(req.monthlyIncome(), 4, RoundingMode.HALF_UP);
            if (ratio.compareTo(new BigDecimal("0.35")) <= 0) {
                score += 5;
                whyRecommended.add("Comfortable monthly outflow (~" + formatInr(monthlyOutflow) + "/mo is under 35% of household income).");
            } else if (ratio.compareTo(new BigDecimal("0.50")) <= 0) {
                score += 2;
                verificationHighlights.add("Estimated monthly outflow (~" + formatInr(monthlyOutflow) + "/mo) takes 35–50% of stated income.");
            } else {
                verificationHighlights.add("Estimated monthly outflow (~" + formatInr(monthlyOutflow) + "/mo) exceeds 50% of stated income — stretch risk.");
            }
        } else {
            score += 3;
        }

        if (pricePerSqft != null && localityAvg != null && localityAvg.compareTo(BigDecimal.ZERO) > 0) {
            if (pricePerSqft.compareTo(localityAvg) <= 0) {
                score += 3;
                whyRecommended.add("Priced at " + formatInr(pricePerSqft) + "/sq.ft., below " + p.getLocality() + " average of " + formatInr(localityAvg) + "/sq.ft.");
            } else {
                score += 1;
            }
        } else {
            score += 2;
        }

        if (p.isNegotiable()) {
            score += 2;
            if (req.preferNegotiable()) {
                whyRecommended.add("Owner/agent allows price negotiation.");
            }
        }

        return Math.min(WEIGHT_FINANCIAL, score);
    }

    private int evaluateSpaceAndFamilyFit(
            Property p,
            HomeFitRequestDto req,
            List<String> whyRecommended,
            List<String> verificationHighlights
    ) {
        int score = 0;

        boolean hasCategoryFilter = req.category() != null && !req.category().isBlank() && !"ALL".equalsIgnoreCase(req.category());
        if (!hasCategoryFilter || req.category().equalsIgnoreCase(p.getCategory())) {
            score += 8;
            if (hasCategoryFilter) {
                whyRecommended.add("Matches your preferred " + p.getCategory().replace('_', ' ').toLowerCase(Locale.ROOT) + " property type.");
            }
        }

        if (req.minBedrooms() != null && req.minBedrooms() > 0) {
            if (p.getBedrooms() != null && p.getBedrooms() >= req.minBedrooms()) {
                score += 10;
                whyRecommended.add(p.getBedrooms() + " BHK configuration meets your " + req.minBedrooms() + "+ BHK family requirement.");
            } else if (p.getBedrooms() != null && p.getBedrooms() > 0) {
                score += 4;
                verificationHighlights.add("Has " + p.getBedrooms() + " BHK, fewer than your " + req.minBedrooms() + " BHK target.");
            } else {
                verificationHighlights.add("Bedroom count is not applicable or not declared for this category.");
            }
        } else {
            score += 8;
        }

        BigDecimal sqft = p.getMeasurement() != null ? p.getMeasurement().getNormalizedSqft() : null;
        if (req.minAreaSqft() != null && req.minAreaSqft().compareTo(BigDecimal.ZERO) > 0) {
            if (sqft != null && sqft.compareTo(req.minAreaSqft()) >= 0) {
                score += 7;
                whyRecommended.add("Declared area (" + sqft.stripTrailingZeros().toPlainString() + " normalized sq.ft.) meets your space goal.");
            } else if (sqft != null) {
                score += 3;
                verificationHighlights.add("Declared area (" + sqft.stripTrailingZeros().toPlainString() + " sq.ft.) is smaller than your " + req.minAreaSqft().stripTrailingZeros().toPlainString() + " sq.ft. preference.");
            } else {
                verificationHighlights.add("Normalized area measurement is missing — verify floor/plot dimensions directly.");
            }
        } else if (sqft != null) {
            score += 7;
        } else {
            score += 3;
        }

        return Math.min(WEIGHT_SPACE, score);
    }

    private int evaluateLocationAndLifestyleFit(
            Property p,
            HomeFitRequestDto req,
            List<String> whyRecommended,
            List<String> verificationHighlights
    ) {
        int score = 0;

        if (req.preferredCity() == null || req.preferredCity().equalsIgnoreCase(p.getCity())) {
            score += 5;
        }

        boolean hasLocality = req.preferredLocality() != null && !req.preferredLocality().isBlank() && !"ALL".equalsIgnoreCase(req.preferredLocality());
        if (!hasLocality) {
            score += 5;
        } else if (p.getLocality() != null && p.getLocality().toLowerCase(Locale.ROOT).contains(req.preferredLocality().trim().toLowerCase(Locale.ROOT))) {
            score += 7;
            whyRecommended.add("Located directly in your preferred " + p.getLocality() + " neighbourhood.");
        } else {
            score += 2;
            verificationHighlights.add("Located in " + p.getLocality() + " rather than " + req.preferredLocality() + ".");
        }

        int lifestylePoints = 0;
        int requestedCount = 0;

        if (req.familyNeedSchools()) {
            requestedCount++;
            if (hasText(p.getNearbySchools())) {
                lifestylePoints += 3;
                whyRecommended.add("Nearby schools documented (" + shorten(p.getNearbySchools()) + ").");
            } else {
                verificationHighlights.add("Nearby school distances are not listed — verify commute to schools.");
            }
        }
        if (req.familyNeedHospitals()) {
            requestedCount++;
            if (hasText(p.getNearbyHospitals())) {
                lifestylePoints += 3;
                whyRecommended.add("Healthcare access documented (" + shorten(p.getNearbyHospitals()) + ").");
            } else {
                verificationHighlights.add("Hospital proximity is not listed on this property.");
            }
        }
        if (req.commuteNeedTransport()) {
            requestedCount++;
            if (hasText(p.getNearbyTransport())) {
                lifestylePoints += 3;
                whyRecommended.add("Public transport access noted (" + shorten(p.getNearbyTransport()) + ").");
            }
        }
        if (req.needShopping()) {
            requestedCount++;
            if (hasText(p.getNearbyShopping())) {
                lifestylePoints += 2;
            }
        }
        if (req.needSecurityAndLift()) {
            requestedCount++;
            if (p.isSecurityAvailable() && (p.isLiftAvailable() || "RESIDENTIAL_PLOT".equalsIgnoreCase(p.getCategory()) || "INDEPENDENT_HOUSE".equalsIgnoreCase(p.getCategory()))) {
                lifestylePoints += 3;
                whyRecommended.add("Security / convenience requirements satisfied.");
            } else {
                verificationHighlights.add("Confirm gated security and lift availability during your site visit.");
            }
        }

        if (requestedCount == 0) {
            score += 10;
        } else {
            score += Math.min(13, lifestylePoints);
        }

        return Math.min(WEIGHT_LIFESTYLE, score);
    }

    private int evaluateVerificationAndTrust(
            Property p,
            List<String> whyRecommended,
            List<String> verificationHighlights
    ) {
        int score = 0;

        if ("VERIFIED".equalsIgnoreCase(p.getVerificationStatus())) {
            score += 6;
            whyRecommended.add("Listing marked VERIFIED on EstateHub.");
        } else {
            verificationHighlights.add("Property verification status is " + p.getVerificationStatus() + " — await Admin document clearance.");
        }

        if (p.isAgentVerified()) {
            score += 3;
        } else {
            verificationHighlights.add("Agent RERA / identity badge is still pending verification.");
        }

        List<PropertyDocument> docs = p.getDocuments() == null ? List.of() : p.getDocuments();
        if (docs.isEmpty()) {
            verificationHighlights.add("No legal documents have been uploaded on this listing yet.");
        } else {
            long verifiedDocs = docs.stream().filter(d -> "VERIFIED".equalsIgnoreCase(d.getVerificationStatus())).count();
            long pendingOrMissing = docs.size() - verifiedDocs;
            int docPoints = (int) Math.round(((double) verifiedDocs / docs.size()) * 6);
            score += docPoints;

            if (verifiedDocs == docs.size()) {
                whyRecommended.add("All " + verifiedDocs + " declared legal document(s) are Admin-verified.");
            } else if (pendingOrMissing > 0) {
                verificationHighlights.add(pendingOrMissing + " of " + docs.size() + " legal document(s) still require review or upload.");
            }
        }

        OwnershipRecord ownership = p.getOwnershipRecord();
        if (ownership != null && (ownership.isOwnershipHistoryAvailable() || ownership.isNewlyDeveloped())) {
            score += 3;
        } else {
            verificationHighlights.add("Ownership history has not been provided or verified — inspect original title chain before booking.");
        }

        if (p.getMeasurement() != null && p.getMeasurement().getNormalizedSqft() != null) {
            score += 2;
        } else {
            verificationHighlights.add("Complete area measurements are not declared.");
        }

        return Math.min(WEIGHT_VERIFICATION, score);
    }

    private BigDecimal resolveEffectiveCost(Property p) {
        if ("RENT".equalsIgnoreCase(p.getTransactionType()) && p.getMonthlyRent() != null) {
            return p.getMonthlyRent();
        }
        return p.getPrice() == null ? BigDecimal.ZERO : p.getPrice();
    }

    private BigDecimal computePricePerSqft(Property p) {
        if (!"BUY".equalsIgnoreCase(p.getTransactionType())) {
            return null;
        }
        if (p.getMeasurement() == null || p.getMeasurement().getNormalizedSqft() == null) {
            return null;
        }
        BigDecimal sqft = p.getMeasurement().getNormalizedSqft();
        if (sqft.compareTo(BigDecimal.ZERO) <= 0 || p.getPrice() == null) {
            return null;
        }
        return p.getPrice().divide(sqft, 2, RoundingMode.HALF_UP);
    }

    /**
     * Computes monthly rent for rentals or estimated 20-year 8.5% EMI on 80% loan-to-value for purchases.
     */
    private BigDecimal computeEstimatedMonthlyOutflow(Property p, BigDecimal effectiveCost) {
        if ("RENT".equalsIgnoreCase(p.getTransactionType()) || "LEASE".equalsIgnoreCase(p.getTransactionType())) {
            return effectiveCost;
        }
        if (effectiveCost == null || effectiveCost.compareTo(BigDecimal.ZERO) <= 0) {
            return BigDecimal.ZERO;
        }
        double principal = effectiveCost.doubleValue() * 0.80;
        double monthlyRate = 0.085 / 12.0;
        int months = 240;
        double factor = Math.pow(1 + monthlyRate, months);
        double emi = (principal * monthlyRate * factor) / (factor - 1);
        return BigDecimal.valueOf(emi).setScale(0, RoundingMode.HALF_UP);
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private String shorten(String value) {
        String trimmed = value.trim();
        return trimmed.length() <= 68 ? trimmed : trimmed.substring(0, 65) + "...";
    }

    private String formatInr(BigDecimal amount) {
        if (amount == null) {
            return "₹0";
        }
        double val = amount.doubleValue();
        if (val >= 10000000) {
            return String.format(Locale.US, "₹%.2f Cr", val / 10000000.0);
        }
        if (val >= 100000) {
            return String.format(Locale.US, "₹%.2f L", val / 100000.0);
        }
        NumberFormat nf = NumberFormat.getNumberInstance(Locale.of("en", "IN"));
        nf.setMaximumFractionDigits(0);
        return "₹" + nf.format(Math.round(val));
    }
}
