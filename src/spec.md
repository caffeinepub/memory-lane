# Specification

## Summary
**Goal:** Clean up and standardize Founder’s Certificate content and ensure the modal canvas rendering and download behavior reflect the updated, consistent certificate data.

**Planned changes:**
- Update backend default/issued FounderCertificate initialization content to be typo-free and consistently use the current product/app name across all certificate fields.
- Ensure `getFounderCertificate` returns the updated initialized certificate values.
- Update the FounderCertificateModal canvas rendering to consistently use FounderCertificate fields (including showing `certificateTitle` and/or `description`) and keep all visible copy aligned with the backend product/app name.
- Update certificate download to generate a PNG filename derived from the loaded certificate data (e.g., holder name and/or `dateIssued`) instead of a hardcoded filename.

**User-visible outcome:** Users see a clean, consistent Founder’s Certificate in the modal (matching backend data and product naming) and can download the displayed certificate with a data-derived filename.
