# Enrollia cloud and security readiness

## Current status

The included web app runs locally in a browser. It does not connect to Firebase. The Android project has draft Firebase Authentication, callable functions, Firestore rules, and Storage rules, but no school Firebase project is configured or deployed. The web app does not yet have a Firebase web client, live Firestore listeners, or server fee functions.

## What the school needs to provide

Ask the school project owner to create or identify the school-owned Firebase project and approve the app. Register a **Web app** in that project and share only the Firebase web app configuration values (`apiKey`, `authDomain`, `projectId`, `appId`, and related public client settings) through an approved project channel. Those values identify the client project; they are not administrator credentials.

Never send a service-account private key, account password, recovery code, or one-time sign-in code in chat. The project owner should keep privileged credentials on the school-controlled deployment computer and grant named staff the least access needed.

## Work required before live use

1. Add Firebase Authentication sign-in and real administrator-managed staff accounts to the web app.
2. Add separate Parent/Guardian and Student sign-in, invitations, account recovery, and verified links from each account to the correct student record IDs. One guardian may link multiple children; a student account should see only that student's record.
3. Connect the web app to the school project over HTTPS and add live Firestore listeners so authorized staff and linked families see updates.
4. Extend the backend with administrator-only fee-charge and payment functions, server-side amount validation, immutable receipt records, and audit entries. Families can view their own charges and receipts; only authorized school finance staff can record or correct payments. Keep clients from writing financial records directly.
5. Add and review Firestore rules for each collection, then test them with Firebase's Emulator Suite before deployment. Start with access denied by default. Rules must verify account identity and the exact linked student IDs, not trust an email, student ID, or role value supplied by the browser.
6. Configure App Check and monitor it before enforcing it for web clients.
7. Keep student documents disabled until Cloud Storage access rules, strict type/size limits, private per-student access, and a malware scanning and quarantine workflow are in place. Scanning is a separate service; a storage rule alone does not detect malware.
8. Configure school-owned backups, retention, recovery procedures, billing alerts, and operational monitoring. Decide who can administer staff, view student records, and access fees.
9. Review privacy and security requirements with the school before entering real records, then assess usability and load under the expected number of family and staff accounts.

## Family portal scope

The preview includes a family portal for linked enrollment records, current school fee balances, payment history, a printable family statement, and a CSV export of the family's own records. The CSV is a data export, not an official transcript, transfer certificate, or college document. A school-verified college-record request and document generation workflow remains to be added. The document checklist is only a placeholder: it does not accept or store files. Families should be able to submit applications, view decisions and school-confirmed payment receipts, and access only student records that the school has verified and linked to their signed-in account. A parent/guardian may manage several linked children. A student login should be restricted to that student's own record. Do not treat typed email addresses as proof of identity or of a guardian relationship.

## Encryption and live collaboration

Firebase services use HTTPS/TLS for data moving over the network and encrypt stored data at rest. This is useful protection, but it is not end-to-end encryption: an authorized cloud service can process the records for search, approvals, reports, and synchronization. E2E encryption would need a separate key-management design and would limit server-side search and reporting. Do not advertise WhatsApp-style E2E encryption for this app unless that design is implemented and independently reviewed.

The local preview uses browser storage and can notify other tabs on the same computer; it is not real-time across devices. The connected version needs authenticated server listeners and server-side authorization. There is no fixed user count in this prototype. Safe capacity depends on the selected Firebase plan, school traffic, data size, and usage and should be measured before rollout.
