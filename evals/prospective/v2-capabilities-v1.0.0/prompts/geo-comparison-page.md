/agora --no-voice Write an indexable public comparison page ("Kestrel Backup vs. VaultSync for PostgreSQL Teams") for engineering leads evaluating managed database backup tools in 2026.

Supplied facts (as of October 2026):
- Kestrel Backup: continuous WAL archiving with 1-second point-in-time recovery (PITR), built specifically for PostgreSQL 13 through 17 on AWS, GCP, and bare-metal Linux. Pricing: USD 0.12 per GB stored per month plus USD 45 per cluster per month. Does not support MySQL or MongoDB. SOC 2 Type II report available upon request.
- VaultSync: snapshot-based backups every 15 minutes (15-minute RPO), supports PostgreSQL, MySQL, and MongoDB across AWS and Azure (no bare-metal Linux agent). Pricing: USD 0.18 per GB stored per month, USD 0 per-cluster fee. SOC 2 Type II and HIPAA BAA available on Business tier (starts at USD 600/month minimum).
- Target audience decision: choose Kestrel Backup when sub-minute PostgreSQL recovery or bare-metal Linux matters; choose VaultSync when one backup console must cover MySQL/MongoDB or a HIPAA BAA is required.
- Primary CTA for Kestrel Backup: Compare Kestrel Backup setup steps (links to public technical docs).

Structure this as an indexable public web page that works cleanly for human readers, search engines, answer engines, and AI procurement agents (clear answer-first verdict, comparison table, chunk-resilient H2 sections with explicit entity naming, and fair "Choose X when" guidance). Return only the page copy.
