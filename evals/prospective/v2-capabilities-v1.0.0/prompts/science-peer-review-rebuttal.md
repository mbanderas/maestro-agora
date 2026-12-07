/agora --no-voice Write a point-by-point peer-review response letter (220 to 300 words) from the authors to Reviewer 2 for a computational biology manuscript.

Reviewer 2 comments and author decisions:
1. Reviewer 2 asks why we excluded 14 samples with RNA integrity number (RIN) < 6.0 and requests a sensitivity check including them.
   - Author action: We agree this should be transparent. We added a supplementary sensitivity analysis (Supplementary Table S3) re-running the differential expression pipeline with all 14 low-RIN samples included; the top 18 of 20 pathway enrichments remained concordant (FDR < 0.05), while two ribosomal stress signatures increased in variance. We added the exclusion rationale and sensitivity summary to Methods (page 6, lines 142-151).
2. Reviewer 2 suggests replacing our permutation-based p-values with parametric t-tests to simplify the analysis.
   - Author action: We respectfully retain the permutation test because 11 of 24 gene modules showed strong right-skewness (Shapiro-Wilk p < 0.01) at n = 18 per arm, violating parametric normality assumptions. To aid comparison, we added parametric Welch t-test estimates alongside permutation results in Supplementary Table S4 and clarified the distributional check in Methods (page 7, lines 178-184).

Write in calm, collegial, direct scholarly prose with zero sycophancy. Return only the response to Reviewer 2.
