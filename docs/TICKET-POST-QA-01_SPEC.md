# TICKET-POST-QA-01: AUTOMATED MULTI-COMMODITY MOISTURE GATES IN /CAPTURE

**Author:** Software Engineering (James)  
**Target Release:** Post-QA Feature Release (Branch `feat-commodity-moisture-gates`)  
**Status:** DRAFT SPECIFICATION (Pending Collins / Andrew Review)  

---

## 1. Context & Problem Statement
Currently on production (`ee8b38f`), `/capture` does not perform automated pre-submission rejection based on commodity-specific statutory moisture ceilings. On branch `feat-staged-qa-fixes` (`eea4303`), a defensive pre-submission rejection gate was introduced for Maize (`moisture > 13.5%`).

For other critical trade commodities (Soybeans and Sunflower), operators currently rely on manual field probe protocol. To protect against accidental intake or database pollution, `/capture` must enforce deterministic, commodity-specific statutory ceilings aligned with East African Standards (EAS) and UNBS standards.

---

## 2. Statutory Threshold Architecture

| Commodity | Standard Reference | Target Commercial Spec | Hard Rejection Ceiling (`>`) | Action on Breach |
| :--- | :--- | :--- | :--- | :--- |
| **Maize** | UNBS / EAS 2:2017 | $\le 13.5\%$ | **$> 13.5\%$** | Hard UI block + Error Toast + Abort DB insert |
| **Soybeans** | UNBS US EAS 762:2025 | $\le 13.0\%$ | **$> 13.5\%$** | Hard UI block + Error Toast + Abort DB insert |
| **Sunflower** | UNBS Sunflower Standard | $\le 10.0\%$ | **$> 10.0\%$** | Hard UI block + Error Toast + Abort DB insert |
| **Sorghum** | EAS 761:2011 | $\le 13.0\%$ | **$> 13.5\%$** | Hard UI block + Error Toast + Abort DB insert |

---

## 3. Implementation Plan (`Capture-CHdPrGES.js`)

In the observation submission handler `handleSaveObservation`:
```javascript
const COMMODITY_MOISTURE_LIMITS = {
  Maize: 13.5,
  Soybeans: 13.5, // EAS 762:2025 statutory maximum ceiling
  Sunflower: 10.0,
  Sorghum: 13.5,
  Rice: 14.0,
  Cassava: 13.5
};

const moistureVal = parseFloat(formData.moisture);
const maxAllowed = COMMODITY_MOISTURE_LIMITS[formData.commodity];

if (maxAllowed && !isNaN(moistureVal) && moistureVal > maxAllowed) {
  showToast(
    `INTAKE REJECTED: ${formData.commodity} moisture (${moistureVal}%) exceeds statutory limit (<= ${maxAllowed}%). Lot requires drying before intake.`,
    "error"
  );
  setIsSubmitting(false);
  return;
}
```
