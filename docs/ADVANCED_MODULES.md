# Advanced modules

## 1. Explainable AI matching
Every match returns:
- compatibility score
- matched skills
- skill gaps
- explanation

This is deliberately explainable for academic evaluation.

## 2. Resume intelligence
The API accepts PDF/DOC/DOCX files up to 10 MB. The current prototype stores metadata and a parser hook. For a full implementation, connect Apache Tika/POI/PDFBox or a Python extraction service and map extracted skills into `student_skills`.

## 3. Real AI layer
Recommended production extension:
- Sentence Transformers embeddings for semantic matching
- LLM for career explanations
- vector database for semantic opportunity search
- RAG over verified course and industry data

## 4. Analytics
Institution endpoint aggregates opportunity skill demand and student skill coverage.

## 5. Security
JWT authentication, BCrypt password hashing, role enum and authenticated APIs are included. For production, add refresh tokens, rate limiting, audit logs, object storage and secret management.
