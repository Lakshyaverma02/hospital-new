# MediFlow — Security, Privacy & Regulatory Compliance

**Project Title**: MediFlow — Intelligent Hospital Management System  
**Lead Software Architect**: Lakshya Verma  
**Roll Number**: 2410302032  
**Academic Background**: B.Tech Computer Science (AI/ML), Section B  
**Academic Foundation**: BBAT104 — Fundamentals of Total Quality Management (TQM)  
**Assigned Quality Goal**: Q10 — Improve Documentation  
**Compliance Standards**: HIPAA Security Rule | GDPR Article 9 (Health Data) | NABH Digital Health Guidelines  
**Document Revision**: 2.0 (Production Architecture)

---

## 1. Healthcare Security Paradigm

In healthcare software, security and data confidentiality are critical clinical prerequisites. A single breach or unauthorized record modification can endanger patient health, compromise diagnostic integrity, and incur devastating financial and legal penalties. MediFlow enforces security at every layer of the architecture.

```mermaid
graph TD
    Client[HTTPS / TLS 1.3 Client Request] --> WAF[Cloudflare / Reverse Proxy Guard]
    WAF --> FastAPIGateway[FastAPI Security Pipeline]
    
    subgraph FastAPI_Security_Pipeline
        RateLimiter[Rate Limiter (Brute-Force Shield)]
        CORS[Strict CORS Whitelist]
        JWTAuth[HS256 JWT Token Verification]
        RBAC[Role-Based Access Control Guard]
        TenantScope[Tenant Hospital-ID Scoping]
    end

    FastAPIGateway --> RateLimiter --> CORS --> JWTAuth --> RBAC --> TenantScope
    TenantScope --> ServiceLogic[Isolated Domain Services]
    ServiceLogic --> ORM[SQLAlchemy 2.0 Prepared Statements]
    ORM --> DB[(PostgreSQL with Enforced Foreign Keys)]
```

---

## 2. Core Security Controls

### 2.1 Authentication & Session Governance
- **Salted Password Hashing**: Passwords are never stored in plaintext. They are salted and hashed using `bcrypt` with work factor 12.
- **Signed JSON Web Tokens (JWT)**: Sessions are authenticated via stateless JWT tokens cryptographically signed using HS256 with a 256-bit secret key.
- **Defense Against Token Theft**: Tokens are transmitted via secure, HttpOnly, SameSite cookies or Bearer headers. LocalStorage storage of raw tokens is strictly avoided in production to eliminate XSS token theft vectors.
- **Controlled Invalidation**: Explicit logout operations invalidate session cookies and purge cached credentials.

### 2.2 Multi-Tenant Data Isolation & Protection Against IDOR
- **Tenant Context Binding**: The user's authorized `hospital_id` is embedded in the cryptographic JWT payload. The application controller resolves tenant boundaries directly from server-verified tokens and never trusts client-supplied tenant identifiers.
- **Protection Against Insecure Direct Object References (IDOR)**: Attempting to query or mutate an entity (e.g. `GET /patients/{id}`) verifies that `entity.hospital_id == current_user.hospital_id`. Violations raise immediate `403 Forbidden` exceptions.
- **Automated Cross-Tenant Isolation Tests**: Automated Pytest suites (`test_tenant_isolation.py`) systematically verify that credentials from Hospital A cannot query, update, or delete data belonging to Hospital B.

### 2.3 Protection Against the OWASP Top 10
- **SQL Injection**: Prevented via parameterized queries and typed Object Relational Mapping (SQLAlchemy 2.0). Raw concatenated SQL queries are strictly forbidden.
- **Cross-Site Scripting (XSS)**: Next.js and React automatically escape untrusted input before rendering. Strict Content Security Policies (CSP) prevent arbitrary script execution.
- **Cross-Site Request Forgery (CSRF)**: State-changing requests require Bearer tokens or SameSite cookie configurations.
- **Sensitive Data Exposure**: Protected Health Information (PHI) such as patient names, contact numbers, and diagnoses are stripped from standard application server access logs. Sensitive database credentials, JWT secret keys, and API tokens are loaded exclusively from server environment variables.

---

## 3. Clinical Data Governance & Audit Trail

### 3.1 Immutable Electronic Medical Records
In compliance with international healthcare regulations, medical charts cannot be silently modified after physician sign-off.
- Once an EMR record is marked `is_signed = True`, database-level or application-level update operations are categorically blocked.
- Any clinical clarification or diagnostic revision requires an append-only `ClinicalAmendment` record documenting:
  1. The amending physician's identity
  2. The exact timestamp of the amendment
  3. The clinical justification for the modification
  4. Full historical snapshot of the pre-amendment chart

### 3.2 Audit Logging
All critical operations (patient merges, doctor onboarding, bed allocations, prescription dispensations, diagnostic result verifications, and invoice cancellations) generate immutable audit records capturing timestamp, actor ID, IP address, and changed attributes.
