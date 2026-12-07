/agora --no-voice Write a concise internal legal risk memorandum (280 to 380 words) from In-House Commercial Counsel to the VP of Engineering analyzing exposure under a vendor's software license audit notice.

Supplied facts:
- Vendor: DataGrid Systems. Agreement dated March 14, 2024, governed by Delaware law.
- Audit clause (Section 7.3): Vendor may audit Customer's production deployments once per twelve-month period upon 30 days' prior written notice during regular business hours, limited to verifying compliance with licensed node counts.
- Remedy clause (Section 7.4): If an audit reveals underpayment exceeding 5% of annual license fees, Customer must pay the shortfall at list price within 30 days and reimburse Vendor's reasonable third-party audit costs.
- Current facts: On November 4, 2026, Vendor sent an email demanding an audit script be run across both production and staging clusters within 7 calendar days. Engineering believes staging clusters ran 6 unlicensed test nodes for four months in 2026, while production remained within the 40-node license cap. The Agreement's Definition 1.9 defines "Licensed Deployment" as "any production environment processing live Customer data" and does not mention staging or non-production environments.
- Unknown: whether any staging cluster processed copied live customer data during those four months.

Use an issue-first IRAC/CREAC memo structure. Separate contractual interpretation from the factual unknown that Engineering must verify before responding. Return only the memorandum.
